"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/src/lib/format";
import { useStore } from "@/src/components/StoreProvider";

export interface ProductCardData {
  id: string;
  name: string;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  category: {
    id?: string;
    name: string;
    slug?: string | null;
  };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart } = useStore();
  const [imgSrc, setImgSrc] = useState(
    product.imageUrl || FALLBACK_PRODUCT_IMAGE
  );
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0 || adding) return;

    setAdding(true);
    await addToCart({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      imageUrl: imgSrc,
      quantity: 1,
      stock: product.stock,
      categoryName: product.category.name,
    });
    setAdding(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden border border-[#D6D3CD]/60 bg-[#E9E6E0]">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={imgSrc}
            alt={product.name}
            loading="lazy"
            onError={() => {
              if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
                setImgSrc(FALLBACK_PRODUCT_IMAGE);
              }
            }}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 border border-[#D6D3CD] bg-[#F4F3F0]/95 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] text-[#111111]">
          {product.category.name.toUpperCase()}
        </span>

        {product.stock <= 0 && (
          <span className="pointer-events-none absolute right-3 top-3 bg-[#111111]/85 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-[#F4F3F0]">
            SOLD OUT
          </span>
        )}

        {product.stock > 0 && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={adding}
            aria-label={`Quick add ${product.name} to bag`}
            className="absolute bottom-3 right-3 flex h-9 items-center gap-1.5 border border-[#111111] bg-[#F4F3F0]/95 px-3 text-[10px] font-bold tracking-[0.14em] text-[#111111] opacity-100 transition hover:bg-[#111111] hover:text-[#F4F3F0] md:opacity-0 md:group-hover:opacity-100"
          >
            {justAdded ? (
              <>
                <Check size={13} />
                ADDED
              </>
            ) : (
              <>
                <Plus size={13} />
                QUICK ADD
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <Link href={`/products/${product.id}`}>
          <h3 className="line-clamp-2 text-xs font-semibold leading-5 text-[#111111] transition group-hover:text-[#B85D46] md:text-sm">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="text-sm font-semibold text-[#B85D46]">
            {formatPrice(Number(product.price))}
          </p>
          <p className="text-[10px] text-[#77716A]">
            {product.stock > 0
              ? product.stock <= 5
                ? `Only ${product.stock} left`
                : "In stock"
              : "Out of stock"}
          </p>
        </div>
      </div>
    </article>
  );
}
