import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/admin-auth";
import { ADMIN_ALLOWED_TRANSITIONS } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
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

  if (!order) {
    return NextResponse.json(
      { success: false, message: "Order not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: order });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const nextStatus = body.status as OrderStatus | undefined;
    const trackingNumber =
      typeof body.trackingNumber === "string"
        ? body.trackingNumber.trim()
        : undefined;
    const note =
      typeof body.note === "string" && body.note.trim()
        ? body.note.trim()
        : undefined;

    if (nextStatus && nextStatus !== order.status) {
      // Strictly enforce allowed transitions (admin cannot manually mark PENDING -> PAID)
      const allowed = ADMIN_ALLOWED_TRANSITIONS[order.status] ?? [];
      if (!allowed.includes(nextStatus)) {
        return NextResponse.json(
          {
            success: false,
            message:
              nextStatus === "PAID"
                ? "Orders cannot be manually marked as PAID. Payment must be verified via Midtrans."
                : `Transition from ${order.status} to ${nextStatus} is not allowed.`,
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          ...(nextStatus ? { status: nextStatus, statusUpdatedAt: new Date() } : {}),
          ...(trackingNumber !== undefined
            ? { trackingNumber: trackingNumber || null }
            : {}),
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, phone: true },
          },
          items: {
            include: {
              product: { select: { id: true, name: true, imageUrl: true } },
            },
          },
          statusHistories: {
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (nextStatus && nextStatus !== order.status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: id,
            fromStatus: order.status,
            toStatus: nextStatus,
            note:
              note ||
              (trackingNumber
                ? `Updated to ${nextStatus} (Tracking: ${trackingNumber})`
                : `Updated to ${nextStatus} by admin`),
            changedById: admin.id,
          },
        });

        // Restore stock if admin cancels an order that wasn't already cancelled
        if (nextStatus === "CANCELLED") {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }

      return updatedOrder;
    });

    return NextResponse.json({
      success: true,
      message: "Order updated.",
      data: updated,
    });
  } catch (error) {
    console.error("ADMIN UPDATE ORDER ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update order." },
      { status: 500 }
    );
  }
}
