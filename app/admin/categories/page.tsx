"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { AdminShell } from "@/src/components/AdminShell";

interface AdminCategory {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  _count: { products: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.success) setCategories(json.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");

    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setError(json.message || "Operation failed.");
      return;
    }

    setFeedback(json.message || "Saved.");
    setName("");
    setDescription("");
    setEditingId(null);
    await load();
  }

  async function handleDelete(cat: AdminCategory) {
    setError("");
    setFeedback("");
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setError(json.message || "Cannot delete category.");
      return;
    }
    setFeedback(json.message || "Category deleted.");
    await load();
  }

  return (
    <AdminShell title="Category Management" breadcrumb="Categories">
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <div className="h-fit border border-[#D6D3CD] bg-white p-6">
          <h2 className="text-sm font-bold">
            {editingId ? "Edit Category" : "Add Category"}
          </h2>

          {error && (
            <div className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
          {feedback && (
            <div className="mt-4 border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Outerwear"
                className="w-full border border-[#D6D3CD] px-3.5 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full resize-none border border-[#D6D3CD] px-3.5 py-2.5 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#111111] py-2.5 text-[11px] font-bold tracking-widest text-[#F4F3F0] hover:bg-[#B85D46]"
              >
                <Plus size={14} />
                {editingId ? "UPDATE" : "ADD CATEGORY"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                    setDescription("");
                  }}
                  className="border border-[#D6D3CD] px-4 py-2.5 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="overflow-x-auto border border-[#D6D3CD] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D6D3CD] bg-[#F4F3F0] text-[10px] font-bold uppercase tracking-wider text-[#77716A]">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6D3CD]">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-[#77716A]"
                  >
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-[#77716A]"
                  >
                    No categories yet.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F4F3F0]/40">
                    <td className="px-4 py-3 font-semibold">{cat.name}</td>
                    <td className="px-4 py-3 text-[#77716A]">
                      {cat.description || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {cat._count.products}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cat.id);
                            setName(cat.name);
                            setDescription(cat.description || "");
                          }}
                          className="inline-flex items-center gap-1 border border-[#D6D3CD] px-2.5 py-1 text-[10px] font-semibold hover:border-[#111111]"
                        >
                          <Pencil size={11} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          className="inline-flex items-center gap-1 border border-[#D6D3CD] px-2.5 py-1 text-[10px] font-semibold text-[#77716A] hover:border-red-600 hover:text-red-600"
                        >
                          <Trash2 size={11} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
