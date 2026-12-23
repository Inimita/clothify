"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { ProductCard, type ProductCardData } from "@/src/components/ProductCard";

type SortOption = "newest" | "price-low" | "price-high";

function CategoryContent() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug);

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categoryName, setCategoryName] = useState<string>(slug);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(
          `/api/products?category=${encodeURIComponent(slug)}&sort=${sortBy}`
        );
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load category.");
        }
        setProducts(json.data);
        if (json.data.length > 0 && json.data[0].category?.name) {
          setCategoryName(json.data[0].category.name);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load category."
        );
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [slug, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 md:px-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77716A] transition hover:text-[#B85D46]"
        >
          <ArrowLeft size={14} />
          All Products
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 border-b border-[#D6D3CD] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
              CATEGORY
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              {categoryName}
              <span className="text-[#B85D46]">.</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#77716A]">
              {products.length} {products.length === 1 ? "item" : "items"}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort category products"
              className="border border-[#D6D3CD] bg-white px-4 py-2 text-xs outline-none focus:border-[#B85D46]"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="animate-pulse">
                  <div className="aspect-[3/4] bg-[#E3E0D9]" />
                  <div className="mt-3 h-4 w-3/4 bg-[#E3E0D9]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="border border-[#D6D3CD] bg-white p-10 text-center text-sm text-[#B85D46]">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-[#D6D3CD] bg-white p-14 text-center">
              <p className="font-semibold">
                No products found in this category.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-block bg-[#111111] px-6 py-3 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
              >
                BROWSE ALL PRODUCTS
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
          Loading category...
        </div>
      }
    >
      <CategoryContent />
    </Suspense>
  );
}
