import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { slugify } from "@/types";
import Papa from "papaparse";

export const runtime = "nodejs";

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
  let rows: any[] = [];
  try {
    rows = await new Promise<any[]>((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => resolve(result.data),
        error: (err: any) => reject(err),
      });
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to parse CSV" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const categories = await db.category.findMany();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  let success = 0;
  let error = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      const sku = String(row.SKU ?? "").trim();
      const slug = String(row.slug ?? slugify(String(row.Name_EN ?? ""))).trim();
      const category = catBySlug.get(String(row.Category ?? "").trim());
      if (!category) throw new Error(`Unknown category "${row.Category}"`);

      const sizes = String(row.Sizes ?? "").split("|").map((s) => s.trim()).filter(Boolean);
      const colors = String(row.Colors ?? "").split("|").map((c) => c.trim()).filter(Boolean);
      const stockJson = row.Stock_JSON
        ? JSON.parse(String(row.Stock_JSON))
        : {};

      const variants: any[] = [];
      for (const size of sizes) {
        for (const color of colors) {
          variants.push({
            size,
            color,
            stockQuantity: Number(stockJson[`${size}-${color}`]) ?? 0,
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
          originalPrice: row.Original_Price ? Number(row.Original_Price) : null,
          categoryId: category.id,
          sizes,
          colors,
          isActive: String(row.Is_Active ?? "true").toLowerCase() === "true",
          variants: { create: variants },
        },
      });
      success++;
    } catch (e: any) {
      error++;
      errors.push(`Row ${rowNum}: ${e.message}`);
    }
  }

  return new Response(
    JSON.stringify({ success, error, errors: errors.slice(0, 20) }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
