"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/src/components/AdminShell";
import {
  ADMIN_ALLOWED_TRANSITIONS,
  FALLBACK_PRODUCT_IMAGE,
  formatDate,
  formatPrice,
  ORDER_STATUS_META,
} from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface AdminOrderDetail {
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
  user: { name: string; email: string } | null;
  items: Array<{
    id: string;
    productName: string | null;
    productImageUrl: string | null;
    quantity: number;
    price: string | number;
    product: { name: string; imageUrl: string | null } | null;
  }>;
  statusHistories: Array<{
    id: string;
    toStatus: OrderStatus;
    note: string | null;
    createdAt: string;
  }>;
}

function AdminOrderDetailContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadOrder = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setOrder(json.data);
      setTrackingNumber(json.data.trackingNumber || "");
    } else {
      setError(json.message || "Order not found.");
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrder();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrder]);

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!order || saving) return;
    setSaving(true);
    setError("");
    setFeedback("");

    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(nextStatus ? { status: nextStatus } : {}),
          trackingNumber,
          note,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update order.");
      }
      setOrder(json.data);
      setNextStatus("");
      setNote("");
      setFeedback("Order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  const allowedTransitions = order
    ? ADMIN_ALLOWED_TRANSITIONS[order.status]
    : [];

  return (
    <AdminShell title="Order Detail" breadcrumb={`Orders / ${id}`}>
      <Link
        href="/admin/orders"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#77716A] hover:text-[#B85D46]"
      >
        <ArrowLeft size={14} />
        Back to Orders
      </Link>

      {loading ? (
        <div className="border border-[#D6D3CD] bg-white p-8 text-xs text-[#77716A]">
          Loading order...
        </div>
      ) : !order ? (
        <div className="border border-[#D6D3CD] bg-white p-8 text-xs text-[#B85D46]">
          {error || "Order not found."}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="border border-[#D6D3CD] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6D3CD] pb-4">
                <div>
                  <p className="font-mono text-sm font-bold">{order.id}</p>
                  <p className="text-xs text-[#77716A]">
                    {formatDate(order.createdAt)} •{" "}
                    {order.user?.email || "Legacy Guest"}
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

              <div className="mt-4 divide-y divide-[#D6D3CD]">
                {order.items.map((item) => {
                  const name =
                    item.productName || item.product?.name || "Item";
                  const image =
                    item.productImageUrl ||
                    item.product?.imageUrl ||
                    FALLBACK_PRODUCT_IMAGE;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={image}
                          alt={name}
                          className="h-12 w-10 bg-[#E9E6E0] object-cover"
                        />
                        <div>
                          <p className="font-semibold">{name}</p>
                          <p className="text-[#77716A]">
                            {item.quantity} × {formatPrice(Number(item.price))}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold">
                        {formatPrice(Number(item.price) * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-between border-t border-[#D6D3CD] pt-4 text-sm font-bold">
                <span>Order Total</span>
                <span className="text-[#B85D46]">
                  {formatPrice(Number(order.totalPrice))}
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="border border-[#D6D3CD] bg-white p-6 text-xs">
                <h3 className="text-sm font-bold">Shipping Information</h3>
                <div className="mt-3 space-y-1 text-[#4E4A45]">
                  <p className="font-semibold text-[#111111]">
                    {order.recipientName}
                  </p>
                  <p>{order.phone}</p>
                  <p>{order.address}</p>
                  <p>
                    {order.city}, {order.postalCode}
                  </p>
                </div>
              </div>

              <div className="border border-[#D6D3CD] bg-white p-6 text-xs">
                <h3 className="text-sm font-bold">Payment Verification</h3>
                <div className="mt-3 space-y-1.5 text-[#4E4A45]">
                  <p>
                    Ref:{" "}
                    <span className="font-mono">
                      {order.paymentReference || "Not yet paid"}
                    </span>
                  </p>
                  <p>Method: {order.paymentType || "—"}</p>
                  <p>
                    Paid At: {order.paidAt ? formatDate(order.paidAt) : "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-[#D6D3CD] bg-white p-6 text-xs">
              <h3 className="text-sm font-bold">Status History</h3>
              <div className="mt-4 space-y-3">
                {order.statusHistories.map((h) => (
                  <div key={h.id} className="border-l-2 border-[#B85D46] pl-3">
                    <p className="font-semibold">
                      {ORDER_STATUS_META[h.toStatus].label}
                    </p>
                    {h.note && <p className="text-[#77716A]">{h.note}</p>}
                    <p className="text-[10px] text-[#77716A]">
                      {formatDate(h.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit border border-[#D6D3CD] bg-white p-6">
            <h2 className="text-sm font-bold">Fulfillment & Status Update</h2>
            <p className="mt-1 text-[11px] text-[#77716A]">
              Note: Pending orders can only become Paid via Midtrans
              verification.
            </p>

            {error && (
              <div className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            {feedback && (
              <div className="mt-4 border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                {feedback}
              </div>
            )}

            <form onSubmit={handleUpdateOrder} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Update Status
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) =>
                    setNextStatus(e.target.value as OrderStatus | "")
                  }
                  disabled={allowedTransitions.length === 0}
                  className="w-full border border-[#D6D3CD] px-3 py-2.5 text-xs outline-none focus:border-[#B85D46] disabled:bg-[#F4F3F0]"
                >
                  <option value="">
                    Keep current ({ORDER_STATUS_META[order.status].label})
                  </option>
                  {allowedTransitions.map((s) => (
                    <option key={s} value={s}>
                      Move to {ORDER_STATUS_META[s].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Tracking Number (Resi)
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. JNE-123456789"
                  className="w-full border border-[#D6D3CD] px-3 py-2.5 text-xs outline-none focus:border-[#B85D46]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Internal Note
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional status update note"
                  className="w-full resize-none border border-[#D6D3CD] px-3 py-2 text-xs outline-none focus:border-[#B85D46]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#111111] py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46] disabled:opacity-50"
              >
                {saving ? "SAVING..." : "UPDATE ORDER"}
              </button>
            </form>
          </aside>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
          Loading order...
        </div>
      }
    >
      <AdminOrderDetailContent />
    </Suspense>
  );
}
