"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/src/components/AdminShell";
import { formatDate } from "@/src/lib/format";

interface InventoryProduct {
  id: string;
  name: string;
  stock: number;
  isActive: boolean;
  category: { name: string };
}

interface StockMovementRow {
  id: string;
  previousStock: number;
  newStock: number;
  delta: number;
  reason: string;
  createdAt: string;
  product: { name: string };
  admin: { name: string; email: string } | null;
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [movements, setMovements] = useState<StockMovementRow[]>([]);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/inventory", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.success) {
        setProducts(json.data.products);
        setMovements(json.data.movements);
        const drafts: Record<string, string> = {};
        for (const p of json.data.products) {
          drafts[p.id] = String(p.stock);
        }
        setStockDrafts(drafts);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleAdjustStock(productId: string) {
    const newStock = Number(stockDrafts[productId]);
    if (!Number.isInteger(newStock) || newStock < 0) return;

    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        newStock,
        reason: "Adjusted in Admin Inventory",
      }),
    });
    const json = await res.json();
    setFeedback(json.message || "Stock updated.");
    await load();
  }

  return (
    <AdminShell title="Inventory & Stock Control" breadcrumb="Inventory">
      {feedback && (
        <div className="mb-4 border border-[#D6D3CD] bg-white px-4 py-3 text-xs font-medium text-[#B85D46]">
          {feedback}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="overflow-x-auto border border-[#D6D3CD] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D6D3CD] bg-[#F4F3F0] text-[10px] font-bold uppercase tracking-wider text-[#77716A]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6D3CD]">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-[#77716A]"
                  >
                    Loading inventory...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F3F0]/40">
                    <td className="px-4 py-3 font-semibold">{p.name}</td>
                    <td className="px-4 py-3 text-[#77716A]">
                      {p.category.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          p.stock === 0
                            ? "text-red-600"
                            : p.stock <= 5
                              ? "text-[#B85D46]"
                              : "text-emerald-700"
                        }`}
                      >
                        {p.stock === 0
                          ? "Out of Stock"
                          : p.stock <= 5
                            ? "Low Stock"
                            : "Healthy"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={stockDrafts[p.id] ?? String(p.stock)}
                        onChange={(e) =>
                          setStockDrafts((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        className="w-20 border border-[#D6D3CD] px-2.5 py-1 text-xs outline-none focus:border-[#B85D46]"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(p.id)}
                        className="border border-[#111111] px-3 py-1 text-[10px] font-bold tracking-wider hover:bg-[#111111] hover:text-white"
                      >
                        SAVE
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <aside className="h-fit border border-[#D6D3CD] bg-white p-6">
          <h2 className="text-sm font-bold">Recent Stock Movements</h2>
          {movements.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#77716A]">
              No stock movements logged yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {movements.map((m) => (
                <div
                  key={m.id}
                  className="border-b border-[#D6D3CD] pb-3 text-xs last:border-b-0"
                >
                  <div className="flex justify-between font-semibold">
                    <span className="line-clamp-1 pr-2">{m.product.name}</span>
                    <span
                      className={
                        m.delta >= 0 ? "text-emerald-700" : "text-red-600"
                      }
                    >
                      {m.delta >= 0 ? `+${m.delta}` : m.delta}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#77716A]">
                    {m.previousStock} → {m.newStock} • {m.reason}
                  </p>
                  <p className="text-[10px] text-[#77716A]">
                    {formatDate(m.createdAt)}
                    {m.admin ? ` by ${m.admin.name}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </AdminShell>
  );
}
