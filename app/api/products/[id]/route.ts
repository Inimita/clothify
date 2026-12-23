import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Produk tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Berhasil mengambil detail produk",
      data: product,
    });
  } catch (error) {
    console.error("GET Product Detail Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil detail produk",
      },
      { status: 500 }
    );
  }
}