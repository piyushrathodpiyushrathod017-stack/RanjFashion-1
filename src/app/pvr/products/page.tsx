import { getAdminProducts } from "@/lib/admin";
import { getCategories } from "@/lib/data";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search, Plus } from "lucide-react";
import { formatINR } from "@/lib/utils";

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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2">Products</h1>
          <p className="text-black/60">
            {total} {total === 1 ? "product" : "products"} in catalogue
          </p>
        </div>
        <Link href="/pvr/products/add">
          <Button variant="default" size="lg">
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-black/10 bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b border-black/10 flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1 md:w-96">
            <Search className="absolute left-3 top-1/2 -mt-2.5 w-4 h-4 text-black/40" aria-hidden="true" />
            <input
              defaultValue={search ?? ""}
              placeholder="Search products by name"
              className="w-full rounded-md border border-black/20 bg-white px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <select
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-black/10 bg-white">
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  Product
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  SKU
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  Category
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  Price
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  Stock
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50">
                  Status
                </th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black/50 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 bg-white">
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-black/1 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium">{p.nameEn}</div>
                      <div className="text-xs text-black/50">{p.slug}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-black/70">{p.sku}</td>
                    <td className="px-6 py-4 text-sm">{p.categoryName}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatINR(p.sellingPrice)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          p.totalStock > 0
                            ? "bg-black/10 text-black border border-black/20"
                            : "bg-red-50 text-red-800 border border-red-100"
                        }`}
                      >
                        {p.totalStock > 0 ? `In Stock (${p.totalStock})` : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-medium ${
                        p.isActive ? "text-green-700" : "text-red-700"
                      }`}>
                        {p.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/pvr/products/${p.id}/edit`}
                        className="text-sm text-black hover:underline mr-3"
                      >
                        Edit
                      </Link>
                      <button
                        className="text-sm text-red-700 hover:underline"
                        onClick={() => {
                          if (window.confirm(`Delete "${p.nameEn}"?`)) {
                            window.location.href = `/pvr/products/${p.id}/delete`;
                          }
                        }}
                      >
                        Delete
                      </button>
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
          <div className="p-4 border-t border-black/10 flex items-center justify-between gap-2">
            <div className="text-sm text-black/60">
              Showing page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              {currentPage > 1 && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={queryString({ page: currentPage - 1, search, category })}>
                    &larr; Prev
                  </a>
                </Button>
              )}
              {currentPage < totalPages && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={queryString({ page: currentPage + 1, search, category })}>
                    Next &rarr;
                  </a>
                </Button>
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
    if (v != null) qs.set(k, String(v));
  });
  return `?${qs.toString()}`;
}
