import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  mapMidtransStatusToOrderStatus,
  verifyMidtransSignature,
} from "@/src/lib/midtrans";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const orderId = typeof body.order_id === "string" ? body.order_id : "";
    const statusCode =
      typeof body.status_code === "string" ? body.status_code : "";
    const grossAmount =
      typeof body.gross_amount === "string" ? body.gross_amount : "";
    const signatureKey =
      typeof body.signature_key === "string" ? body.signature_key : "";
    const transactionStatus =
      typeof body.transaction_status === "string"
        ? body.transaction_status
        : "";
    const fraudStatus =
      typeof body.fraud_status === "string" ? body.fraud_status : undefined;
    const transactionId =
      typeof body.transaction_id === "string" ? body.transaction_id : undefined;
    const paymentType =
      typeof body.payment_type === "string" ? body.payment_type : undefined;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json(
        { success: false, message: "Invalid notification payload." },
        { status: 400 }
      );
    }

    const isSignatureValid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
    });

    if (!isSignatureValid) {
      return NextResponse.json(
        { success: false, message: "Invalid signature." },
        { status: 403 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    const expectedGross = Math.round(Number(order.totalPrice));
    const receivedGross = Math.round(Number(grossAmount));
    if (expectedGross !== receivedGross) {
      return NextResponse.json(
        { success: false, message: "Gross amount mismatch." },
        { status: 400 }
      );
    }

    const nextStatus = mapMidtransStatusToOrderStatus(
      transactionStatus,
      fraudStatus
    );

    if (!nextStatus) {
      return NextResponse.json({ success: true, message: "Ignored status." });
    }

    // Idempotency: only transition from PENDING
    if (order.status === "PENDING" && nextStatus !== "PENDING") {
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: nextStatus,
            paymentReference: transactionId ?? order.paymentReference,
            paymentType: paymentType ?? order.paymentType,
            paidAt: nextStatus === "PAID" ? new Date() : order.paidAt,
            statusUpdatedAt: new Date(),
          },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: nextStatus,
            note: `Midtrans webhook: ${transactionStatus}`,
          },
        });

        if (nextStatus === "CANCELLED") {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      });
    }

    return NextResponse.json({ success: true, message: "OK" });
  } catch (error) {
    console.error("MIDTRANS NOTIFICATION ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Notification processing failed." },
      { status: 500 }
    );
  }
}
