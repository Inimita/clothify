"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, ShieldCheck, Truck } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { useStore } from "@/src/components/StoreProvider";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/src/lib/format";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  category: {
    id: string;
    name: string;
    slug: string | null;
  };
}

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [imgSrc, setImgSrc] = useState(FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    async function getProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/products/${id}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Product not found");
        }

        setProduct(result.data);
        setImgSrc(result.data.imageUrl || FALLBACK_PRODUCT_IMAGE);
        setQuantity(1);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    }

    void getProduct();
  }, [id]);

  async function handleAddToBag() {
    if (!product || product.stock <= 0 || adding) return;
    setAdding(true);
    await addToCart({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      imageUrl: imgSrc,
      quantity,
      stock: product.stock,
      categoryName: product.category.name,
    });
    setAdding(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 py-8 md:px-10 md:py-12">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77716A] transition hover:text-[#B85D46]"
        >
          <ArrowLeft size={14} />
          Back to Collection
        </Link>

        {loading ? (
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <div className="aspect-[3/4] animate-pulse bg-[#E3E0D9]" />
            <div className="space-y-4 py-8">
              <div className="h-4 w-24 animate-pulse bg-[#E3E0D9]" />
              <div className="h-10 w-3/4 animate-pulse bg-[#E3E0D9]" />
              <div className="h-6 w-1/3 animate-pulse bg-[#E3E0D9]" />
              <div className="h-24 w-full animate-pulse bg-[#E3E0D9]" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="mt-10 border border-[#D6D3CD] bg-white p-12 text-center">
            <p className="text-base font-semibold">
              {error || "Product not found."}
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block bg-[#111111] px-6 py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
            >
              RETURN TO SHOP
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 md:grid-cols-12">
            {/* Image */}
            <div className="md:col-span-6 lg:col-span-6">
              <div className="aspect-[3/4] overflow-hidden border border-[#D6D3CD] bg-[#E9E6E0]">
                <img
                  src={imgSrc}
                  alt={product.name}
                  onError={() => {
                    if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
                      setImgSrc(FALLBACK_PRODUCT_IMAGE);
                    }
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col justify-center md:col-span-6 lg:col-span-6 lg:pl-8">
              <Link
                href={`/categories/${product.category.slug || product.category.id}`}
                className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#B85D46] hover:underline"
              >
                {product.category.name}
              </Link>

              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-2xl font-semibold text-[#B85D46]">
                {formatPrice(Number(product.price))}
              </p>

              <div className="mt-6 border-y border-[#D6D3CD] py-6">
                <p className="text-sm leading-7 text-[#4E4A45]">
                  {product.description ||
                    "Curated Clothify wardrobe piece designed for versatile daily wear."}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#77716A]">
                  Availability
                </span>
                <span
                  className={`font-semibold ${
                    product.stock > 0 ? "text-[#111111]" : "text-[#B85D46]"
                  }`}
                >
                  {product.stock > 0
                    ? `${product.stock} in stock`
                    : "Out of stock"}
                </span>
              </div>

              {product.stock > 0 && (
                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="inline-flex items-center border border-[#D6D3CD] bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex h-12 w-12 items-center justify-center text-lg transition hover:bg-[#F4F3F0] disabled:opacity-35"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={product.stock}
                      value={quantity}
                      aria-label="Quantity"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (isNaN(val) || val < 1) setQuantity(1);
                        else if (val > product.stock) setQuantity(product.stock);
                        else setQuantity(val);
                      }}
                      className="h-12 w-14 bg-transparent text-center text-sm font-semibold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={quantity >= product.stock}
                      aria-label="Increase quantity"
                      className="flex h-12 w-12 items-center justify-center text-lg transition hover:bg-[#F4F3F0] disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    disabled={adding}
                    className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#111111] px-8 text-xs font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46] disabled:opacity-50"
                  >
                    <ShoppingBag size={16} />
                    {adding ? "ADDING..." : "ADD TO BAG"}
                  </button>
                </div>
              )}

              <div className="mt-6 flex items-center gap-4">
                <Link
                  href="/cart"
                  className="text-xs font-semibold underline underline-offset-4 hover:text-[#B85D46]"
                >
                  View Shopping Bag →
                </Link>
              </div>

              <div className="mt-8 space-y-3 border-t border-[#D6D3CD] pt-6 text-xs text-[#77716A]">
                <div className="flex items-center gap-2.5">
                  <Truck size={15} className="text-[#B85D46]" />
                  <span>Ships nationwide with tracking number</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={15} className="text-[#B85D46]" />
                  <span>Verified payment via Midtrans Sandbox</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0]">
          <p className="text-sm text-[#77716A]">Loading product...</p>
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
