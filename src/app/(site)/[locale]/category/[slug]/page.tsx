export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategories, getFacets, getProducts, getPublicSettings } from "@/lib/data";
import { isValidLocale, type FilterPreset, type Locale, STORE_DEFAULT } from "@/types";
import { t, pick, localePath, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductFilters } from "@/components/ProductFilters";

type PageProps = {
  params: Promise<{ slug: string; locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug, locale } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  return {
    title: category ? pick(valid, category.name) : "Category",
    description: category?.tagline
      ? pick(valid, category.tagline)
      : "Browse category products. Order on WhatsApp.",
    alternates: seoAlternates(valid, `/category/${slug}`),
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug, locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const sp = await searchParams;

  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const filter: FilterPreset = {
    category: slug,
    search: typeof sp.search === "string" ? sp.search : undefined,
    size: typeof sp.size === "string" ? sp.size : undefined,
    color: typeof sp.color === "string" ? sp.color : undefined,
    availability:
      sp.availability === "in-stock" || sp.availability === "out-of-stock"
        ? sp.availability
        : undefined,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sort:
      sp.sort === "price-asc" || sp.sort === "price-desc" || sp.sort === "newest"
        ? sp.sort
        : "newest",
    page: sp.page ? Math.max(1, Number(sp.page)) : 1,
    pageSize: 12,
  };

  const [{ products, total, page, pageSize }, facets, settings] = await Promise.all([
    getProducts(filter),
    getFacets(),
    getPublicSettings(),
  ]);
  const totalPages = Math.ceil(total / pageSize);
  if (page > totalPages && totalPages > 0) notFound();

  const queryFor = (nextPage: number) => {
    const params = new URLSearchParams();
    Object.entries(sp).forEach(([key, value]) => {
      if (key === "page") return;
      if (typeof value === "string") params.set(key, value);
    });
    params.set("page", String(nextPage));
    return `${localePath(locale, `/category/${slug}`)}?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-8">
        <div className="container-custom">
          <nav className="mb-6 flex gap-2 text-xs text-black/50" aria-label="Breadcrumb">
            <Link href={localePath(locale, "/")} className="hover:underline">
              {t(locale, "nav.home")}
            </Link>
            <span>&rsaquo;</span>
            <Link
              href={localePath(locale, "/products")}
              className="hover:underline"
            >
              {t(locale, "nav.products")}
            </Link>
            <span>&rsaquo;</span>
            <span className="font-medium text-black">{pick(locale, category.name)}</span>
          </nav>

          <div className="flex flex-col gap-8 lg:flex-row">
            <aside className="order-last flex-shrink-0 lg:order-first lg:w-64">
              <ProductFilters
                categories={categories}
                sizes={facets.sizes}
                colors={facets.colors}
              />
            </aside>
            <div className="order-first flex-1 lg:order-second">
              <header className="mb-8">
                <h1 className="font-heading text-3xl font-bold">
                  {pick(locale, category.name)}
                </h1>
                {category.tagline?.en && (
                  <p className="mt-1 text-sm text-black/60">
                    {pick(locale, category.tagline)}
                  </p>
                )}
                <p className="mt-1 text-sm text-black/50">
                  {total} {t(locale, "listing.productsFound")}
                </p>
              </header>

              <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                {products.length > 0 ? (
                  products.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      whatsappNumber={
                        settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber
                      }
                    />
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center">
                    <p className="text-lg text-black">{t(locale, "listing.noProducts")}</p>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <nav className="mt-12 flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
                  {page > 1 && (
                    <Link href={queryFor(page - 1)} className="rounded-md border border-black/20 bg-white px-4 py-2 hover:bg-black/5">
                      â† Prev
                    </Link>
                  )}
                  <span className="rounded-md bg-black px-4 py-2 text-white">
                    Page {page} of {totalPages}
                  </span>
                  {page < totalPages && (
                    <Link href={queryFor(page + 1)} className="rounded-md border border-black/20 bg-white px-4 py-2 hover:bg-black/5">
                      Next â†’
                    </Link>
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
