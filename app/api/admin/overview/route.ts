import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/admin-auth";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const [
      statusGroups,
      totalCustomers,
      activeProductsCount,
      lowStockProducts,
      recentOrders,
      paidOrdersForSales,
      topOrderItems,
    ] = await Promise.all([
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
        _sum: { totalPrice: true },
      }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        select: { id: true, name: true, stock: true },
        orderBy: { stock: "asc" },
        take: 10,
      }),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          recipientName: true,
          totalPrice: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.order.findMany({
        where: {
          status: { in: ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"] },
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
        select: {
          totalPrice: true,
          createdAt: true,
        },
      }),
      prisma.orderItem.groupBy({
        by: ["productId"],
        where: {
          order: {
            status: { not: "CANCELLED" },
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

    const statusCounts = {
      PENDING: 0,
      PAID: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    let totalOrders = 0;
    let totalRevenue = 0;

    for (const group of statusGroups) {
      statusCounts[group.status] = group._count._all;
      totalOrders += group._count._all;
      if (
        ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"].includes(group.status)
      ) {
        totalRevenue += Number(group._sum.totalPrice ?? 0);
      }
    }

    // Build 7-day sales chart series from real DB orders
    const salesByDayMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      salesByDayMap.set(key, 0);
    }
    for (const o of paidOrdersForSales) {
      const key = o.createdAt.toISOString().slice(0, 10);
      if (salesByDayMap.has(key)) {
        salesByDayMap.set(
          key,
          (salesByDayMap.get(key) ?? 0) + Number(o.totalPrice)
        );
      }
    }
    const salesSeries = Array.from(salesByDayMap, ([date, revenue]) => ({
      date,
      revenue,
    }));

    // Enrich top selling products
    const topProductIds = topOrderItems.map((i) => i.productId);
    const topProductDetails =
      topProductIds.length > 0
        ? await prisma.product.findMany({
            where: { id: { in: topProductIds } },
            select: { id: true, name: true, price: true, stock: true },
          })
        : [];
    const productLookup = new Map(topProductDetails.map((p) => [p.id, p]));

    const topProducts = topOrderItems.map((item) => {
      const prod = productLookup.get(item.productId);
      return {
        productId: item.productId,
        name: prod?.name ?? "Archived Product",
        sold: item._sum.quantity ?? 0,
        price: Number(prod?.price ?? 0),
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        statusCounts,
        totalCustomers,
        activeProductsCount,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        recentOrders,
        salesSeries,
        topProducts,
      },
    });
  } catch (error) {
    console.error("ADMIN OVERVIEW ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}
