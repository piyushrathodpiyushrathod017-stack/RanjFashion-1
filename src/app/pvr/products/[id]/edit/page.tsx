"use client";

import React from "react";
import { notFound } from "next/navigation";
import { getAdminProduct } from "@/lib/admin";
import { getCategories } from "@/lib/data";
import { ProductForm } from "@/components/admin/ProductForm";
import { updateProduct } from "@/lib/admin";
import { toast } from "sonner";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const categories = await getCategories();
  const product = await getAdminProduct(id);
  if (!product) notFound();

  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(values: any) {
    setSubmitting(true);
    try {
      await updateProduct(id, values);
      toast.success("Product updated");
      window.location.href = "/pvr/products";
    } catch (e: any) {
      toast.error(e.message ?? "Failed to update product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-heading font-bold mb-6">
        Edit Product ({product.sku})
      </h1>
      <ProductForm
        categories={categories}
        mode="edit"
        initial={{
          sku: product.sku,
          slug: product.slug,
          nameEn: product.nameEn,
          nameGu: product.nameGu,
          nameHi: product.nameHi,
          descriptionEn: product.descriptionEn,
          descriptionGu: product.descriptionGu,
          descriptionHi: product.descriptionHi,
          sellingPrice: Number(product.sellingPrice),
          originalPrice: product.originalPrice
            ? Number(product.originalPrice)
            : null,
          categoryId: product.categoryId,
          sizes: product.sizes,
          colors: product.colors,
          isActive: product.isActive,
          images: product.images.map((i) => ({ url: i.url, altText: i.altText })),
          variants: product.variants.map((v) => ({
            size: v.size,
            color: v.color,
            stockQuantity: v.stockQuantity,
          })),
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}
