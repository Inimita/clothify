import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getSessionUser } from "@/src/lib/auth";

async function getUserCart(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          category: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const items = await getUserCart(user.id);
  return NextResponse.json({
    success: true,
    data: items,
  });
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Sync guest cart items after login
    if (Array.isArray(body.syncItems)) {
      for (const raw of body.syncItems) {
        if (
          typeof raw?.productId !== "string" ||
          !Number.isSafeInteger(raw?.quantity) ||
          raw.quantity <= 0
        ) {
          continue;
        }

        const product = await prisma.product.findUnique({
          where: { id: raw.productId },
        });
        if (!product || !product.isActive || product.stock <= 0) continue;

        const existing = await prisma.cartItem.findUnique({
          where: {
            userId_productId: {
              userId: user.id,
              productId: product.id,
            },
          },
        });

        const nextQty = Math.min(
          product.stock,
          (existing?.quantity ?? 0) + raw.quantity
        );

        await prisma.cartItem.upsert({
          where: {
            userId_productId: {
              userId: user.id,
              productId: product.id,
            },
          },
          update: { quantity: nextQty },
          create: {
            userId: user.id,
            productId: product.id,
            quantity: nextQty,
          },
        });
      }

      const items = await getUserCart(user.id);
      return NextResponse.json({
        success: true,
        message: "Cart synced successfully.",
        data: items,
      });
    }

    const productId =
      typeof body.productId === "string" ? body.productId : "";
    const quantity = Number(body.quantity ?? 1);
    const mode = body.mode === "set" ? "set" : "add";

    if (!productId || !Number.isSafeInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid product or quantity." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      return NextResponse.json(
        { success: false, message: "Product not found or unavailable." },
        { status: 404 }
      );
    }

    if (product.stock <= 0) {
      return NextResponse.json(
        { success: false, message: "Product is out of stock." },
        { status: 400 }
      );
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    const targetQty =
      mode === "set"
        ? Math.min(product.stock, quantity)
        : Math.min(product.stock, (existing?.quantity ?? 0) + quantity);

    await prisma.cartItem.upsert({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
      update: { quantity: targetQty },
      create: {
        userId: user.id,
        productId,
        quantity: targetQty,
      },
    });

    const items = await getUserCart(user.id);
    return NextResponse.json({
      success: true,
      message: "Cart updated.",
      data: items,
    });
  } catch (error) {
    console.error("CART POST ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update cart." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId =
      typeof body.productId === "string" ? body.productId : "";
    const quantity = Number(body.quantity);

    if (!productId || !Number.isSafeInteger(quantity)) {
      return NextResponse.json(
        { success: false, message: "Invalid cart update request." },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      await prisma.cartItem.deleteMany({
        where: { userId: user.id, productId },
      });
    } else {
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });
      if (!product || !product.isActive) {
        return NextResponse.json(
          { success: false, message: "Product not available." },
          { status: 404 }
        );
      }

      const cappedQty = Math.min(product.stock, quantity);
      if (cappedQty <= 0) {
        await prisma.cartItem.deleteMany({
          where: { userId: user.id, productId },
        });
      } else {
        await prisma.cartItem.upsert({
          where: {
            userId_productId: {
              userId: user.id,
              productId,
            },
          },
          update: { quantity: cappedQty },
          create: {
            userId: user.id,
            productId,
            quantity: cappedQty,
          },
        });
      }
    }

    const items = await getUserCart(user.id);
    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("CART PATCH ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update cart item." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (productId) {
      await prisma.cartItem.deleteMany({
        where: { userId: user.id, productId },
      });
    } else {
      await prisma.cartItem.deleteMany({
        where: { userId: user.id },
      });
    }

    const items = await getUserCart(user.id);
    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("CART DELETE ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to remove item from cart." },
      { status: 500 }
    );
  }
}
