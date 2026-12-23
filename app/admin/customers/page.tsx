"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/src/components/AdminShell";
import { formatDate, formatPrice } from "@/src/lib/format";

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  address: string | null;
  postalCode: string | null;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  orders: Array<{
    id: string;
    totalPrice: string | number;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/admin/customers?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setCustomers(json.data);
      }
      setLoading(false);
    }
    void load();
  }, [search]);

  return (
    <AdminShell title="Customer Directory" breadcrumb="Customers">
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or city..."
          className="w-72 border border-[#D6D3CD] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#B85D46]"
        />
      </div>

      <div className="overflow-x-auto border border-[#D6D3CD] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D6D3CD] bg-[#F4F3F0] text-[10px] font-bold uppercase tracking-wider text-[#77716A]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Contact & City</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total Spent</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Latest Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6D3CD]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#77716A]">
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#77716A]">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#F4F3F0]/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-[11px] text-[#77716A]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[#55504A]">
                    <p>{c.phone || "No phone"}</p>
                    <p className="text-[11px] text-[#77716A]">
                      {c.city ? `${c.city} ${c.postalCode || ""}` : "Profile incomplete"}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{c.orderCount}</td>
                  <td className="px-4 py-3 font-bold text-[#B85D46]">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-[#77716A]">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {c.orders[0] ? (
                      <Link
                        href={`/admin/orders/${c.orders[0].id}`}
                        className="font-mono text-[11px] underline hover:text-[#B85D46]"
                      >
                        {c.orders[0].id.slice(0, 10)}…
                      </Link>
                    ) : (
                      <span className="text-[#77716A]">—</span>
                    )}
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
