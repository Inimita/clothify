"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/src/components/AdminShell";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface OverviewData {
  totalOrders: number;
  totalRevenue: number;
  statusCounts: Record<OrderStatus, number>;
  totalCustomers: number;
  activeProductsCount: number;
  lowStockCount: number;
  lowStockProducts: Array<{ id: string; name: string; stock: number }>;
  recentOrders: Array<{
    id: string;
    recipientName: string;
    totalPrice: string | number;
    status: OrderStatus;
    createdAt: string;
  }>;
  salesSeries: Array<{ date: string; revenue: number }>;
  topProducts: Array<{
    productId: string;
    name: string;
    sold: number;
    price: number;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/overview", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load overview.");
        }
        setData(json.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const maxDailyRevenue = data
    ? Math.max(1, ...data.salesSeries.map((d) => d.revenue))
    : 1;

  return (
    <AdminShell title="Dashboard Overview" breadcrumb="Overview">
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse border border-[#D6D3CD] bg-white"
            />
          ))}
        </div>
      ) : error || !data ? (
        <div className="border border-[#D6D3CD] bg-white p-8 text-xs text-[#B85D46]">
          {error || "Unable to load overview data."}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Primary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#D6D3CD] bg-white p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#77716A]">
                VERIFIED REVENUE
              </p>
              <p className="mt-2 text-2xl font-bold text-[#B85D46]">
                {formatPrice(data.totalRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-[#77716A]">
                From paid & fulfilled orders
              </p>
            </div>

            <div className="border border-[#D6D3CD] bg-white p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#77716A]">
                TOTAL ORDERS
              </p>
              <p className="mt-2 text-2xl font-bold">{data.totalOrders}</p>
              <p className="mt-1 text-[11px] text-[#77716A]">
                {data.statusCounts.PENDING} awaiting payment
              </p>
            </div>

            <div className="border border-[#D6D3CD] bg-white p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#77716A]">
                CUSTOMERS
              </p>
              <p className="mt-2 text-2xl font-bold">{data.totalCustomers}</p>
              <p className="mt-1 text-[11px] text-[#77716A]">
                Registered accounts
              </p>
            </div>

            <div className="border border-[#D6D3CD] bg-white p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#77716A]">
                ACTIVE PRODUCTS
              </p>
              <p className="mt-2 text-2xl font-bold">
                {data.activeProductsCount}
              </p>
              <p className="mt-1 text-[11px] text-[#B85D46]">
                {data.lowStockCount} low stock (≤ 5)
              </p>
            </div>
          </div>

          {/* Order Status Distribution */}
          <div className="border border-[#D6D3CD] bg-white p-6">
            <h2 className="text-sm font-bold">Order Status Distribution</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {(Object.keys(data.statusCounts) as OrderStatus[]).map(
                (status) => {
                  const meta = ORDER_STATUS_META[status];
                  return (
                    <div
                      key={status}
                      className="border border-[#D6D3CD] bg-[#F4F3F0]/50 p-3.5"
                    >
                      <span
                        className={`inline-block border px-2 py-0.5 text-[9px] font-bold uppercase ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <p className="mt-2 text-xl font-bold">
                        {data.statusCounts[status]}
                      </p>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Sales Chart + Top Products */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="border border-[#D6D3CD] bg-white p-6">
              <h2 className="text-sm font-bold">Last 7 Days Sales (IDR)</h2>
              <div className="mt-6 flex h-44 items-end gap-3">
                {data.salesSeries.map((day) => {
                  const heightPct = Math.round(
                    (day.revenue / maxDailyRevenue) * 100
                  );
                  return (
                    <div
                      key={day.date}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="flex h-32 w-full items-end bg-[#F4F3F0]">
                        <div
                          style={{ height: `${Math.max(4, heightPct)}%` }}
                          title={`${day.date}: ${formatPrice(day.revenue)}`}
                          className="w-full bg-[#B85D46] transition-all"
                        />
                      </div>
                      <span className="text-[10px] text-[#77716A]">
                        {day.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#D6D3CD] bg-white p-6">
              <h2 className="text-sm font-bold">Top Selling Products</h2>
              {data.topProducts.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#77716A]">
                  No completed sales recorded yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D6D3CD]">
                  {data.topProducts.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-[11px] text-[#77716A]">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <span className="font-bold text-[#B85D46]">
                        {item.sold} sold
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders + Low Stock */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="border border-[#D6D3CD] bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">Recent Orders</h2>
                <Link
                  href="/admin/orders"
                  className="text-xs font-semibold text-[#B85D46] hover:underline"
                >
                  Manage Orders
                </Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#77716A]">
                  No orders placed yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D6D3CD]">
                  {data.recentOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <Link
                        key={order.id}
                        href={`/admin/orders/${order.id}`}
                        className="flex items-center justify-between py-3 text-xs hover:bg-[#F4F3F0]/50"
                      >
                        <div>
                          <p className="font-semibold">{order.recipientName}</p>
                          <p className="font-mono text-[10px] text-[#77716A]">
                            {order.id} • {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`border px-2 py-0.5 text-[9px] font-bold uppercase ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="font-bold text-[#B85D46]">
                            {formatPrice(Number(order.totalPrice))}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border border-[#D6D3CD] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">Low Stock Alert</h2>
                <Link
                  href="/admin/inventory"
                  className="text-xs font-semibold text-[#B85D46] hover:underline"
                >
                  Inventory
                </Link>
              </div>
              {data.lowStockProducts.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#77716A]">
                  All active products are well stocked.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D6D3CD]">
                  {data.lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className="line-clamp-1 pr-3 font-medium">
                        {p.name}
                      </span>
                      <span
                        className={`shrink-0 font-bold ${
                          p.stock === 0 ? "text-red-600" : "text-[#B85D46]"
                        }`}
                      >
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
