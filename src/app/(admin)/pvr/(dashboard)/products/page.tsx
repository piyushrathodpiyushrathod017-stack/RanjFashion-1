import { getAdminProducts } from "@/lib/admin";
import { getCategories } from "@/lib/data";
import Link from "next/link";
import { Search, Plus } from "lucide-react";
import { formatINR } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const page = sp.page ? Math.max(1, Number(sp.page)) : 1;

  const categories = await getCategories();
  const { products, total, page: currentPage, pageSize } =
    await getAdminProducts({ search, category, page });
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="mb-2 font-heading text-3xl font-bold">Products</h1>
          <p className="text-black/60">
            {total} {total === 1 ? "product" : "products"} in catalogue
          </p>
        </div>
        <Link
          href="/pvr/products/add"
          className="inline-flex h-11 items-center justify-center rounded-md bg-black px-8 font-medium text-white transition-colors hover:bg-black/90"
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
        <form
          method="get"
          className="flex flex-col gap-4 border-b border-black/10 p-4 md:flex-row md:items-center"
        >
          <div className="relative flex-1 md:w-96">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
              aria-hidden="true"
            />
            <input
              name="search"
              defaultValue={search ?? ""}
              placeholder="Search products by name or SKU"
              className="w-full rounded-md border border-black/20 bg-white py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <select
            name="category"
            defaultValue={category ?? ""}
            className="rounded-md border border-black/20 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name.en}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md bg-black px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-black/90"
          >
            Filter
          </button>
          {(search || category) && (
            <Link
              href="/pvr/products"
              className="rounded-md border border-black/20 px-4 py-3 text-center text-sm hover:bg-black/5"
            >
              Clear
            </Link>
          )}
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-black/10 bg-white">
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">Product</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">SKU</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">Category</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">Price</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">Stock</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-black/50">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 bg-white">
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-black/5">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium">{p.nameEn}</div>
                      <div className="text-xs text-black/50">{p.slug}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-black/70">{p.sku}</td>
                    <td className="px-6 py-4 text-sm">{p.categoryName}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatINR(p.sellingPrice)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded border px-2 py-0.5 text-xs font-medium ${
                          p.totalStock > 0
                            ? "border-black/20 bg-black/10 text-black"
                            : "border-red-100 bg-red-50 text-red-800"
                        }`}
                      >
                        {p.totalStock > 0 ? `In Stock (${p.totalStock})` : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-medium ${p.isActive ? "text-green-700" : "text-red-700"}`}>
                        {p.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/pvr/products/${p.id}/edit`}
                        className="mr-3 text-sm text-black hover:underline"
                      >
                        Edit
                      </Link>
                      <Link
                        href={`/pvr/products/${p.id}/delete`}
                        className="text-sm text-red-700 hover:underline"
                      >
                        Delete
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-black/50">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-2 border-t border-black/10 p-4">
            <div className="text-sm text-black/60">
              Showing page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              {currentPage > 1 && (
                <Link
                  href={queryString({ page: currentPage - 1, search, category })}
                  className="rounded-md border border-black/20 px-3 py-2 text-sm hover:bg-black/5"
                >
                  &larr; Prev
                </Link>
              )}
              {currentPage < totalPages && (
                <Link
                  href={queryString({ page: currentPage + 1, search, category })}
                  className="rounded-md border border-black/20 px-3 py-2 text-sm hover:bg-black/5"
                >
                  Next &rarr;
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function queryString(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v != null && v !== "") qs.set(k, String(v));
  });
  return `/pvr/products?${qs.toString()}`;
}
