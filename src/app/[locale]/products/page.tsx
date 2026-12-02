import { notFound } from "next/navigation";
import { getCategories, getProducts, getPublicSettings } from "@/lib/data";
import { type CategoryDTO, type FilterPreset, STORE_DEFAULT } from "@/types";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";

export async function generateMetadata() {
  return {
    title: "Products — RANJFASHION",
    description: "Browse our clothing collection. Order on WhatsApp.",
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const sp = await searchParams;

  const filter: FilterPreset = {
    search: typeof sp.search === "string" ? sp.search : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    size: typeof sp.size === "string" ? sp.size : undefined,
    color: typeof sp.color === "string" ? sp.color : undefined,
    availability: sp.availability === "in-stock" || sp.availability === "out-of-stock" ? sp.availability : undefined,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sort: (sp.sort === "price-asc" || sp.sort === "price-desc" || sp.sort === "newest")
      ? (sp.sort as FilterPreset["sort"])
      : "newest",
    page: sp.page ? Math.max(1, Number(sp.page)) : 1,
    pageSize: 12,
  };

  const { products, total, page, pageSize } = await getProducts(filter);
  const [categories, settings] = await Promise.all([getCategories(), getPublicSettings()]);
  const totalPages = Math.ceil(total / pageSize);

  if (page > totalPages && totalPages > 0) notFound();

  const sizes = [...new Set(products.flatMap((p) => p.sizes))];
  const colors = [...new Set(products.flatMap((p) => p.colors))];

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-8">
        <div className="container-custom">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-64 flex-shrink-0 order-last lg:order-first">
              <Filters
                categories={categories}
                sizes={sizes}
                colors={colors}
                current={filter}
              />
            </aside>
            <div className="flex-1 order-first lg:order-second">
              <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-heading font-bold">Products</h1>
                  <p className="text-black/60 text-sm">
                    {total} {total === 1 ? "product" : "products"} found
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    defaultValue={filter.sort}
                    className="border border-black/20 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="newest">Newest first</option>
                    <option value="price-asc">Price low to high</option>
                    <option value="price-desc">Price high to low</option>
                  </select>
                </div>
              </header>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.length > 0 ? (
                  products.map((p) => (
                    <ProductCard key={p.id} product={p} whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-20">
                    <p className="text-black text-lg">No products found.</p>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <Pagination totalPages={totalPages} current={page} filter={filter} />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Filters({
  categories,
  sizes,
  colors,
  current,
}: {
  categories: CategoryDTO[];
  sizes: string[];
  colors: string[];
  current: FilterPreset;
}) {
  const url = (updates: Partial<FilterPreset>) => {
    const params = new URLSearchParams();
    if (current.search) params.set("search", current.search);
    if (current.category) params.set("category", current.category);
    if (current.size) params.set("size", current.size);
    if (current.color) params.set("color", current.color);
    if (current.availability) params.set("availability", current.availability);
    if (current.minPrice != null) params.set("minPrice", String(current.minPrice));
    if (current.maxPrice != null) params.set("maxPrice", String(current.maxPrice));
    if (current.sort) params.set("sort", current.sort);
    Object.entries(updates).forEach(([k, v]) => {
      if (v == null || v === "") params.delete(k);
      else params.set(k, String(v));
    });
    return `?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Search</label>
        <input
          defaultValue={current.search ?? ""}
          placeholder="Search products"
          className="w-full border border-black/20 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Category</label>
        <div className="space-y-1">
          <button
            onClick={() => { location.href = url({ category: undefined }); }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              !current.category ? "bg-beige font-semibold" : "hover:bg-black/5"
            }`}
          >
            All categories
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => { location.href = url({ category: c.slug }); }}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                current.category === c.slug ? "bg-beige font-semibold" : "hover:bg-black/5"
              }`}
            >
              {c.name.en}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Size</label>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => { location.href = url({ size: current.size === s ? undefined : s }); }}
              className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                current.size === s ? "bg-black text-white border-black" : "border-black/20 bg-white hover:bg-black/5"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Color</label>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => { location.href = url({ color: current.color === c ? undefined : c }); }}
              className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                current.color === c ? "bg-black text-white border-black" : "border-black/20 bg-white hover:bg-black/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Availability</label>
        <div className="space-y-1">
          <button
            onClick={() => { location.href = url({ availability: undefined }); }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              !current.availability ? "bg-beige font-semibold" : "hover:bg-black/5"
            }`}
          >
            All
          </button>
          <button
            onClick={() => { location.href = url({ availability: "in-stock" }); }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              current.availability === "in-stock" ? "bg-beige font-semibold" : "hover:bg-black/5"
            }`}
          >
            In Stock
          </button>
          <button
            onClick={() => { location.href = url({ availability: "out-of-stock" }); }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              current.availability === "out-of-stock" ? "bg-beige font-semibold" : "hover:bg-black/5"
            }`}
          >
            Out of Stock
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Price (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            defaultValue={current.minPrice != null ? String(current.minPrice) : ""}
            type="number"
            placeholder="Min"
            className="border border-black/20 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
          />
          <input
            defaultValue={current.maxPrice != null ? String(current.maxPrice) : ""}
            type="number"
            placeholder="Max"
            className="border border-black/20 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>
    </div>
  );
}

function Pagination({
  totalPages,
  current,
  filter,
}: {
  totalPages: number;
  current: number;
  filter: FilterPreset;
}) {
  const url = (page: number) => {
    const params = new URLSearchParams();
    if (filter.search) params.set("search", filter.search);
    if (filter.category) params.set("category", filter.category);
    if (filter.size) params.set("size", filter.size);
    if (filter.color) params.set("color", filter.color);
    if (filter.availability) params.set("availability", filter.availability);
    if (filter.minPrice != null) params.set("minPrice", String(filter.minPrice));
    if (filter.maxPrice != null) params.set("maxPrice", String(filter.maxPrice));
    if (filter.sort) params.set("sort", filter.sort);
    params.set("page", String(page));
    return `?${params.toString()}`;
  };

  return (
    <div className="mt-12 flex items-center justify-center gap-2 text-sm">
      {current > 1 && (
        <a
          href={url(current - 1)}
          className="px-4 py-2 rounded-md border border-black/20 bg-white hover:bg-black/5 transition-colors"
        >
          ← Prev
        </a>
      )}
      <span className="px-4 py-2 rounded-md bg-black text-white">Page {current} of {totalPages}</span>
      {current < totalPages && (
        <a
          href={url(current + 1)}
          className="px-4 py-2 rounded-md border border-black/20 bg-white hover:bg-black/5 transition-colors"
        >
          Next →
        </a>
      )}
    </div>
  );
}
