import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { slugify, FALLBACK_PRODUCT_IMAGE } from "../src/lib/format";

const prisma = new PrismaClient();

const API_URL =
  "https://api.escuelajs.co/api/v1/products?offset=0&limit=100";

// Conversion rate applied ONLY once during import for USD-denominated Platzi API items
const USD_TO_IDR_RATE = 16000;

interface PlatziProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  images: string[];
  category: {
    id: number;
    name: string;
  };
}

function normalizeImageUrl(rawImages: string[] | undefined): string {
  if (!Array.isArray(rawImages) || rawImages.length === 0) {
    return FALLBACK_PRODUCT_IMAGE;
  }
  for (const entry of rawImages) {
    if (typeof entry !== "string") continue;
    const cleaned = entry.replace(/^[\["]+|[\]"]+$/g, "").trim();
    if (
      cleaned.startsWith("https://") &&
      !cleaned.includes("placeimg.com")
    ) {
      return cleaned;
    }
  }
  return FALLBACK_PRODUCT_IMAGE;
}

function normalizeFashionCategory(rawName: string): string | null {
  const lower = rawName.toLowerCase();
  if (lower.includes("clothes") || lower.includes("apparel")) {
    return "Apparel";
  }
  if (lower.includes("shoe")) {
    return "Shoes";
  }
  if (lower.includes("bag")) {
    return "Bags";
  }
  if (lower.includes("accessor")) {
    return "Accessories";
  }
  return null;
}

const CURATED_FASHION_ITEMS = [
  {
    externalId: "clothify-curated-1",
    name: "Linen Relaxed Tailored Blazer",
    category: "Outerwear",
    priceIdr: 749000,
    stock: 14,
    isFeatured: true,
    description:
      "Lightweight breathable linen-blend blazer with clean lapel lines and relaxed everyday drape.",
    imageUrl:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-2",
    name: "Studio Pleated Midi Dress",
    category: "Dresses",
    priceIdr: 589000,
    stock: 12,
    isFeatured: true,
    description:
      "Fluid midi silhouette in warm stone cotton poplin, tailored for effortless day-to-evening wear.",
    imageUrl:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-3",
    name: "Structured Leather Tote Bag",
    category: "Bags",
    priceIdr: 649000,
    stock: 9,
    isFeatured: true,
    description:
      "Minimalist everyday carryall crafted with reinforced handles and spacious interior compartments.",
    imageUrl:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-4",
    name: "Minimalist Court Leather Sneakers",
    category: "Shoes",
    priceIdr: 699000,
    stock: 16,
    isFeatured: true,
    description:
      "Clean low-profile court sneakers with cushioned footbed and tonal stitching.",
    imageUrl:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-5",
    name: "Oversized Oxford Poplin Shirt",
    category: "Shirts & Blouses",
    priceIdr: 379000,
    stock: 20,
    isFeatured: false,
    description:
      "Crisp organic cotton oxford shirt with dropped shoulders and mother-of-pearl buttons.",
    imageUrl:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-6",
    name: "Wide-Leg Wool Blend Trousers",
    category: "Pants",
    priceIdr: 499000,
    stock: 11,
    isFeatured: false,
    description:
      "High-waisted tailored trousers with front pleats and a relaxed wide-leg cut.",
    imageUrl:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
  },
  {
    externalId: "clothify-curated-7",
    name: "Tortoiseshell Acetate Sunglasses",
    category: "Accessories",
    priceIdr: 289000,
    stock: 18,
    isFeatured: false,
    description:
      "UV400 protective lenses framed in warm hand-finished tortoiseshell acetate.",
    imageUrl:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
  },
];

async function upsertCategory(name: string) {
  const slug = slugify(name);
  return prisma.category.upsert({
    where: { name },
    update: { slug },
    create: {
      name,
      slug,
      description: `Curated ${name} collection`,
    },
  });
}

async function main() {
  console.log("Starting idempotent Clothify catalog import...");

  // 1. Seed curated editorial fashion items
  for (const item of CURATED_FASHION_ITEMS) {
    const category = await upsertCategory(item.category);
    await prisma.product.upsert({
      where: { externalId: item.externalId },
      update: {
        name: item.name,
        description: item.description,
        price: String(item.priceIdr),
        imageUrl: item.imageUrl,
        categoryId: category.id,
        isFeatured: item.isFeatured,
        isActive: true,
      },
      create: {
        externalId: item.externalId,
        name: item.name,
        description: item.description,
        price: String(item.priceIdr),
        stock: item.stock,
        imageUrl: item.imageUrl,
        categoryId: category.id,
        isFeatured: item.isFeatured,
        isActive: true,
      },
    });
  }
  console.log(`Processed ${CURATED_FASHION_ITEMS.length} curated items.`);

  // 2. Fetch and normalize fashion products from Platzi Fake Store API
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    const products: PlatziProduct[] = await response.json();

    let importedCount = 0;
    for (const product of products) {
      const normalizedCategoryName = normalizeFashionCategory(
        product.category?.name || ""
      );
      if (!normalizedCategoryName) continue;

      const category = await upsertCategory(normalizedCategoryName);
      const externalId = `platzi-${product.id}`;
      const imageUrl = normalizeImageUrl(product.images);

      // Platzi prices are USD; convert once to IDR. Never re-multiply if already imported.
      const priceIdr =
        product.price < 1000
          ? Math.round(product.price * USD_TO_IDR_RATE)
          : Math.round(product.price);

      const existing = await prisma.product.findFirst({
        where: {
          OR: [{ externalId }, { name: product.title, categoryId: category.id }],
        },
      });

      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            externalId,
            imageUrl,
          },
        });
      } else {
        await prisma.product.create({
          data: {
            externalId,
            name: product.title,
            description: product.description,
            price: String(priceIdr),
            stock: 10 + (product.id % 15), // Simulated demo stock
            imageUrl,
            categoryId: category.id,
            isActive: true,
          },
        });
      }
      importedCount++;
    }
    console.log(`Processed ${importedCount} Platzi fashion items.`);
  } catch (apiError) {
    console.warn("Platzi API fetch skipped or failed:", apiError);
  }

  console.log("Catalog import completed.");
}

main()
  .catch((error) => {
    console.error("Import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
