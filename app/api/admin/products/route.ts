import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/admin-auth";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();
  const categoryId = searchParams.get("categoryId")?.trim();
  const filter = searchParams.get("filter")?.trim();

  const products = await prisma.product.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(categoryId && categoryId !== "all" ? { categoryId } : {}),
      ...(filter === "low"
        ? { isActive: true, stock: { gt: 0, lte: 5 } }
        : filter === "out"
          ? { isActive: true, stock: 0 }
          : filter === "archived"
            ? { isActive: false }
            : filter === "active"
              ? { isActive: true }
              : {}),
    },
    include: {
      category: true,
      _count: {
        select: { orderItems: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    data: products,
  });
}

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : null;
    const price = Number(body.price);
    const stock = Number(body.stock ?? 0);
    const imageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : null;
    const categoryId =
      typeof body.categoryId === "string" ? body.categoryId.trim() : "";
    const isFeatured = Boolean(body.isFeatured);
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);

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
    if (!categoryId) {
      return NextResponse.json(
        { success: false, message: "Valid category is required." },
        { status: 400 }
      );
    }

    if (imageUrl) {
      try {
        new URL(imageUrl);
      } catch {
        return NextResponse.json(
          { success: false, message: "Image URL must be a valid URL." },
          { status: 400 }
        );
      }
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { success: false, message: "Selected category does not exist." },
        { status: 404 }
      );
    }

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name,
          description,
          price,
          stock,
          imageUrl,
          categoryId,
          isFeatured,
          isActive,
        },
        include: { category: true },
      });

      if (stock > 0) {
        await tx.stockMovement.create({
          data: {
            productId: created.id,
            previousStock: 0,
            newStock: stock,
            delta: stock,
            reason: "Initial stock on product creation",
            adminId: admin.id,
          },
        });
      }

      return created;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully.",
        data: product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("ADMIN CREATE PRODUCT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create product." },
      { status: 500 }
    );
  }
}
