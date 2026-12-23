import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/admin-auth";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [products, movements] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    }),
    prisma.stockMovement.findMany({
      take: 25,
      orderBy: { createdAt: "desc" },
      include: {
        product: { select: { name: true } },
        admin: { select: { name: true, email: true } },
      },
    }),
  ]);

  return NextResponse.json({
    success: true,
    data: { products, movements },
  });
}

export async function PATCH(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const productId =
      typeof body.productId === "string" ? body.productId : "";
    const newStock = Number(body.newStock);
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim()
        : "Manual inventory adjustment";

    if (!productId || !Number.isInteger(newStock) || newStock < 0) {
      return NextResponse.json(
        { success: false, message: "Valid product and non-negative stock required." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id: productId },
        data: { stock: newStock },
        include: { category: true },
      });

      await tx.stockMovement.create({
        data: {
          productId,
          previousStock: existing.stock,
          newStock,
          delta: newStock - existing.stock,
          reason,
          adminId: admin.id,
        },
      });

      return prod;
    });

    return NextResponse.json({
      success: true,
      message: "Stock updated.",
      data: updated,
    });
  } catch (error) {
    console.error("ADMIN INVENTORY PATCH ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update inventory." },
      { status: 500 }
    );
  }
}
