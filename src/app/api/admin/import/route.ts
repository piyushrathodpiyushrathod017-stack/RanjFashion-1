import { getSession } from "@/lib/session";
import { getDb } from "@/lib/db";
import { slugify } from "@/types";
import Papa from "papaparse";

export const runtime = "nodejs";

type CsvRow = Record<string, unknown>;

type VariantInput = {
  size: string;
  color: string;
  stockQuantity: number;
  skuSuffix: string;
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return new Response(JSON.stringify({ error: "No file uploaded" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const text = await file.text();
  let rows: CsvRow[] = [];
  try {
    rows = await new Promise<CsvRow[]>((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => resolve(result.data as CsvRow[]),
        error: (err: unknown) => reject(err),
      });
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to parse CSV" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = getDb();
  const categories = await db.category.findMany();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  let success = 0;
  let errorCount = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      const sku = String(row.SKU ?? "").trim();
      const slug = String(
        row.slug ?? slugify(String(row.Name_EN ?? ""))
      ).trim();
      const category = catBySlug.get(String(row.Category ?? "").trim());
      if (!category) throw new Error(`Unknown category "${row.Category}"`);

      const sizes = String(row.Sizes ?? "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
      const colors = String(row.Colors ?? "")
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      const stockJson = row.Stock_JSON
        ? JSON.parse(String(row.Stock_JSON))
        : {};

      const variants: VariantInput[] = [];
      for (const size of sizes) {
        for (const color of colors) {
          const quantity = Number(stockJson[`${size}-${color}`] ?? 0);
          variants.push({
            size,
            color,
            stockQuantity: Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0,
            skuSuffix: `${sku}-${size}-${color}`,
          });
        }
      }

      await db.product.create({
        data: {
          sku,
          slug,
          nameEn: String(row.Name_EN ?? ""),
          nameGu: String(row.Name_GU ?? ""),
          nameHi: String(row.Name_HI ?? ""),
          descriptionEn: String(row.Description_EN ?? ""),
          descriptionGu: String(row.Description_GU ?? ""),
          descriptionHi: String(row.Description_HI ?? ""),
          sellingPrice: Number(row.Selling_Price ?? 0),
          originalPrice: row.Original_Price
            ? Number(row.Original_Price)
            : null,
          categoryId: category.id,
          sizes,
          colors,
          isActive:
            String(row.Is_Active ?? "true").toLowerCase() === "true",
          images: {
            create: [
              {
                url: String(
                  row.Image_URL || "/images/products/placeholder.svg"
                ),
                altText: String(row.Name_EN ?? "Product image"),
                sortOrder: 1,
                isPrimary: true,
              },
            ],
          },
          variants: { create: variants },
        },
      });
      success++;
    } catch (e: unknown) {
      errorCount++;
      errors.push(
        `Row ${rowNum}: ${e instanceof Error ? e.message : String(e)}`
      );
    }
  }

  return new Response(
    JSON.stringify({ success, error: errorCount, errors: errors.slice(0, 20) }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
