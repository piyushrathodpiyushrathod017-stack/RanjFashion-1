export const runtime = "nodejs";

import { getSession } from "@/lib/session";
import { db } from "@/lib/db";

type ImageInput = { url: string; altText?: string };
type VariantInput = {
  size: string;
  color: string;
  stockQuantity: number;
  skuSuffix: string;
};
type ProductBody = {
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
  images: ImageInput[];
  variants: VariantInput[];
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await req.json()) as ProductBody;
  const {
    sku,
    slug,
    nameEn,
    nameGu,
    nameHi,
    descriptionEn,
    descriptionGu,
    descriptionHi,
    sellingPrice,
    originalPrice,
    categoryId,
    sizes,
    colors,
    isActive,
    images,
    variants,
  } = body;

  const product = await db.product.create({
    data: {
      sku,
      slug,
      nameEn,
      nameGu,
      nameHi,
      descriptionEn,
      descriptionGu,
      descriptionHi,
      sellingPrice: Number(sellingPrice),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      categoryId,
      sizes,
      colors,
      isActive: Boolean(isActive),
      images: {
        create: images.map((img, i) => ({
          url: img.url,
          altText: img.altText ?? `Product image ${i + 1}`,
          sortOrder: i + 1,
          isPrimary: i === 0,
        })),
      },
      variants: {
        create: variants,
      },
    },
  });

  return new Response(JSON.stringify({ ok: true, product }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}
