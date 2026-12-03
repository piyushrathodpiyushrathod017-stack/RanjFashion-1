import { getDb } from "@/lib/db";
import { Prisma } from "@prisma/client";
import type {
  CategoryDTO,
  FilterPreset,
  ProductDTO,
  SettingsMap,
} from "@/types";
import { PRODUCTS_PER_PAGE, STORE_DEFAULT } from "@/types";

type ProductFull = Prisma.ProductGetPayload<{
  include: { category: true; variants: true; images: true };
}>;

type CategoryFull = Prisma.CategoryGetPayload<{
  include: { _count: { select: { products: true } } };
}>;

function toCategory(c: CategoryFull, count = 0): CategoryDTO {
  return {
    id: c.id,
    slug: c.slug,
    name: { en: c.nameEn, gu: c.nameGu, hi: c.nameHi },
    tagline: c.taglineEn
      ? {
          en: c.taglineEn,
          gu: c.taglineGu ?? undefined,
          hi: c.taglineHi ?? undefined,
        }
      : undefined,
    imageUrl: c.imageUrl ?? null,
    productCount: count,
  };
}

export async function getCategories(): Promise<CategoryDTO[]> {
  const db = getDb();
  const cats = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return cats.map((c) => toCategory(c, c._count.products));
}

function toProduct(p: ProductFull): ProductDTO {
  const variants = p.variants.map((v) => ({
    id: v.id,
    size: v.size,
    color: v.color,
    stockQuantity: v.stockQuantity,
    skuSuffix: v.skuSuffix,
  }));
  const images = [...p.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((i) => ({
      id: i.id,
      url: i.url,
      altText: i.altText,
      sortOrder: i.sortOrder,
      isPrimary: i.isPrimary,
    }));
  const totalStock = variants.reduce((s, v) => s + v.stockQuantity, 0);
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: { en: p.nameEn, gu: p.nameGu, hi: p.nameHi },
    description: { en: p.descriptionEn, gu: p.descriptionGu, hi: p.descriptionHi },
    sellingPrice: Number(p.sellingPrice),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    category: {
      id: p.category.id,
      slug: p.category.slug,
      name: {
        en: p.category.nameEn,
        gu: p.category.nameGu,
        hi: p.category.nameHi,
      },
    },
    images,
    variants,
    sizes: p.sizes,
    colors: p.colors,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    inStock: totalStock > 0,
    totalStock,
    createdAt: p.createdAt.toISOString(),
  };
}

export async function getProducts(filter: FilterPreset = {}): Promise<{
  products: ProductDTO[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const {
    search,
    category,
    size,
    color,
    availability,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    pageSize = PRODUCTS_PER_PAGE,
  } = filter;

  const searchWhere: Prisma.ProductWhereInput | undefined = search
    ? {
        OR: [
          { nameEn: { contains: search, mode: "insensitive" } },
          { nameGu: { contains: search, mode: "insensitive" } },
          { nameHi: { contains: search, mode: "insensitive" } },
          { sku: { contains: search, mode: "insensitive" } },
        ],
      }
    : undefined;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(category ? { category: { slug: category } } : {}),
    ...(size ? { sizes: { has: size } } : {}),
    ...(color ? { colors: { has: color } } : {}),
    ...(availability === "in-stock"
      ? { variants: { some: { stockQuantity: { gt: 0 } } } }
      : {}),
    ...(availability === "out-of-stock"
      ? { variants: { none: { stockQuantity: { gt: 0 } } } }
      : {}),
    ...(minPrice != null || maxPrice != null
      ? {
          sellingPrice: {
            ...(minPrice != null ? { gte: minPrice } : {}),
            ...(maxPrice != null ? { lte: maxPrice } : {}),
          },
        }
      : {}),
    ...(searchWhere ?? {}),
  };

  const db = getDb();
  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true, variants: true, images: true },
      orderBy:
        sort === "price-asc"
          ? { sellingPrice: "asc" }
          : sort === "price-desc"
            ? { sellingPrice: "desc" }
            : { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.product.count({ where }),
  ]);

  return { products: items.map(toProduct), total, page, pageSize };
}

export async function getFacets(): Promise<{ sizes: string[]; colors: string[] }> {
  const db = getDb();
  const items = await db.product.findMany({
    where: { isActive: true },
    select: { sizes: true, colors: true },
  });
  return {
    sizes: [...new Set(items.flatMap((i) => i.sizes))].sort(),
    colors: [...new Set(items.flatMap((i) => i.colors))].sort(),
  };
}

export async function getProduct(slug: string): Promise<ProductDTO | null> {
  const db = getDb();
  const p = await db.product.findUnique({
    where: { slug },
    include: { category: true, variants: true, images: true },
  });
  if (!p || !p.isActive) return null;
  return toProduct(p);
}

export async function getCategoryProducts(slug: string, filter: FilterPreset = {}) {
  return getProducts({ ...filter, category: slug });
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  const db = getDb();
  const items = await db.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: { category: true, variants: true, images: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return items.map(toProduct);
}

export async function getNewArrivals(limit = 8): Promise<ProductDTO[]> {
  const db = getDb();
  const items = await db.product.findMany({
    where: { isActive: true },
    include: { category: true, variants: true, images: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return items.map(toProduct);
}

export async function getPublicSettings(): Promise<Partial<SettingsMap>> {
  const db = getDb();
  const rows = await db.setting.findMany();
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    store_name: map.store_name ?? STORE_DEFAULT.name,
    store_tagline: map.store_tagline ?? STORE_DEFAULT.tagline,
    whatsapp_number: map.whatsapp_number ?? STORE_DEFAULT.whatsappNumber,
    store_email: map.store_email ?? STORE_DEFAULT.email,
    store_address: map.store_address ?? STORE_DEFAULT.address,
    store_hours: map.store_hours ?? STORE_DEFAULT.hours,
    store_description: map.store_description ?? STORE_DEFAULT.description,
    default_language: (map.default_language ?? "en") as import("@/types").Locale,
    instagram_url: map.instagram_url ?? "",
    facebook_url: map.facebook_url ?? "",
  };
}
