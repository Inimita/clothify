"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { AccountShell } from "@/src/components/AccountShell";
import { useStore } from "@/src/components/StoreProvider";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface OrderSummary {
  id: string;
  totalPrice: string | number;
  status: OrderStatus;
  createdAt: string;
  items: Array<{ id: string; quantity: number }>;
}

export default function AccountOverviewPage() {
  const { user, isProfileComplete } = useStore();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (json.success) setOrders(json.data);
        }
      } finally {
        setLoadingOrders(false);
      }
    }
    void loadOrders();
  }, []);

  return (
    <AccountShell>
      <div className="space-y-6">
        {/* Profile Completeness Banner */}
        <div
          className={`flex flex-col justify-between gap-4 border p-5 sm:flex-row sm:items-center ${
            isProfileComplete
              ? "border-[#D6D3CD] bg-white"
              : "border-[#B85D46] bg-[#B85D46]/5"
          }`}
        >
          <div className="flex items-start gap-3">
            {isProfileComplete ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#B85D46]" />
            )}
            <div>
              <h2 className="text-sm font-bold">
                {isProfileComplete
                  ? "Shipping Profile Complete"
                  : "Complete Your Shipping Profile"}
              </h2>
              <p className="mt-1 text-xs text-[#77716A]">
                {isProfileComplete
                  ? `${user?.address}, ${user?.city} ${user?.postalCode} • ${user?.phone}`
                  : "Phone number, address, city, and postal code are required before checkout."}
              </p>
            </div>
          </div>

          <Link
            href="/account/profile"
            className="inline-flex shrink-0 items-center gap-1.5 bg-[#111111] px-4 py-2.5 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
          >
            {isProfileComplete ? "EDIT PROFILE" : "COMPLETE NOW"}
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="border border-[#D6D3CD] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#D6D3CD] pb-4">
            <h2 className="text-base font-bold">Recent Orders</h2>
            <Link
              href="/account/orders"
              className="text-xs font-semibold text-[#B85D46] hover:underline"
            >
              View All
            </Link>
          </div>

          {loadingOrders ? (
            <p className="py-8 text-xs text-[#77716A]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium">No orders yet</p>
              <p className="mt-1 text-xs text-[#77716A]">
                Start exploring our collection to place your first order.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
              >
                SHOP NOW
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#D6D3CD]">
              {orders.slice(0, 5).map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    className="flex flex-col justify-between gap-2 py-4 transition hover:bg-[#F4F3F0]/50 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold">
                        {order.id}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#77716A]">
                        {formatDate(order.createdAt)} • {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`border px-2.5 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold text-[#B85D46]">
                        {formatPrice(Number(order.totalPrice))}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AccountShell>
  );
}
