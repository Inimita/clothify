import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getSessionUser } from "@/src/lib/auth";
import { getAppBaseUrl, snap } from "@/src/lib/midtrans";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const orderId = typeof body.orderId === "string" ? body.orderId : "";

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (order.status !== "PENDING") {
      return NextResponse.json(
        { success: false, message: "Order is no longer awaiting payment." },
        { status: 400 }
      );
    }

    const baseUrl = getAppBaseUrl(request.url);
    const finishUrl = `${baseUrl}/order-success?orderId=${encodeURIComponent(order.id)}`;

    // Create Midtrans Snap transaction using server-side totalPrice
    const transaction = await snap.createTransaction({
      transaction_details: {
        order_id: order.id,
        gross_amount: Math.round(Number(order.totalPrice)),
      },
      customer_details: {
        first_name: order.recipientName,
        email: user.email,
        phone: order.phone,
        shipping_address: {
          first_name: order.recipientName,
          phone: order.phone,
          address: order.address,
          city: order.city,
          postal_code: order.postalCode,
        },
      },
      callbacks: {
        finish: finishUrl,
      },
    } as Parameters<typeof snap.createTransaction>[0]);

    if (transaction.token) {
      await prisma.order.update({
        where: { id: order.id },
        data: { snapToken: transaction.token },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment transaction created.",
      data: {
        token: transaction.token,
        redirect_url: transaction.redirect_url,
      },
    });
  } catch (error) {
    console.error("Payment API Error:", {
      message: error instanceof Error ? error.message : "Unknown error",
      status: (error as { httpStatusCode?: number })?.httpStatusCode,
    });

    return NextResponse.json(
      {
        success: false,
        message: "Failed to initialize payment transaction.",
      },
      { status: 500 }
    );
  }
}
