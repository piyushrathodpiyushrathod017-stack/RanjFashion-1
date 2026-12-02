"use client";

import React from "react";
import { getCategories } from "@/lib/data";
import { createProduct } from "@/lib/admin";
import { ProductForm } from "@/components/admin/ProductForm";
import { toast } from "sonner";

export default async function AddProductPage() {
  const categories = await getCategories();
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(values: any) {
    setSubmitting(true);
    try {
      await createProduct(values);
      toast.success("Product created");
      window.location.href = "/pvr/products";
    } catch (e: any) {
      toast.error(e.message ?? "Failed to create product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-heading font-bold mb-6">Add Product</h1>
      <ProductForm
        categories={categories}
        mode="create"
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}
