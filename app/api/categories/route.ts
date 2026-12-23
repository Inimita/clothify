
import { connection, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";

export async function GET() {
  await connection();

  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: {
              where: { isActive: true },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("GET Categories Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load categories." },
      { status: 500 }
    );
  }
}
