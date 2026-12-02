import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAdminProduct, deleteProduct } from "@/lib/admin";

export const metadata = { title: "Delete Product" };

export default async function DeleteProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) notFound();

  async function remove() {
    "use server";
    await deleteProduct(id);
    redirect("/pvr/products");
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-2 font-heading text-3xl font-bold">Delete Product</h1>
      <p className="mb-6 text-black/60">
        This permanently removes the product and all of its images and variants.
      </p>

      <div className="rounded-lg border border-red-200 bg-white p-6 shadow-sm">
        <p className="mb-1 font-medium">{product.nameEn}</p>
        <p className="mb-6 font-mono text-sm text-black/50">
          {product.sku} · {product.slug}
        </p>
        <form action={remove} className="flex gap-3">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-md bg-red-600 px-6 font-medium text-white transition-colors hover:bg-red-700"
          >
            Delete permanently
          </button>
          <Link
            href="/pvr/products"
            className="inline-flex h-11 items-center justify-center rounded-md border border-black/20 px-6 font-medium transition-colors hover:bg-black/5"
          >
            Cancel
          </Link>
        </form>
      </div>
    </div>
  );
}
