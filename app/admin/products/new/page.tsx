"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/src/components/AdminShell";

interface CategoryOption {
  id: string;
  name: string;
}

export default function AdminNewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "10",
    imageUrl: "",
    categoryId: "",
    isFeatured: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          setCategories(json.data);
          setForm((f) => ({ ...f, categoryId: json.data[0].id }));
        }
      }
    }
    void loadCategories();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to create product.");
      }
      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminShell title="Add New Product" breadcrumb="Products / New">
      <Link
        href="/admin/products"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#77716A] hover:text-[#B85D46]"
      >
        <ArrowLeft size={14} />
        Back to Products
      </Link>

      <div className="max-w-2xl border border-[#D6D3CD] bg-white p-6 md:p-8">
        {error && (
          <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Category *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                className="w-full border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Price (IDR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Initial Stock *
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Image URL
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Description
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full resize-none border border-[#D6D3CD] px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
              className="h-4 w-4 accent-[#B85D46]"
            />
            Feature on storefront homepage
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#111111] px-8 py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46] disabled:opacity-50"
          >
            {submitting ? "CREATING..." : "CREATE PRODUCT"}
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
