import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/admin-auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      _count: { select: { orderItems: true } },
    },
  });

  if (!product) {
    return NextResponse.json(
      { success: false, message: "Product not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: product });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const name =
      typeof body.name === "string" ? body.name.trim() : existing.name;
    const description =
      body.description !== undefined
        ? typeof body.description === "string"
          ? body.description.trim()
          : null
        : existing.description;
    const price =
      body.price !== undefined ? Number(body.price) : Number(existing.price);
    const stock =
      body.stock !== undefined ? Number(body.stock) : existing.stock;
    const imageUrl =
      body.imageUrl !== undefined
        ? typeof body.imageUrl === "string" && body.imageUrl.trim()
          ? body.imageUrl.trim()
          : null
        : existing.imageUrl;
    const categoryId =
      typeof body.categoryId === "string" && body.categoryId.trim()
        ? body.categoryId.trim()
        : existing.categoryId;
    const isActive =
      body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;
    const isFeatured =
      body.isFeatured !== undefined
        ? Boolean(body.isFeatured)
        : existing.isFeatured;

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Product name is required." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { success: false, message: "Price must be 0 or greater." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { success: false, message: "Stock must be a non-negative integer." },
        { status: 400 }
      );
    }
    if (imageUrl) {
      try {
        new URL(imageUrl);
      } catch {
        return NextResponse.json(
          { success: false, message: "Image URL must be valid." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          name,
          description,
          price,
          stock,
          imageUrl,
          categoryId,
          isActive,
          isFeatured,
        },
        include: { category: true },
      });

      if (stock !== existing.stock) {
        await tx.stockMovement.create({
          data: {
            productId: id,
            previousStock: existing.stock,
            newStock: stock,
            delta: stock - existing.stock,
            reason:
              typeof body.stockReason === "string" && body.stockReason.trim()
                ? body.stockReason.trim()
                : "Updated via product editor",
            adminId: admin.id,
          },
        });
      }

      return prod;
    });

    return NextResponse.json({
      success: true,
      message: "Product updated.",
      data: updated,
    });
  } catch (error) {
    console.error("ADMIN UPDATE PRODUCT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    // Never hard-delete products referenced by historical orders
    if (product._count.orderItems > 0) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        archived: true,
        message:
          "Product archived (deactivated) to preserve historical order records.",
      });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({
      success: true,
      archived: false,
      message: "Product permanently deleted.",
    });
  } catch (error) {
    console.error("ADMIN DELETE PRODUCT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete product." },
      { status: 500 }
    );
  }
}
