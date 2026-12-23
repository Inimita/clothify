import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";
import { prisma } from "@/src/lib/prisma";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim();
    const category = searchParams.get("category")?.trim();
    const sort = searchParams.get("sort") || "newest";
    const featured = searchParams.get("featured");
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.min(100, Math.max(1, Number(limitParam)))
      : undefined;

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(featured === "true" ? { isFeatured: true } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(category && category !== "All"
          ? {
              category: {
                OR: [
                  { name: { equals: category, mode: "insensitive" } },
                  { slug: { equals: category, mode: "insensitive" } },
                  { id: category },
                ],
              },
            }
          : {}),
      },
      include: {
        category: true,
      },
      orderBy:
        sort === "price-low"
          ? { price: "asc" }
          : sort === "price-high"
            ? { price: "desc" }
            : { createdAt: "desc" },
      ...(limit && Number.isFinite(limit) ? { take: limit } : {}),
    });

    return NextResponse.json({
      success: true,
      message: "Berhasil mengambil data produk",
      total: products.length,
      data: products,
    });
  } catch (error) {
    console.error("GET Products Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data produk",
      },
      { status: 500 }
    );
  }
}
