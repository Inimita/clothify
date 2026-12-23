"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { useStore } from "@/src/components/StoreProvider";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/src/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    user,
    isProfileComplete,
    authLoading,
    cart,
    cartLoading,
    refreshCart,
  } = useStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formDraft, setFormDraft] = useState<{
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  } | null>(null);

  const form = formDraft ?? {
    fullName: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    postalCode: user?.postalCode || "",
  };

  // Redirect unauthenticated or incomplete-profile users
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?redirect=/checkout");
      return;
    }
    if (!isProfileComplete) {
      router.replace("/account/profile?redirect=/checkout&reason=incomplete");
    }
  }, [user, isProfileComplete, authLoading, router]);

  const selectedCart = useMemo(() => {
    if (typeof window === "undefined") return cart;
    const savedSelection = localStorage.getItem("clothify-selected-items");
    if (savedSelection) {
      try {
        const selectedIds = JSON.parse(savedSelection) as string[];
        return cart.filter((item) => selectedIds.includes(item.productId));
      } catch {
        return cart;
      }
    }
    return cart;
  }, [cart]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setFormDraft({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  const subtotal = selectedCart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  async function handlePlaceOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || selectedCart.length === 0) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: form.fullName,
          phone: form.phone,
          address: form.address,
          city: form.city,
          postalCode: form.postalCode,
          items: selectedCart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.code === "UNAUTHENTICATED") {
          router.push("/login?redirect=/checkout");
          return;
        }
        if (result.code === "PROFILE_INCOMPLETE") {
          router.push(
            "/account/profile?redirect=/checkout&reason=incomplete"
          );
          return;
        }
        throw new Error(result.message || "Failed to place order.");
      }

      const orderId = result.data.id;

      const paymentResponse = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.data?.redirect_url) {
        throw new Error(
          paymentResult.message || "Failed to initialize Midtrans payment."
        );
      }

      localStorage.removeItem("clothify-selected-items");
      await refreshCart();

      window.location.href = paymentResult.data.redirect_url;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (authLoading || cartLoading || !user || !isProfileComplete) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14">
          <p className="text-sm text-[#77716A]">Preparing checkout...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (selectedCart.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
        <Navbar />
        <main className="mx-auto w-full max-w-xl flex-1 px-5 py-20 text-center">
          <h1 className="text-2xl font-bold">No Items Selected</h1>
          <p className="mt-3 text-xs text-[#77716A]">
            Please select at least one item from your shopping bag to proceed.
          </p>
          <Link
            href="/cart"
            className="mt-6 inline-block bg-[#111111] px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] hover:bg-[#B85D46]"
          >
            BACK TO BAG
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 md:px-10">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77716A] transition hover:text-[#B85D46]"
        >
          <ArrowLeft size={14} />
          Back to Bag
        </Link>

        <h1 className="mt-6 text-3xl font-bold tracking-tight">
          Checkout<span className="text-[#B85D46]">.</span>
        </h1>
        <p className="mt-1.5 text-xs text-[#77716A]">
          Signed in as <span className="font-semibold">{user.email}</span>
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handlePlaceOrder}
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]"
        >
          <section className="border border-[#D6D3CD] bg-white p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-[#D6D3CD] pb-4">
              <h2 className="text-lg font-bold">Shipping Destination</h2>
              <Link
                href="/account/profile"
                className="text-[11px] font-semibold text-[#B85D46] hover:underline"
              >
                Edit Default Profile
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Recipient Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Full Street Address
                </label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  rows={3}
                  className="w-full resize-none border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    City / Regency
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    required
                    className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
                  />
                </div>
              </div>
            </div>
          </section>

          <aside className="h-fit border border-[#D6D3CD] bg-white p-6">
            <h2 className="text-base font-bold">Order Items</h2>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto border-b border-[#D6D3CD] pb-4">
              {selectedCart.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <img
                    src={item.imageUrl || FALLBACK_PRODUCT_IMAGE}
                    alt={item.name}
                    className="h-14 w-12 shrink-0 bg-[#E9E6E0] object-cover"
                  />
                  <div className="flex-1 text-xs">
                    <p className="line-clamp-1 font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-[#77716A]">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#77716A]">
                Total
              </span>
              <span className="text-lg font-bold text-[#B85D46]">
                {formatPrice(subtotal)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 flex w-full items-center justify-center gap-2 bg-[#B85D46] py-4 text-[11px] font-bold tracking-[0.2em] text-white transition hover:bg-[#9E4B38] disabled:opacity-50"
            >
              <Lock size={14} />
              {isSubmitting ? "PROCESSING..." : "PAY WITH MIDTRANS"}
            </button>
          </aside>
        </form>
      </main>

      <Footer />
    </div>
  );
}
