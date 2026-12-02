export const runtime = "nodejs";

import { getSession } from "@/lib/session";
import { db } from "@/lib/db";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { id } = await params;
  await db.product.delete({ where: { id } });

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { id } = await params;
  const body = await req.json();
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

  await db.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productVariant.deleteMany({ where: { productId: id } });

    await tx.product.update({
      where: { id },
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
          create: images.map((img: { url: string; altText: string }, i: number) => ({
            url: img.url,
            altText: img.altText || `Product image ${i + 1}`,
            sortOrder: i + 1,
            isPrimary: i === 0,
          })),
        },
        variants: {
          create: variants,
        },
      },
    });
  });

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
