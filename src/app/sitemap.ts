import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/data";
import { LOCALES } from "@/types";

export const dynamic = "force-dynamic";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function languages(path: string) {
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, `${BASE}/${locale}${path}`])
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getCategories().catch(() => []),
    getProducts({ pageSize: 1000 })
      .then((result) => result.products)
      .catch(() => []),
  ]);

  const staticPaths = ["", "/products", "/about", "/contact"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of staticPaths) {
      entries.push({
        url: `${BASE}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.8,
        alternates: { languages: languages(path) },
      });
    }
    for (const category of categories) {
      const path = `/category/${category.slug}`;
      entries.push({
        url: `${BASE}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages: languages(path) },
      });
    }
    for (const product of products) {
      const path = `/product/${product.slug}`;
      entries.push({
        url: `${BASE}/${locale}${path}`,
        lastModified: new Date(product.createdAt),
        changeFrequency: "weekly",
        priority: 0.6,
        alternates: { languages: languages(path) },
      });
    }
  }

  return entries;
}
