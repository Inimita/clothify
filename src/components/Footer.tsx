import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#D6D3CD] bg-[#111111] px-6 py-16 text-[#F4F3F0] md:px-10">
      <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link href="/" className="text-2xl font-black tracking-[-0.07em]">
            CLOTHIFY<span className="text-[#B85D46]">.</span>
          </Link>
          <p className="mt-4 max-w-xs text-xs leading-6 text-[#AAA59E]">
            Minimalist editorial fashion curated for everyday confidence.
            Crafted silhouettes, honest materials, and timeless palettes.
          </p>
        </div>

        <div>
          <h3 className="text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0]">
            SHOP
          </h3>
          <div className="mt-4 flex flex-col gap-3 text-xs text-[#AAA59E]">
            <Link href="/products" className="transition hover:text-white">
              All Collection
            </Link>
            <Link
              href="/products?sort=newest"
              className="transition hover:text-white"
            >
              New Arrivals
            </Link>
            <Link href="/#categories" className="transition hover:text-white">
              Categories
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0]">
            ACCOUNT
          </h3>
          <div className="mt-4 flex flex-col gap-3 text-xs text-[#AAA59E]">
            <Link href="/account" className="transition hover:text-white">
              My Profile
            </Link>
            <Link
              href="/account/orders"
              className="transition hover:text-white"
            >
              Order History
            </Link>
            <Link href="/cart" className="transition hover:text-white">
              Shopping Bag
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-bold tracking-[0.2em] text-[#F4F3F0]">
            CLIENT CARE
          </h3>
          <p className="mt-4 text-xs leading-6 text-[#AAA59E]">
            Secure Midtrans Sandbox Checkout
            <br />
            Jakarta, Indonesia
            <br />
            support@clothify.store
          </p>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1440px] flex-col items-start justify-between gap-4 border-t border-[#2D2B28] pt-6 text-[10px] tracking-widest text-[#AAA59E] sm:flex-row sm:items-center">
        <p>© 2026 CLOTHIFY. ALL RIGHTS RESERVED.</p>
        <p>EDITORIAL FASHION STORE</p>
      </div>
    </footer>
  );
}
