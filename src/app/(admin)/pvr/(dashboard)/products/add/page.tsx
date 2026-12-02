import { getCategories } from "@/lib/data";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function AddProductPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-heading font-bold mb-6">Add Product</h1>
      <ProductForm categories={categories} mode="create" />
    </div>
  );
}
