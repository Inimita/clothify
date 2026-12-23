"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Archive } from "lucide-react";
import { AdminShell } from "@/src/components/AdminShell";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/src/lib/format";

interface AdminProduct {
  id: string;
  name: string;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  isFeatured: boolean;
  category: { id: string; name: string };
  _count: { orderItems: number };
}

interface AdminCategory {
  id: string;
  name: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const json = await res.json();
        if (json.success) setCategories(json.data);
      }
    }
    void loadCategories();
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (categoryId !== "all") params.set("categoryId", categoryId);
    if (filter !== "all") params.set("filter", filter);

    const res = await fetch(`/api/admin/products?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success) setProducts(json.data);
    }
    setLoading(false);
  }, [search, categoryId, filter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProducts();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  async function handleArchiveOrDelete(product: AdminProduct) {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    setFeedback(json.message || "Updated product.");
    await loadProducts();
  }

  return (
    <AdminShell title="Product Management" breadcrumb="Products">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-60 border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="low">Low Stock (≤ 5)</option>
            <option value="out">Out of Stock</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-[11px] font-bold tracking-widest text-[#F4F3F0] transition hover:bg-[#B85D46]"
        >
          <Plus size={14} />
          ADD PRODUCT
        </Link>
      </div>

      {feedback && (
        <div className="mb-4 border border-[#D6D3CD] bg-white px-4 py-3 text-xs font-medium text-[#B85D46]">
          {feedback}
        </div>
      )}

      <div className="overflow-x-auto border border-[#D6D3CD] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D6D3CD] bg-[#F4F3F0] text-[10px] font-bold uppercase tracking-wider text-[#77716A]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price (IDR)</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6D3CD]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#77716A]">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#77716A]">
                  No products match the current filters.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F3F0]/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl || FALLBACK_PRODUCT_IMAGE}
                        alt={p.name}
                        className="h-11 w-9 shrink-0 bg-[#E9E6E0] object-cover"
                      />
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        {p.isFeatured && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-[#B85D46]">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#55504A]">
                    {p.category.name}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#B85D46]">
                    {formatPrice(Number(p.price))}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        p.stock === 0
                          ? "text-red-600"
                          : p.stock <= 5
                            ? "text-[#B85D46]"
                            : "text-[#111111]"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`border px-2 py-0.5 text-[9px] font-bold uppercase ${
                        p.isActive
                          ? "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                          : "border-[#D6D3CD] bg-[#F4F3F0] text-[#77716A]"
                      }`}
                    >
                      {p.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="inline-flex items-center gap-1 border border-[#D6D3CD] px-2.5 py-1.5 text-[10px] font-semibold hover:border-[#111111]"
                      >
                        <Pencil size={12} />
                        Edit
                      </Link>
                      {p.isActive && (
                        <button
                          type="button"
                          onClick={() => handleArchiveOrDelete(p)}
                          className="inline-flex items-center gap-1 border border-[#D6D3CD] px-2.5 py-1.5 text-[10px] font-semibold text-[#77716A] hover:border-[#B85D46] hover:text-[#B85D46]"
                        >
                          <Archive size={12} />
                          {p._count.orderItems > 0 ? "Archive" : "Delete"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
