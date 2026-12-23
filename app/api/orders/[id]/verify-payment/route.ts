import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getSessionUser } from "@/src/lib/auth";
import {
  fetchMidtransTransactionStatus,
  mapMidtransStatusToOrderStatus,
} from "@/src/lib/midtrans";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, imageUrl: true },
            },
          },
        },
        statusHistories: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    // Only query Midtrans if order is still PENDING
    if (order.status === "PENDING") {
      const midtransStatus = await fetchMidtransTransactionStatus(order.id);
      if (midtransStatus) {
        const mapped = mapMidtransStatusToOrderStatus(
          midtransStatus.transaction_status,
          midtransStatus.fraud_status
        );

        if (mapped && mapped !== "PENDING") {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                status: mapped,
                paymentReference:
                  midtransStatus.transaction_id ?? order.paymentReference,
                paymentType: midtransStatus.payment_type ?? order.paymentType,
                paidAt: mapped === "PAID" ? new Date() : order.paidAt,
                statusUpdatedAt: new Date(),
              },
            });

            await tx.orderStatusHistory.create({
              data: {
                orderId: order.id,
                fromStatus: order.status,
                toStatus: mapped,
                note: `Verified via Midtrans status API: ${midtransStatus.transaction_status}`,
                changedById: user.id,
              },
            });

            if (mapped === "CANCELLED") {
              for (const item of order.items) {
                await tx.product.update({
                  where: { id: item.productId },
                  data: { stock: { increment: item.quantity } },
                });
              }
            }
          });
        }
      }
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, imageUrl: true },
            },
          },
        },
        statusHistories: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("VERIFY PAYMENT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to verify payment status." },
      { status: 500 }
    );
  }
}
