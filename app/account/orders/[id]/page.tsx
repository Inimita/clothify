"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { AccountShell } from "@/src/components/AccountShell";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatDate,
  formatPrice,
  ORDER_STATUS_META,
} from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface OrderDetail {
  id: string;
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  totalPrice: string | number;
  status: OrderStatus;
  paymentReference: string | null;
  paymentType: string | null;
  paidAt: string | null;
  trackingNumber: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    productName: string | null;
    productImageUrl: string | null;
    quantity: number;
    price: string | number;
    product: {
      id: string;
      name: string;
      imageUrl: string | null;
    } | null;
  }>;
  statusHistories: Array<{
    id: string;
    toStatus: OrderStatus;
    note: string | null;
    createdAt: string;
  }>;
}

function AccountOrderDetailContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Order not found.");
      }
      setOrder(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load order.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrder();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrder]);

  async function handleVerifyPayment() {
    if (!order || actionLoading) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.id)}/verify-payment`,
        { method: "POST" }
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setOrder(json.data);
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function handlePayNow() {
    if (!order || actionLoading) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const json = await res.json();
      if (res.ok && json.data?.redirect_url) {
        window.location.href = json.data.redirect_url;
      } else {
        setError(json.message || "Could not start payment.");
      }
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <AccountShell>
      <div className="space-y-6">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77716A] hover:text-[#B85D46]"
        >
          <ArrowLeft size={14} />
          Back to Order History
        </Link>

        {loading ? (
          <div className="border border-[#D6D3CD] bg-white p-8 text-xs text-[#77716A]">
            Loading order details...
          </div>
        ) : error || !order ? (
          <div className="border border-[#D6D3CD] bg-white p-8 text-xs text-[#B85D46]">
            {error || "Order not found."}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="border border-[#D6D3CD] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D6D3CD] pb-4">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#77716A]">
                    ORDER ID
                  </p>
                  <h2 className="mt-1 font-mono text-base font-bold">
                    {order.id}
                  </h2>
                  <p className="mt-1 text-xs text-[#77716A]">
                    Placed {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`border px-3 py-1 text-[10px] font-bold uppercase ${
                    ORDER_STATUS_META[order.status].badgeClass
                  }`}
                >
                  {ORDER_STATUS_META[order.status].label}
                </span>
              </div>

              {order.status === "PENDING" && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border border-[#B85D46]/30 bg-[#B85D46]/5 p-4">
                  <button
                    type="button"
                    onClick={handlePayNow}
                    disabled={actionLoading}
                    className="bg-[#B85D46] px-5 py-2.5 text-[10px] font-bold tracking-widest text-white hover:bg-[#9E4B38] disabled:opacity-50"
                  >
                    COMPLETE PAYMENT
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyPayment}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-4 py-2.5 text-[10px] font-bold tracking-widest text-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-50"
                  >
                    <RefreshCw size={12} />
                    VERIFY STATUS
                  </button>
                </div>
              )}

              {/* Items */}
              <div className="mt-6 divide-y divide-[#D6D3CD]">
                {order.items.map((item) => {
                  const name =
                    item.productName || item.product?.name || "Clothify Item";
                  const image =
                    item.productImageUrl ||
                    item.product?.imageUrl ||
                    FALLBACK_PRODUCT_IMAGE;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={image}
                          alt={name}
                          className="h-16 w-14 shrink-0 bg-[#E9E6E0] object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold">{name}</p>
                          <p className="mt-0.5 text-xs text-[#77716A]">
                            {item.quantity} × {formatPrice(Number(item.price))}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatPrice(Number(item.price) * item.quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-between border-t border-[#D6D3CD] pt-4 text-sm font-bold">
                <span>Total Paid</span>
                <span className="text-[#B85D46]">
                  {formatPrice(Number(order.totalPrice))}
                </span>
              </div>
            </div>

            {/* Shipping & Payment Snapshot */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="border border-[#D6D3CD] bg-white p-6 text-xs">
                <h3 className="text-sm font-bold">Shipping Snapshot</h3>
                <div className="mt-4 space-y-1.5 leading-5 text-[#4E4A45]">
                  <p className="font-semibold text-[#111111]">
                    {order.recipientName}
                  </p>
                  <p>{order.phone}</p>
                  <p>{order.address}</p>
                  <p>
                    {order.city}, {order.postalCode}
                  </p>
                  {order.trackingNumber && (
                    <p className="pt-2 font-mono font-semibold text-[#111111]">
                      Resi / Tracking: {order.trackingNumber}
                    </p>
                  )}
                </div>
              </div>

              <div className="border border-[#D6D3CD] bg-white p-6 text-xs">
                <h3 className="text-sm font-bold">Status Timeline</h3>
                <div className="mt-4 space-y-3">
                  {order.statusHistories.length === 0 ? (
                    <p className="text-[#77716A]">
                      Status: {ORDER_STATUS_META[order.status].label}
                    </p>
                  ) : (
                    order.statusHistories.map((h) => (
                      <div key={h.id} className="border-l-2 border-[#B85D46] pl-3">
                        <p className="font-semibold">
                          {ORDER_STATUS_META[h.toStatus].label}
                        </p>
                        {h.note && (
                          <p className="text-[11px] text-[#77716A]">{h.note}</p>
                        )}
                        <p className="text-[10px] text-[#77716A]">
                          {formatDate(h.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AccountShell>
  );
}

export default function AccountOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
          Loading order...
        </div>
      }
    >
      <AccountOrderDetailContent />
    </Suspense>
  );
}
