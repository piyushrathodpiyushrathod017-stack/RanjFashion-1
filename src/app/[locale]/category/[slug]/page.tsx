import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategories, getProducts, getPublicSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { type FilterPreset, type Locale, STORE_DEFAULT } from "@/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: Locale }> }) {
  const { slug } = await params;
  return {
    title: `${slug} — RANJFASHION`,
    description: "Browse category products. Order on WhatsApp.",
  };
}

type PageParams = {
  params: Promise<{ slug: string; locale: Locale }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function CategoryPage({ params, searchParams }: PageParams) {
  const { slug } = await params;
  const sp = await searchParams;

  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const [productsResult, settings] = await Promise.all([
    getProducts({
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
          ? (sp.sort as FilterPreset["sort"])
          : "newest",
      page: sp.page ? Math.max(1, Number(sp.page)) : 1,
      pageSize: 12,
    }),
    getPublicSettings(),
  ]);

  const { products, total, page, pageSize } = productsResult;
  const totalPages = Math.ceil(total / pageSize);
  if (page > totalPages && totalPages > 0) notFound();

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-8">
        <div className="container-custom">
          <nav className="mb-6 text-xs text-black/50 flex gap-2">
            <Link href="/" className="hover:underline">Home</Link>
            <span>&rsaquo;</span>
            <Link href={`/category/${slug}`} className="hover:underline font-medium">
              {category.name.en}
            </Link>
          </nav>

          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-heading font-bold">{category.name.en}</h1>
              {category.tagline?.en && (
                <p className="text-black/60 text-sm">{category.tagline.en}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.length > 0 ? (
              products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-black text-lg">No products found.</p>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2 text-sm">
              <span className="px-4 py-2 rounded-md bg-black text-white">
                Page {page} of {totalPages}
              </span>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
