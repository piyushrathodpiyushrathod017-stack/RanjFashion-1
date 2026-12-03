export const runtime = "nodejs";

import { getSession } from "@/lib/session";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = getDb();
  const products = await db.product.findMany({
    include: { category: true, variants: true, images: true },
    orderBy: { createdAt: "desc" },
  });

  const rows = products.map((p) => ({
    SKU: p.sku,
    Name_EN: p.nameEn,
    Name_GU: p.nameGu,
    Name_HI: p.nameHi,
    Category: p.category.slug,
    Selling_Price: Number(p.sellingPrice),
    Original_Price: p.originalPrice ? Number(p.originalPrice) : "",
    Description_EN: p.descriptionEn,
    Description_GU: p.descriptionGu,
    Description_HI: p.descriptionHi,
    Sizes: p.sizes.join("|"),
    Colors: p.colors.join("|"),
    Image_URL: p.images.find((i) => i.isPrimary)?.url ?? p.images[0]?.url ?? "",
    Stock_JSON: JSON.stringify(
      Object.fromEntries(
        p.variants.map((v) => [`${v.size}-${v.color}`, v.stockQuantity])
      )
    ),
    Is_Active: p.isActive,
  }));

  const header = Object.keys(rows[0] ?? {}).join(",");
  const body = rows
    .map((r) =>
      Object.values(r)
        .map((v) => {
          const s = String(v ?? "");
          return s.includes(",") || s.includes('"') || s.includes("\n")
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        })
        .join(",")
    )
    .join("\n");

  return new Response(`${header}\n${body}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ranjfashion-products.csv"',
    },
  });
}
