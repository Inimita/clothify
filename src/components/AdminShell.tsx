"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  Boxes,
  Store,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/src/components/StoreProvider";

const NAV_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
];

export function AdminShell({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, logout } = useStore();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/admin")}`);
      return;
    }
    if (user.role !== "ADMIN") {
      router.replace("/");
    }
  }, [authLoading, user, pathname, router]);

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  if (authLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F3F0] text-sm text-[#77716A]">
        Verifying admin access...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F3F0] text-[#111111]">
      {/* Sidebar */}
      <aside
        className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-[#D6D3CD] bg-[#111111] text-[#F4F3F0] transition-all duration-200 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#2A2825] px-4">
          {!collapsed && (
            <Link
              href="/admin"
              className="text-lg font-black tracking-[-0.06em]"
            >
              CLOTHIFY<span className="text-[#B85D46]">.</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="p-1.5 text-[#AAA59E] transition hover:text-white"
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`flex items-center gap-3 px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#B85D46] text-white"
                    : "text-[#C5C0B8] hover:bg-[#1F1D1A] hover:text-white"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-[#2A2825] p-3">
          <Link
            href="/"
            title="View Storefront"
            className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-[#C5C0B8] transition hover:bg-[#1F1D1A] hover:text-white"
          >
            <Store size={16} className="shrink-0" />
            {!collapsed && <span>Storefront</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="flex w-full items-center gap-3 px-3 py-2.5 text-xs font-medium text-[#C5C0B8] transition hover:bg-[#1F1D1A] hover:text-[#B85D46]"
          >
            <LogOut size={16} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#D6D3CD] bg-[#F4F3F0]/95 px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/admin"
              className="font-semibold text-[#77716A] hover:text-[#111111]"
            >
              Admin
            </Link>
            <ChevronRight size={14} className="text-[#77716A]" />
            <span className="font-bold text-[#111111]">
              {breadcrumb || title}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="text-right">
              <p className="font-semibold">{user.name}</p>
              <p className="text-[10px] text-[#77716A]">{user.email}</p>
            </div>
            <span className="border border-[#B85D46] bg-[#B85D46]/10 px-2 py-0.5 text-[9px] font-bold tracking-widest text-[#B85D46]">
              ADMIN
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          <h1 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">
            {title}
            <span className="text-[#B85D46]">.</span>
          </h1>
          {children}
        </main>
      </div>
    </div>
  );
}
