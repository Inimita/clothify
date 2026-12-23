"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react";
import { useStore } from "@/src/components/StoreProvider";

export function Navbar() {
  const router = useRouter();
  const { user, cartCount } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/products?search=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6D3CD] bg-[#F4F3F0]/95 backdrop-blur-md">
      <div className="bg-[#111111] px-4 py-2 text-center text-[10px] font-medium tracking-[0.22em] text-[#F4F3F0]">
        EDITORIAL ESSENTIALS — FREE DELIVERY ON ORDERS OVER RP 500.000
      </div>

      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="p-1 text-[#111111] transition hover:text-[#B85D46] md:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link
            href="/"
            className="text-xl font-black tracking-[-0.07em] md:text-2xl"
          >
            CLOTHIFY<span className="text-[#B85D46]">.</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 text-[11px] font-semibold tracking-[0.18em] md:flex">
          <Link href="/" className="transition hover:text-[#B85D46]">
            HOME
          </Link>
          <Link href="/products" className="transition hover:text-[#B85D46]">
            SHOP ALL
          </Link>
          <Link
            href="/products?sort=newest"
            className="transition hover:text-[#B85D46]"
          >
            NEW ARRIVALS
          </Link>
          <Link href="/#categories" className="transition hover:text-[#B85D46]">
            CATEGORIES
          </Link>
        </nav>

        <div className="flex items-center gap-4 md:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="p-1 transition hover:text-[#B85D46]"
          >
            <Search size={19} strokeWidth={1.7} />
          </button>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 border border-[#111111] px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] transition hover:bg-[#111111] hover:text-[#F4F3F0] sm:inline-flex"
            >
              <LayoutDashboard size={13} />
              ADMIN
            </Link>
          )}

          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? "My Account" : "Sign In"}
            className="flex items-center gap-1.5 p-1 transition hover:text-[#B85D46]"
          >
            <UserRound size={20} strokeWidth={1.7} />
            <span className="hidden text-[11px] font-semibold tracking-wide lg:inline">
              {user ? user.name.split(" ")[0] : "Sign In"}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping bag"
            className="relative p-1 transition hover:text-[#B85D46]"
          >
            <ShoppingBag size={20} strokeWidth={1.7} />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center bg-[#B85D46] px-1 text-[9px] font-bold text-[#F4F3F0]">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#D6D3CD] bg-[#F4F3F0] px-5 py-3 md:px-10">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shirts, dresses, sneakers, bags..."
              autoFocus
              className="flex-1 border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs outline-none focus:border-[#B85D46]"
            />
            <button
              type="submit"
              className="bg-[#111111] px-5 py-2.5 text-[11px] font-semibold tracking-widest text-[#F4F3F0] transition hover:bg-[#B85D46]"
            >
              SEARCH
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav className="border-t border-[#D6D3CD] bg-[#F4F3F0] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4 text-xs font-semibold tracking-[0.18em]">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#B85D46]"
            >
              HOME
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#B85D46]"
            >
              SHOP ALL
            </Link>
            <Link
              href="/products?sort=newest"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#B85D46]"
            >
              NEW ARRIVALS
            </Link>
            <Link
              href="/#categories"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#B85D46]"
            >
              CATEGORIES
            </Link>
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#B85D46]"
            >
              {user ? "MY ACCOUNT" : "SIGN IN / REGISTER"}
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-[#B85D46]"
              >
                ADMIN DASHBOARD
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
