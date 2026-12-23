import type { OrderStatus } from "@/app/generated/prisma/enums";

export function formatPrice(price: number | string): string {
  const numeric = typeof price === "string" ? Number(price) : price;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending Payment",
    badgeClass: "border-[#D6D3CD] bg-[#F4F3F0] text-[#77716A]",
  },
  PAID: {
    label: "Paid",
    badgeClass: "border-[#B85D46]/30 bg-[#B85D46]/10 text-[#B85D46]",
  },
  PROCESSING: {
    label: "Processing",
    badgeClass: "border-[#111111]/20 bg-[#111111]/5 text-[#111111]",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "border-[#111111]/30 bg-[#111111] text-[#F4F3F0]",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "border-emerald-700/30 bg-emerald-50 text-emerald-800",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "border-red-700/20 bg-red-50 text-red-700",
  },
};

/**
 * Allowed status transitions for Admin actions.
 * Note: PENDING -> PAID is intentionally disallowed for manual admin updates;
 * PAID must come from Midtrans verification or webhook.
 */
export const ADMIN_ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CANCELLED"],
  PAID: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80";
