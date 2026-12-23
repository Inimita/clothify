"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AccountShell } from "@/src/components/AccountShell";
import { useStore } from "@/src/components/StoreProvider";

function ProfileFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshAuth, showToast } = useStore();

  const redirectTo = searchParams.get("redirect");
  const reason = searchParams.get("reason");

  const [draft, setDraft] = useState<{
    name: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  } | null>(null);

  const form = draft ?? {
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    postalCode: user?.postalCode || "",
  };

  function setForm(next: {
    name: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  }) {
    setDraft(next);
  }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update profile.");
      }

      await refreshAuth();
      showToast("Profile saved");
      setSuccessMsg("Your profile has been updated.");

      if (redirectTo && redirectTo.startsWith("/")) {
        router.push(redirectTo);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AccountShell>
      <div className="border border-[#D6D3CD] bg-white p-6 md:p-8">
        <h2 className="text-lg font-bold">Profile & Shipping Address</h2>
        <p className="mt-1 text-xs text-[#77716A]">
          This information is used as your default delivery address at checkout.
        </p>

        {reason === "incomplete" && (
          <div className="mt-4 border border-[#B85D46] bg-[#B85D46]/10 px-4 py-3 text-xs font-medium text-[#B85D46]">
            Please complete all required profile fields before proceeding to
            checkout.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Account Email
            </label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full cursor-not-allowed border border-[#D6D3CD] bg-[#F4F3F0] px-4 py-3 text-xs text-[#77716A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Full Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              minLength={8}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0812-3456-7890"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Full Address *
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street name, house number, district..."
              className="w-full resize-none border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                City / Regency *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Jakarta Selatan"
                className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Postal Code *
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={form.postalCode}
                onChange={(e) =>
                  setForm({ ...form, postalCode: e.target.value })
                }
                placeholder="12190"
                className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 bg-[#111111] px-8 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46] disabled:opacity-50"
          >
            {saving
              ? "SAVING..."
              : redirectTo
                ? "SAVE & CONTINUE"
                : "SAVE PROFILE"}
          </button>
        </form>
      </div>
    </AccountShell>
  );
}

export default function AccountProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
          Loading profile...
        </div>
      }
    >
      <ProfileFormContent />
    </Suspense>
  );
}
