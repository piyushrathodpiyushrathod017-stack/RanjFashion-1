export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategories, getFacets, getProducts, getPublicSettings } from "@/lib/data";
import { type FilterPreset, isValidLocale, type Locale, STORE_DEFAULT } from "@/types";
import { t, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductFilters } from "@/components/ProductFilters";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  return {
    title: t(valid, "nav.products"),
    description: "Browse our clothing collection. Order on WhatsApp.",
    alternates: seoAlternates(valid, "/products"),
  };
}

export default async function ProductsPage({ params, searchParams }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const sp = await searchParams;

  const filter: FilterPreset = {
    search: typeof sp.search === "string" ? sp.search : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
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

  const [{ products, total, page, pageSize }, categories, facets, settings] =
    await Promise.all([
      getProducts(filter),
      getCategories(),
      getFacets(),
      getPublicSettings(),
    ]);
  const totalPages = Math.ceil(total / pageSize);
  if (page > totalPages && totalPages > 0) notFound();

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-8">
        <div className="container-custom">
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
                <h1 className="mb-1 font-heading text-3xl font-bold">
                  {t(locale, "nav.products")}
                </h1>
                <p className="text-sm text-black/60">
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
                    <p className="text-lg text-black">
                      {t(locale, "listing.noProducts")}
                    </p>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <Pagination
                  locale={locale}
                  totalPages={totalPages}
                  current={page}
                  sp={sp}
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Pagination({
  locale,
  totalPages,
  current,
  sp,
}: {
  locale: Locale;
  totalPages: number;
  current: number;
  sp: { [key: string]: string | string[] | undefined };
}) {
  const queryFor = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(sp).forEach(([key, value]) => {
      if (key === "page") return;
      if (typeof value === "string") params.set(key, value);
    });
    params.set("page", String(page));
    return `/${locale}/products?${params.toString()}`;
  };

  return (
    <nav className="mt-12 flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
      {current > 1 && (
        <Link
          href={queryFor(current - 1)}
          className="rounded-md border border-black/20 bg-white px-4 py-2 transition-colors hover:bg-black/5"
        >
          â† Prev
        </Link>
      )}
      <span className="rounded-md bg-black px-4 py-2 text-white">
        Page {current} of {totalPages}
      </span>
      {current < totalPages && (
        <Link
          href={queryFor(current + 1)}
          className="rounded-md border border-black/20 bg-white px-4 py-2 transition-colors hover:bg-black/5"
        >
          Next â†’
        </Link>
      )}
    </nav>
  );
}
