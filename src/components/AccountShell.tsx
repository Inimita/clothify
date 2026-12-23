"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, MapPin, LogOut, LayoutDashboard } from "lucide-react";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import { useStore } from "@/src/components/StoreProvider";

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, logout } = useStore();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/account")}`);
    }
  }, [authLoading, user, pathname, router]);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14">
          <p className="text-sm text-[#77716A]">Loading account...</p>
        </main>
        <Footer />
      </div>
    );
  }

  const navItems = [
    { href: "/account", label: "Overview", icon: User },
    { href: "/account/profile", label: "Profile & Address", icon: MapPin },
    { href: "/account/orders", label: "Order History", icon: Package },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F3F0] text-[#111111]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 md:px-10">
        <div className="mb-8 border-b border-[#D6D3CD] pb-6">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[#B85D46]">
            CUSTOMER ACCOUNT
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Hello, {user.name.split(" ")[0]}
            <span className="text-[#B85D46]">.</span>
          </h1>
          <p className="mt-1 text-xs text-[#77716A]">{user.email}</p>
        </div>

        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <aside className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/account"
                  ? pathname === "/account"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 border px-4 py-3 text-xs font-semibold transition ${
                    active
                      ? "border-[#111111] bg-[#111111] text-[#F4F3F0]"
                      : "border-[#D6D3CD] bg-white text-[#111111] hover:border-[#111111]"
                  }`}
                >
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}

            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center gap-3 border border-[#B85D46] bg-[#B85D46]/10 px-4 py-3 text-xs font-semibold text-[#B85D46] transition hover:bg-[#B85D46] hover:text-white"
              >
                <LayoutDashboard size={15} />
                Admin Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 border border-[#D6D3CD] bg-white px-4 py-3 text-xs font-semibold text-[#77716A] transition hover:border-[#B85D46] hover:text-[#B85D46]"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </aside>

          <section>{children}</section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
