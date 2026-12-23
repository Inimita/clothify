"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/src/components/AdminShell";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface AdminOrderRow {
  id: string;
  recipientName: string;
  totalPrice: string | number;
  status: OrderStatus;
  createdAt: string;
  user: { name: string; email: string } | null;
  items: Array<{ id: string; quantity: number }>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status !== "ALL") params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    const res = await fetch(`/api/admin/orders?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success) setOrders(json.data);
    }
    setLoading(false);
  }, [search, status, dateFrom, dateTo]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  return (
    <AdminShell title="Order Management" breadcrumb="Orders">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID or customer..."
          className="w-64 border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
        >
          <option value="ALL">All Statuses</option>
          {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s].label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Date from"
          className="border border-[#D6D3CD] bg-white px-3 py-2 text-xs outline-none focus:border-[#B85D46]"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="Date to"
          className="border border-[#D6D3CD] bg-white px-3 py-2 text-xs outline-none focus:border-[#B85D46]"
        />
      </div>

      <div className="overflow-x-auto border border-[#D6D3CD] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D6D3CD] bg-[#F4F3F0] text-[10px] font-bold uppercase tracking-wider text-[#77716A]">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6D3CD]">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#77716A]">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#77716A]">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="hover:bg-[#F4F3F0]/40">
                    <td className="px-4 py-3 font-mono font-semibold">
                      {order.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{order.recipientName}</p>
                      <p className="text-[11px] text-[#77716A]">
                        {order.user?.email || "Guest (Legacy)"}
                      </p>
                    </td>
                    <td className="px-4 py-3">{order.items.length}</td>
                    <td className="px-4 py-3 font-bold text-[#B85D46]">
                      {formatPrice(Number(order.totalPrice))}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`border px-2 py-0.5 text-[9px] font-bold uppercase ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#77716A]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="border border-[#111111] px-3 py-1.5 text-[10px] font-bold tracking-wider hover:bg-[#111111] hover:text-white"
                      >
                        MANAGE
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
