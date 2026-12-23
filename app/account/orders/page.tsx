"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountShell } from "@/src/components/AccountShell";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface OrderRecord {
  id: string;
  totalPrice: string | number;
  status: OrderStatus;
  createdAt: string;
  recipientName: string;
  trackingNumber: string | null;
  items: Array<{
    id: string;
    quantity: number;
    productName: string | null;
    product: { name: string } | null;
  }>;
}

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load orders.");
        }
        setOrders(json.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load orders."
        );
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <AccountShell>
      <div className="border border-[#D6D3CD] bg-white p-6 md:p-8">
        <h2 className="text-lg font-bold">Order History</h2>
        <p className="mt-1 text-xs text-[#77716A]">
          Track payment status, shipping updates, and past purchases.
        </p>

        {loading ? (
          <p className="py-10 text-xs text-[#77716A]">Loading orders...</p>
        ) : error ? (
          <p className="py-10 text-xs text-[#B85D46]">{error}</p>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium">You have no orders yet.</p>
            <Link
              href="/products"
              className="mt-4 inline-block bg-[#111111] px-6 py-3 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
            >
              EXPLORE COLLECTION
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="border border-[#D6D3CD] p-5 transition hover:border-[#111111]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6D3CD] pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold">
                        {order.id}
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#77716A]">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`border px-2.5 py-1 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="text-xs text-[#55504A]">
                      <p>
                        {order.items
                          .map(
                            (i) =>
                              `${i.productName || i.product?.name || "Item"} ×${i.quantity}`
                          )
                          .join(", ")}
                      </p>
                      {order.trackingNumber && (
                        <p className="mt-1 font-mono text-[11px] text-[#111111]">
                          Tracking: {order.trackingNumber}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-[#B85D46]">
                        {formatPrice(Number(order.totalPrice))}
                      </span>
                      <Link
                        href={`/account/orders/${order.id}`}
                        className="border border-[#111111] px-4 py-2 text-[10px] font-bold tracking-widest transition hover:bg-[#111111] hover:text-[#F4F3F0]"
                      >
                        DETAILS
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AccountShell>
  );
}
