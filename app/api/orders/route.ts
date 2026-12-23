import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getSessionUser, isProfileComplete } from "@/src/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    data: orders,
  });
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHENTICATED",
          message: "Please sign in to place an order.",
        },
        { status: 401 }
      );
    }

    if (!isProfileComplete(user)) {
      return NextResponse.json(
        {
          success: false,
          code: "PROFILE_INCOMPLETE",
          message:
            "Please complete your profile (name, phone, address, city, and postal code) before checking out.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const recipientName =
      typeof body.recipientName === "string" && body.recipientName.trim()
        ? body.recipientName.trim()
        : user.name;
    const phone =
      typeof body.phone === "string" && body.phone.trim()
        ? body.phone.trim()
        : user.phone || "";
    const address =
      typeof body.address === "string" && body.address.trim()
        ? body.address.trim()
        : user.address || "";
    const city =
      typeof body.city === "string" && body.city.trim()
        ? body.city.trim()
        : user.city || "";
    const postalCode =
      typeof body.postalCode === "string" && body.postalCode.trim()
        ? body.postalCode.trim()
        : user.postalCode || "";

    if (!recipientName || !phone || !address || !city || !postalCode) {
      return NextResponse.json(
        { success: false, message: "Shipping information is incomplete." },
        { status: 400 }
      );
    }

    const items = body.items;
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "No items selected for checkout." },
        { status: 400 }
      );
    }

    const productMap = new Map<string, number>();
    for (const item of items) {
      if (
        typeof item?.productId !== "string" ||
        !Number.isSafeInteger(item?.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid item data." },
          { status: 400 }
        );
      }

      productMap.set(
        item.productId,
        (productMap.get(item.productId) ?? 0) + item.quantity
      );
    }

    const normalizedItems = Array.from(productMap, ([productId, quantity]) => ({
      productId,
      quantity,
    }));

    const products = await prisma.product.findMany({
      where: {
        id: { in: normalizedItems.map((item) => item.productId) },
        isActive: true,
      },
    });

    if (products.length !== normalizedItems.length) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more selected products are no longer available.",
        },
        { status: 404 }
      );
    }

    const productMapById = new Map(products.map((p) => [p.id, p]));
    let totalPrice = 0;

    for (const item of normalizedItems) {
      const product = productMapById.get(item.productId)!;
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for ${product.name}.`,
          },
          { status: 400 }
        );
      }
      totalPrice += Number(product.price) * item.quantity;
    }

    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          userId: user.id,
          recipientName,
          phone,
          address,
          city,
          postalCode,
          totalPrice,
          statusUpdatedAt: new Date(),
          items: {
            create: normalizedItems.map((item) => {
              const prod = productMapById.get(item.productId)!;
              return {
                productId: item.productId,
                productName: prod.name,
                productImageUrl: prod.imageUrl,
                quantity: item.quantity,
                price: prod.price,
              };
            }),
          },
          statusHistories: {
            create: {
              fromStatus: null,
              toStatus: "PENDING",
              note: "Order created, awaiting payment.",
              changedById: user.id,
            },
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      for (const item of normalizedItems) {
        const result = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (result.count !== 1) {
          throw new Error("STOCK_CHANGED");
        }
      }

      // Remove only the purchased items from user's database cart
      await tx.cartItem.deleteMany({
        where: {
          userId: user.id,
          productId: { in: normalizedItems.map((i) => i.productId) },
        },
      });

      return createdOrder;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully.",
        data: order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return NextResponse.json(
        {
          success: false,
          message: "Product stock changed. Please review your cart.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create order." },
      { status: 500 }
    );
  }
}
