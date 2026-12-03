export const runtime = "nodejs";

import { getSession } from "@/lib/session";
import { getDb } from "@/lib/db";
import { productInputSchema, validationError } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = productInputSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const data = parsed.data;

  try {
    const db = getDb();
    const product = await db.product.create({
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
        originalPrice: data.originalPrice ?? null,
        categoryId: data.categoryId,
        sizes: data.sizes,
        colors: data.colors,
        isActive: data.isActive,
        images: {
          create: data.images.map((img, index) => ({
            url: img.url,
            altText: img.altText || `${data.nameEn} image ${index + 1}`,
            sortOrder: index + 1,
            isPrimary: index === 0,
          })),
        },
        variants: {
          create: data.variants.map((variant) => ({
            size: variant.size,
            color: variant.color,
            stockQuantity: variant.stockQuantity,
            skuSuffix: variant.skuSuffix ?? `${data.sku}-${variant.size}-${variant.color}`,
          })),
        },
      },
    });

    return new Response(JSON.stringify({ ok: true, product }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to create product",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
}
