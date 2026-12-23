"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { useStore } from "@/src/components/StoreProvider";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth } = useStore();

  const rawRedirect = searchParams.get("redirect") || "/account/profile";
  const safeRedirect = rawRedirect.startsWith("/")
    ? rawRedirect
    : "/account/profile";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to create account.");
      }

      await refreshAuth();

      if (safeRedirect === "/checkout") {
        router.push("/account/profile?redirect=/checkout&reason=incomplete");
        return;
      }

      router.push(
        `/account/profile?redirect=${encodeURIComponent(safeRedirect)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-16">
      <div className="border border-[#D6D3CD] bg-white p-8 md:p-10">
        <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
          JOIN CLOTHIFY
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Create Account<span className="text-[#B85D46]">.</span>
        </h1>
        <p className="mt-2 text-xs text-[#77716A]">
          Register to save your bag, complete shipping details, and track orders.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-xs font-semibold"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-semibold"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-semibold"
            >
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-xs font-semibold"
            >
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full border border-[#D6D3CD] px-4 py-3 text-xs outline-none focus:border-[#B85D46]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full bg-[#111111] py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0] transition hover:bg-[#B85D46] disabled:opacity-50"
          >
            {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#77716A]">
          Already have an account?{" "}
          <Link
            href={`/login?redirect=${encodeURIComponent(safeRedirect)}`}
            className="font-semibold text-[#111111] underline underline-offset-4 hover:text-[#B85D46]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex flex-1 items-center justify-center p-10 text-sm text-[#77716A]">
            Loading...
          </main>
        }
      >
        <RegisterFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}
