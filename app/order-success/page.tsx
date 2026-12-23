"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { formatPrice, ORDER_STATUS_META } from "@/src/lib/format";
import type { OrderStatus } from "@/app/generated/prisma/enums";

interface VerifiedOrder {
  id: string;
  status: OrderStatus;
  totalPrice: string | number;
  recipientName: string;
  paymentType: string | null;
  paymentReference: string | null;
  createdAt: string;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId =
    searchParams.get("orderId") || searchParams.get("order_id") || "";

  const [order, setOrder] = useState<VerifiedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const verifyOrder = useCallback(async () => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    try {
      setVerifying(true);
      setError("");
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}/verify-payment`,
        { method: "POST" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Unable to verify order status.");
      }
      setOrder(json.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify payment status."
      );
    } finally {
      setLoading(false);
      setVerifying(false);
    }
  }, [orderId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void verifyOrder();
    }, 0);
    return () => clearTimeout(timer);
  }, [verifyOrder]);

  const statusMeta = order ? ORDER_STATUS_META[order.status] : null;
  const isPaid =
    order &&
    ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"].includes(order.status);
  const isCancelled = order?.status === "CANCELLED";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-5 py-16">
      <div className="w-full border border-[#D6D3CD] bg-white p-8 text-center md:p-10">
        {loading ? (
          <p className="py-10 text-sm text-[#77716A]">
            Verifying payment status with Midtrans...
          </p>
        ) : error ? (
          <div>
            <XCircle size={40} className="mx-auto text-[#B85D46]" />
            <h1 className="mt-4 text-2xl font-bold">Verification Notice</h1>
            <p className="mt-2 text-xs text-[#77716A]">{error}</p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/account/orders"
                className="bg-[#111111] px-6 py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
              >
                VIEW MY ORDERS
              </Link>
            </div>
          </div>
        ) : !order ? (
          <div>
            <h1 className="text-2xl font-bold">Order Reference Missing</h1>
            <p className="mt-2 text-xs text-[#77716A]">
              Check your order history in your account.
            </p>
            <Link
              href="/account/orders"
              className="mt-6 inline-block bg-[#111111] px-6 py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0]"
            >
              GO TO ORDERS
            </Link>
          </div>
        ) : (
          <div>
            {isPaid ? (
              <CheckCircle2
                size={44}
                className="mx-auto text-emerald-700"
                strokeWidth={1.6}
              />
            ) : isCancelled ? (
              <XCircle
                size={44}
                className="mx-auto text-red-600"
                strokeWidth={1.6}
              />
            ) : (
              <Clock
                size={44}
                className="mx-auto text-[#B85D46]"
                strokeWidth={1.6}
              />
            )}

            <h1 className="mt-5 text-2xl font-bold tracking-tight">
              {isPaid
                ? "Payment Confirmed"
                : isCancelled
                  ? "Order Cancelled"
                  : "Awaiting Payment Confirmation"}
            </h1>

            <p className="mt-2 text-xs leading-6 text-[#77716A]">
              {isPaid
                ? "Thank you for shopping with Clothify. Your payment has been verified."
                : isCancelled
                  ? "This transaction was cancelled or expired."
                  : "Your order has been recorded. If you just completed payment, click refresh to verify with Midtrans."}
            </p>

            <div className="mt-6 space-y-3 border border-[#D6D3CD] bg-[#F4F3F0]/60 p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-[#77716A]">Order ID</span>
                <span className="font-mono font-semibold">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77716A]">Status</span>
                {statusMeta && (
                  <span
                    className={`border px-2 py-0.5 text-[10px] font-bold uppercase ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-[#77716A]">Total</span>
                <span className="font-bold text-[#B85D46]">
                  {formatPrice(Number(order.totalPrice))}
                </span>
              </div>
              {order.paymentType && (
                <div className="flex justify-between">
                  <span className="text-[#77716A]">Method</span>
                  <span className="uppercase">{order.paymentType}</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {order.status === "PENDING" && (
                <button
                  type="button"
                  onClick={verifyOrder}
                  disabled={verifying}
                  className="inline-flex items-center justify-center gap-2 border border-[#111111] px-6 py-3 text-[11px] font-bold tracking-widest text-[#111111] transition hover:bg-[#111111] hover:text-[#F4F3F0] disabled:opacity-50"
                >
                  <RefreshCw size={14} />
                  {verifying ? "VERIFYING..." : "REFRESH PAYMENT STATUS"}
                </button>
              )}

              <Link
                href={`/account/orders/${order.id}`}
                className="bg-[#111111] px-6 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46]"
              >
                VIEW ORDER DETAILS
              </Link>

              <Link
                href="/products"
                className="text-xs font-semibold text-[#77716A] underline underline-offset-4 hover:text-[#111111]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex flex-1 items-center justify-center p-10 text-sm text-[#77716A]">
            Checking order...
          </main>
        }
      >
        <OrderSuccessContent />
      </Suspense>
      <Footer />
    </div>
  );
}
