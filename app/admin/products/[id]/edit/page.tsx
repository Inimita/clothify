"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/src/components/AdminShell";

interface CategoryOption {
  id: string;
  name: string;
}

function AdminEditProductContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "0",
    stock: "0",
    imageUrl: "",
    categoryId: "",
    isActive: true,
    isFeatured: false,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/admin/categories"),
          fetch(`/api/admin/products/${id}`),
        ]);
        if (catRes.ok) {
          const catJson = await catRes.json();
          if (catJson.success) setCategories(catJson.data);
        }
        if (prodRes.ok) {
          const prodJson = await prodRes.json();
          if (prodJson.success) {
            const p = prodJson.data;
            setForm({
              name: p.name,
              description: p.description || "",
              price: String(Number(p.price)),
              stock: String(p.stock),
              imageUrl: p.imageUrl || "",
              categoryId: p.categoryId,
              isActive: p.isActive,
              isFeatured: p.isFeatured,
            });
          }
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update product.");
      }
      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminShell title="Edit Product" breadcrumb="Products / Edit">
      <Link
        href="/admin/products"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#77716A] hover:text-[#B85D46]"
      >
        <ArrowLeft size={14} />
        Back to Products
      </Link>

      <div className="max-w-2xl border border-[#D6D3CD] bg-white p-6 md:p-8">
        {loading ? (
          <p className="text-xs text-[#77716A]">Loading product...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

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
                  Stock *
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
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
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

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B85D46]"
                />
                Active (visible in storefront)
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B85D46]"
                />
                Featured on homepage
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#111111] px-8 py-3 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46] disabled:opacity-50"
            >
              {submitting ? "SAVING..." : "SAVE CHANGES"}
            </button>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminEditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
          Loading product...
        </div>
      }
    >
      <AdminEditProductContent />
    </Suspense>
  );
}
