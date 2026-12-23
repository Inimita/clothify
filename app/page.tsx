"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { ProductCard, type ProductCardData } from "@/src/components/ProductCard";

interface CategorySummary {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  _count: { products: number };
}

type SortOption = "newest" | "price-low" | "price-high";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85";
const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85";

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[3/4] bg-[#E3E0D9]" />
          <div className="mt-3.5 h-4 w-3/4 bg-[#E3E0D9]" />
          <div className="mt-2 h-4 w-1/3 bg-[#E3E0D9]" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductCardData[]>(
    []
  );
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    async function loadMeta() {
      try {
        const [catRes, featRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/products?featured=true&limit=4"),
        ]);

        if (catRes.ok) {
          const catJson = await catRes.json();
          if (catJson.success) {
            setCategories(
              catJson.data.filter(
                (c: CategorySummary) => c._count.products > 0
              )
            );
          }
        }

        if (featRes.ok) {
          const featJson = await featRes.json();
          if (featJson.success && featJson.data.length > 0) {
            setFeaturedProducts(featJson.data);
          }
        }
      } catch {
        // non-blocking
      }
    }
    void loadMeta();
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

        const response = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load products right now.");
        }

        const result = await response.json();
        if (!result.success) {
          throw new Error(result.message || "Failed to load products.");
        }

        setProducts(result.data);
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

  const highlightProducts =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION — Editorial Split */}
        <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-10 md:grid-cols-12 md:px-10 md:py-16">
          <div className="md:col-span-6 lg:col-span-5">
            <p className="text-[10px] font-bold tracking-[0.35em] text-[#B85D46]">
              SEASONAL EDITORIAL — 2026
            </p>
            <h1 className="mt-4 text-4xl font-black leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              DRESS LIKE{" "}
              <span className="font-serif font-normal italic text-[#B85D46]">
                YOURSELF
              </span>
              .
            </h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#55504A]">
              Thoughtfully curated wardrobe essentials—tailored silhouettes,
              breathable fabrics, and warm neutral tones designed for effortless
              daily dressing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#111111] px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46]"
              >
                SHOP COLLECTION
                <ArrowRight size={15} />
              </Link>
              <a
                href="#products"
                className="inline-flex items-center border border-[#111111] px-7 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#111111] transition hover:bg-[#111111] hover:text-[#F4F3F0]"
              >
                BROWSE CATALOG
              </a>
            </div>
          </div>

          <div className="md:col-span-6 lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden border border-[#D6D3CD] bg-[#E8E5DE] md:aspect-[16/11]">
              <img
                src={HERO_IMAGE}
                alt="Clothify Editorial Fashion Collection"
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 border border-[#D6D3CD] bg-[#F4F3F0]/95 px-4 py-2.5">
                <p className="text-[9px] font-bold tracking-[0.25em] text-[#B85D46]">
                  CURATED CAPSULE
                </p>
                <p className="mt-0.5 text-xs font-semibold">
                  Modern Essentials & Outerwear
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* VALUE PROPOSITION STRIP */}
        <section className="border-y border-[#D6D3CD] bg-[#ECEAE4]">
          <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-5 text-xs md:grid-cols-3 md:px-10">
            <div className="flex items-center gap-3">
              <Sparkles size={16} className="shrink-0 text-[#B85D46]" />
              <span>Curated editorial pieces, updated weekly</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="shrink-0 text-[#B85D46]" />
              <span>Verified Midtrans Sandbox secure payments</span>
            </div>
            <div className="flex items-center gap-3">
              <Truck size={16} className="shrink-0 text-[#B85D46]" />
              <span>Tracked nationwide delivery across Indonesia</span>
            </div>
          </div>
        </section>

        {/* CATEGORY TILES */}
        {categories.length > 0 && (
          <section
            id="categories"
            className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-14 md:px-10"
          >
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
                  EXPLORE BY DEPARTMENT
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                  Shop by Category<span className="text-[#B85D46]">.</span>
                </h2>
              </div>
              <Link
                href="/products"
                className="text-xs font-semibold tracking-wider text-[#111111] underline underline-offset-4 hover:text-[#B85D46]"
              >
                View all
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {categories.slice(0, 10).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug || cat.id}`}
                  className="group flex flex-col justify-between border border-[#D6D3CD] bg-white p-5 transition hover:border-[#111111]"
                >
                  <div>
                    <span className="text-[9px] font-bold tracking-[0.2em] text-[#B85D46]">
                      DEPARTMENT
                    </span>
                    <h3 className="mt-2 text-sm font-bold tracking-tight transition group-hover:text-[#B85D46]">
                      {cat.name}
                    </h3>
                  </div>
                  <div className="mt-6 flex items-center justify-between text-[11px] text-[#77716A]">
                    <span>{cat._count.products} items</span>
                    <ArrowRight
                      size={14}
                      className="transition group-hover:translate-x-1 group-hover:text-[#B85D46]"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FEATURED / NEW ARRIVALS */}
        {highlightProducts.length > 0 && (
          <section className="mx-auto max-w-[1440px] border-t border-[#D6D3CD] px-5 py-14 md:px-10">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
                  EDITOR&apos;S PICK
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                  Featured Pieces<span className="text-[#B85D46]">.</span>
                </h2>
              </div>
              <Link
                href="/products?sort=newest"
                className="text-xs font-semibold tracking-wider underline underline-offset-4 hover:text-[#B85D46]"
              >
                See New Arrivals
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
              {highlightProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* EDITORIAL BANNER */}
        <section className="mx-auto max-w-[1440px] px-5 py-6 md:px-10">
          <div className="grid overflow-hidden border border-[#D6D3CD] bg-[#111111] text-[#F4F3F0] md:grid-cols-12">
            <div className="flex flex-col justify-center p-8 md:col-span-6 md:p-12">
              <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
                THE CLOTHIFY STUDIO
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-snug md:text-4xl">
                Built around lasting wardrobe staples.
              </h2>
              <p className="mt-4 max-w-md text-xs leading-6 text-[#AAA59E]">
                Every piece is selected to pair seamlessly across seasons—clean
                lines, versatile tones, and comfortable tailoring.
              </p>
              <div className="mt-7">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 border border-[#F4F3F0] px-6 py-3 text-[10px] font-bold tracking-[0.2em] transition hover:border-[#B85D46] hover:bg-[#B85D46]"
                >
                  EXPLORE FULL CATALOG
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div className="aspect-[16/10] md:col-span-6 md:aspect-auto">
              <img
                src={EDITORIAL_IMAGE}
                alt="Clothify Studio Garments"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* FULL COLLECTION EXPLORER */}
        <section
          id="products"
          className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-16 md:px-10"
        >
          <div className="mb-8">
            <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
              CURATED FOR YOU
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Our Collection<span className="text-[#B85D46]">.</span>
            </h2>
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
                id="search"
                type="text"
                placeholder="Search products by name or style..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs outline-none focus:border-[#B85D46] sm:w-80"
              />

              <div className="flex items-center gap-3">
                <span className="text-xs text-[#77716A]">
                  {products.length} {products.length === 1 ? "item" : "items"}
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
            <ProductGridSkeleton />
          ) : error ? (
            <div className="border border-[#D6D3CD] bg-white p-12 text-center">
              <p className="text-sm font-medium text-[#B85D46]">{error}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="border border-[#D6D3CD] bg-white p-14 text-center">
              <p className="text-base font-semibold">No products found.</p>
              <p className="mt-2 text-xs text-[#77716A]">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-5 bg-[#111111] px-5 py-2.5 text-[10px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
