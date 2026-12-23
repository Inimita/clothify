"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { ProductCard, type ProductCardData } from "@/src/components/ProductCard";

interface CategorySummary {
  id: string;
  name: string;
  slug: string | null;
  _count: { products: number };
}

type SortOption = "newest" | "price-low" | "price-high";

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "All";
  const initialSort = (searchParams.get("sort") as SortOption) || "newest";

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setCategories(
              json.data.filter((c: CategorySummary) => c._count.products > 0)
            );
          }
        }
      } catch {
        // ignore
      }
    }
    void loadCategories();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (selectedCategory !== "All") params.set("category", selectedCategory);
        params.set("sort", sortBy);

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load catalog.");
        }
        setProducts(json.data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    void loadProducts();
    return () => controller.abort();
  }, [search, selectedCategory, sortBy]);

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 md:px-10">
      <div className="mb-8">
        <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
          COMPLETE ARCHIVE
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          All Products<span className="text-[#B85D46]">.</span>
        </h1>
      </div>

      <div className="mb-8 flex flex-col gap-4 border-y border-[#D6D3CD] py-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`px-4 py-2 text-[10px] font-semibold tracking-wider transition ${
              selectedCategory === "All"
                ? "bg-[#111111] text-[#F4F3F0]"
                : "border border-[#D6D3CD] bg-white hover:border-[#111111]"
            }`}
          >
            ALL
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 text-[10px] font-semibold tracking-wider transition ${
                selectedCategory === cat.name
                  ? "bg-[#111111] text-[#F4F3F0]"
                  : "border border-[#D6D3CD] bg-white hover:border-[#111111]"
              }`}
            >
              {cat.name.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs outline-none focus:border-[#B85D46] sm:w-80"
          />

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#77716A]">
              {products.length} products
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="animate-pulse">
              <div className="aspect-[3/4] bg-[#E3E0D9]" />
              <div className="mt-3.5 h-4 w-3/4 bg-[#E3E0D9]" />
              <div className="mt-2 h-4 w-1/3 bg-[#E3E0D9]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="border border-[#D6D3CD] bg-white p-10 text-center text-sm text-[#B85D46]">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#D6D3CD] bg-white p-14 text-center">
          <p className="font-semibold">No matching products found.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
            }}
            className="mt-4 bg-[#111111] px-5 py-2.5 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 md:px-10">
            <p className="text-sm text-[#77716A]">Loading catalog...</p>
          </main>
        }
      >
        <ProductsCatalogContent />
      </Suspense>
      <Footer />
    </div>
  );
}
