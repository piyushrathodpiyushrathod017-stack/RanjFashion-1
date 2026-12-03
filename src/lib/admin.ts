import { getDb } from "@/lib/db";
import { Prisma } from "@prisma/client";

export type AdminProductRow = {
  id: string;
  sku: string;
  slug: string;
  nameEn: string;
  categorySlug: string;
  categoryName: string;
  sellingPrice: number;
  isActive: boolean;
  totalStock: number;
  createdAt: Date;
};

export async function getAdminProducts({
  search,
  category,
  page = 1,
  pageSize = 12,
}: {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}) {
  const where: Prisma.ProductWhereInput = {
    ...(search ? { nameEn: { contains: search, mode: "insensitive" } } : {}),
    ...(category ? { category: { slug: category } } : {}),
  };

  const db = getDb();
  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true, variants: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.product.count({ where }),
  ]);

  return {
    products: items.map((p) => ({
      id: p.id,
      sku: p.sku,
      slug: p.slug,
      nameEn: p.nameEn,
      categorySlug: p.category.slug,
      categoryName: p.category.nameEn,
      sellingPrice: Number(p.sellingPrice),
      isActive: p.isActive,
      totalStock: p.variants.reduce((s, v) => s + v.stockQuantity, 0),
      createdAt: p.createdAt,
    })),
    total,
    page,
    pageSize,
  };
}

export async function getAdminProduct(id: string) {
  const db = getDb();
  return db.product.findUnique({
    where: { id },
    include: { category: true, images: true, variants: true },
  });
}

export async function createProduct(data: {
  sku: string;
  slug: string;
  nameEn: string;
  nameGu: string;
  nameHi: string;
  descriptionEn: string;
  descriptionGu: string;
  descriptionHi: string;
  sellingPrice: number;
  originalPrice: number | null;
  categoryId: string;
  sizes: string[];
  colors: string[];
  isActive: boolean;
  images: { url: string; altText: string; sortOrder: number; isPrimary: boolean }[];
  variants: { size: string; color: string; stockQuantity: number; skuSuffix: string }[];
}) {
  const db = getDb();
  return db.product.create({
    data: {
      sku: data.sku,
      slug: data.slug,
      nameEn: data.nameEn,
      nameGu: data.nameGu,
      nameHi: data.nameHi,
      descriptionEn: data.descriptionEn,
      descriptionGu: data.descriptionGu,
      descriptionHi: data.descriptionHi,
      sellingPrice: data.sellingPrice,
      originalPrice: data.originalPrice,
      categoryId: data.categoryId,
      sizes: data.sizes,
      colors: data.colors,
      isActive: data.isActive,
      images: {
        create: data.images,
      },
      variants: {
        create: data.variants,
      },
    },
    include: { images: true, variants: true },
  });
}

export async function updateProduct(
  id: string,
  data: {
    sku: string;
    slug: string;
    nameEn: string;
    nameGu: string;
    nameHi: string;
    descriptionEn: string;
    descriptionGu: string;
    descriptionHi: string;
    sellingPrice: number;
    originalPrice: number | null;
    categoryId: string;
    sizes: string[];
    colors: string[];
    isActive: boolean;
    images: { url: string; altText: string; sortOrder: number; isPrimary: boolean }[];
    variants: { size: string; color: string; stockQuantity: number; skuSuffix: string }[];
  }
) {
  const db = getDb();
  return db.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productVariant.deleteMany({ where: { productId: id } });

    return tx.product.update({
      where: { id },
      data: {
        sku: data.sku,
        slug: data.slug,
        nameEn: data.nameEn,
        nameGu: data.nameGu,
        nameHi: data.nameHi,
        descriptionEn: data.descriptionEn,
        descriptionGu: data.descriptionGu,
        descriptionHi: data.descriptionHi,
        sellingPrice: data.sellingPrice,
        originalPrice: data.originalPrice,
        categoryId: data.categoryId,
        sizes: data.sizes,
        colors: data.colors,
        isActive: data.isActive,
        images: {
          create: data.images,
        },
        variants: {
          create: data.variants,
        },
      },
      include: { images: true, variants: true },
    });
  });
}

export async function deleteProduct(id: string) {
  const db = getDb();
  return db.product.delete({ where: { id } });
}

export async function getAdminSettings() {
  const db = getDb();
  const rows = await db.setting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function updateSettings(values: Record<string, string>) {
  const db = getDb();
  return db.$transaction(
    Object.entries(values).map(([key, value]) =>
      db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );
}

export async function getAdminStats() {
  const db = getDb();
  const [productCount, lowStockCount, categoryCount, activeCount] =
    await Promise.all([
      db.product.count(),
      db.productVariant.aggregate({
        where: { stockQuantity: { lte: 0 } },
        _count: true,
      }),
      db.category.count(),
      db.product.count({ where: { isActive: true } }),
    ]);

  return {
    productCount,
    lowStockCount: lowStockCount._count,
    categoryCount,
    activeCount,
  };
}

export async function getRecentActivity() {
  const db = getDb();
  return db.product.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: { category: true },
  });
}
