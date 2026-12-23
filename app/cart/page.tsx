"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { useStore } from "@/src/components/StoreProvider";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/src/lib/format";

const SELECTED_STORAGE_KEY = "clothify-selected-items";

export default function CartPage() {
  const router = useRouter();
  const {
    user,
    isProfileComplete,
    cart,
    cartLoading,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const [selectionOverride, setSelectionOverride] = useState<string[] | null>(
    () => {
      if (typeof window === "undefined") return null;
      try {
        const saved = localStorage.getItem(SELECTED_STORAGE_KEY);
        return saved ? (JSON.parse(saved) as string[]) : null;
      } catch {
        return null;
      }
    }
  );

  const selectedProductIds =
    selectionOverride !== null
      ? selectionOverride.filter((id) =>
          cart.some((item) => item.productId === id)
        )
      : cart.map((item) => item.productId);

  function setSelectedProductIds(ids: string[]) {
    setSelectionOverride(ids);
    localStorage.setItem(SELECTED_STORAGE_KEY, JSON.stringify(ids));
  }

  function toggleSelection(productId: string) {
    const updated = selectedProductIds.includes(productId)
      ? selectedProductIds.filter((id) => id !== productId)
      : [...selectedProductIds, productId];
    setSelectedProductIds(updated);
    localStorage.setItem(SELECTED_STORAGE_KEY, JSON.stringify(updated));
  }

  function toggleSelectAll() {
    const allSelected = selectedProductIds.length === cart.length;
    const updated = allSelected ? [] : cart.map((item) => item.productId);
    setSelectedProductIds(updated);
    localStorage.setItem(SELECTED_STORAGE_KEY, JSON.stringify(updated));
  }

  function handleProceedToCheckout() {
    if (selectedProductIds.length === 0) return;
    localStorage.setItem(
      SELECTED_STORAGE_KEY,
      JSON.stringify(selectedProductIds)
    );

    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }

    if (!isProfileComplete) {
      router.push("/account/profile?redirect=/checkout&reason=incomplete");
      return;
    }

    router.push("/checkout");
  }

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const selectedItems = cart.filter((item) =>
    selectedProductIds.includes(item.productId)
  );
  const selectedTotalItems = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalPrice = selectedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 md:px-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77716A] transition hover:text-[#B85D46]"
        >
          <ArrowLeft size={14} />
          Continue Shopping
        </Link>

        <h1 className="mt-6 text-3xl font-bold tracking-tight">
          Your Shopping Bag<span className="text-[#B85D46]">.</span>
        </h1>
        <p className="mt-1.5 text-xs text-[#77716A]">
          {totalItems} {totalItems === 1 ? "item" : "items"} in your bag
        </p>

        {cartLoading ? (
          <div className="mt-10 space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse border border-[#D6D3CD] bg-white"
              />
            ))}
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-10 border border-[#D6D3CD] bg-white p-12 text-center">
            <p className="text-lg font-semibold">Your bag is empty</p>
            <p className="mt-2 text-xs text-[#77716A]">
              Explore our curated collection to add pieces to your bag.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-block bg-[#111111] px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46]"
            >
              EXPLORE PRODUCTS
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              <label className="flex cursor-pointer items-center gap-3 border-b border-[#D6D3CD] pb-4 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={
                    cart.length > 0 &&
                    selectedProductIds.length === cart.length
                  }
                  onChange={toggleSelectAll}
                  className="h-4 w-4 accent-[#B85D46]"
                />
                <span>Select All ({cart.length})</span>
              </label>

              {cart.map((item) => (
                <article
                  key={item.productId}
                  className="flex gap-4 border border-[#D6D3CD] bg-white p-4"
                >
                  <div className="flex items-start pt-1">
                    <input
                      type="checkbox"
                      checked={selectedProductIds.includes(item.productId)}
                      onChange={() => toggleSelection(item.productId)}
                      aria-label={`Select ${item.name}`}
                      className="h-4 w-4 cursor-pointer accent-[#B85D46]"
                    />
                  </div>

                  <Link
                    href={`/products/${item.productId}`}
                    className="h-28 w-22 shrink-0 overflow-hidden bg-[#E9E6E0]"
                  >
                    <img
                      src={item.imageUrl || FALLBACK_PRODUCT_IMAGE}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between sm:flex-row sm:items-center">
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-sm font-semibold hover:text-[#B85D46]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1.5 text-sm font-semibold text-[#B85D46]">
                        {formatPrice(item.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="mt-3 inline-flex items-center gap-1 text-[11px] text-[#77716A] transition hover:text-[#B85D46]"
                      >
                        <Trash2 size={12} />
                        Remove
                      </button>
                    </div>

                    <div className="mt-4 flex items-center gap-3 sm:mt-0">
                      <div className="inline-flex items-center border border-[#D6D3CD]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center text-sm hover:bg-[#F4F3F0]"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={
                            item.stock !== undefined &&
                            item.quantity >= item.stock
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center text-sm hover:bg-[#F4F3F0] disabled:opacity-35"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit border border-[#D6D3CD] bg-white p-6">
              <h2 className="text-base font-bold tracking-tight">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 border-b border-[#D6D3CD] pb-5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#77716A]">Selected Products</span>
                  <span className="font-medium">{selectedItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#77716A]">Total Quantity</span>
                  <span className="font-medium">{selectedTotalItems} items</span>
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#77716A]">
                  Subtotal
                </span>
                <span className="text-lg font-bold text-[#B85D46]">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              {!user && (
                <p className="mt-4 border border-[#D6D3CD] bg-[#F4F3F0] p-3 text-[11px] leading-5 text-[#55504A]">
                  You will be asked to sign in before completing checkout. Your
                  bag items will be preserved.
                </p>
              )}

              <button
                type="button"
                onClick={handleProceedToCheckout}
                disabled={selectedItems.length === 0}
                className="mt-6 w-full bg-[#111111] py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46] disabled:cursor-not-allowed disabled:opacity-40"
              >
                PROCEED TO CHECKOUT
              </button>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
