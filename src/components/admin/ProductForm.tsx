"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CategoryDTO } from "@/types";

const productSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
  nameEn: z.string().min(1, "Name (EN) is required"),
  nameGu: z.string().min(1, "Name (GU) is required"),
  nameHi: z.string().min(1, "Name (HI) is required"),
  descriptionEn: z.string().min(1, "Description (EN) is required"),
  descriptionGu: z.string().min(1, "Description (GU) is required"),
  descriptionHi: z.string().min(1, "Description (HI) is required"),
  sellingPrice: z
    .string()
    .min(1, "Selling price is required")
    .refine((v) => Number(v) > 0, "Selling price must be greater than 0"),
  originalPrice: z
    .string()
    .refine(
      (v) => v === "" || Number(v) >= 0,
      "Original price must be zero or more"
    ),
  categoryId: z.string().min(1, "Category is required"),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof productSchema>;

interface ImageInput {
  url: string;
  altText: string;
}

interface VariantInput {
  size: string;
  color: string;
  stockQuantity: number;
}

interface ProductFormProps {
  categories: CategoryDTO[];
  mode: "create" | "edit";
  productId?: string;
  initial?: {
    sku: string;
    slug: string;
    nameEn: string;
    nameGu: string;
    nameHi: string;
    descriptionEn: string;
    descriptionGu: string;
    descriptionHi: string;
    sellingPrice: number;
    originalPrice: number | null;
    categoryId: string;
    sizes: string[];
    colors: string[];
    isActive: boolean;
    images: ImageInput[];
    variants: VariantInput[];
  };
}

const inputClass =
  "w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black";

export function ProductForm({ categories, mode, productId, initial }: ProductFormProps) {
  const router = useRouter();
  const defaultSizes = initial?.sizes ?? ["S", "M", "L", "XL"];
  const defaultColors = initial?.colors ?? ["Black", "White", "Beige"];

  const form = useForm<FormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      sku: initial?.sku ?? "",
      slug: initial?.slug ?? "",
      nameEn: initial?.nameEn ?? "",
      nameGu: initial?.nameGu ?? "",
      nameHi: initial?.nameHi ?? "",
      descriptionEn: initial?.descriptionEn ?? "",
      descriptionGu: initial?.descriptionGu ?? "",
      descriptionHi: initial?.descriptionHi ?? "",
      sellingPrice: initial ? String(initial.sellingPrice) : "",
      originalPrice: initial?.originalPrice ? String(initial.originalPrice) : "",
      categoryId: initial?.categoryId ?? "",
      isActive: initial?.isActive ?? true,
    },
  });

  const [images, setImages] = React.useState<ImageInput[]>(
    initial?.images.map((img) => ({ url: img.url, altText: img.altText })) ?? [
      { url: "", altText: "" },
    ]
  );
  const [sizesText, setSizesText] = React.useState(defaultSizes.join(", "));
  const [colorsText, setColorsText] = React.useState(defaultColors.join(", "));
  const [stock, setStock] = React.useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const v of initial?.variants ?? []) {
      map[`${v.size}-${v.color}`] = String(v.stockQuantity);
    }
    return map;
  });
  const [submitting, setSubmitting] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  const sizes = splitList(sizesText);
  const colors = splitList(colorsText);

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: data });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error ?? "Upload failed");
      }
      setImages((current) => {
        const empty = current.findIndex((img) => !img.url.trim());
        const next = { url: json.url as string, altText: "" };
        if (empty >= 0) {
          return current.map((img, i) => (i === empty ? next : img));
        }
        return [...current, next];
      });
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    const cleanImages = images
      .map((img, index) => ({
        url: img.url.trim(),
        altText: img.altText.trim() || `${values.nameEn} image ${index + 1}`,
      }))
      .filter((img) => img.url.length > 0);

    if (cleanImages.length === 0) {
      toast.error("Add at least one product image");
      return;
    }
    if (sizes.length === 0 || colors.length === 0) {
      toast.error("Add at least one size and one color");
      return;
    }

    const variants: VariantInput[] = [];
    for (const size of sizes) {
      for (const color of colors) {
        const quantity = Number(stock[`${size}-${color}`] ?? 0);
        variants.push({
          size,
          color,
          stockQuantity: Number.isFinite(quantity) && quantity >= 0 ? Math.floor(quantity) : 0,
        });
      }
    }

    setSubmitting(true);
    try {
      const url = productId
        ? `/api/admin/products/${productId}`
        : "/api/admin/products";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: values.sku.trim(),
          slug: values.slug.trim(),
          nameEn: values.nameEn.trim(),
          nameGu: values.nameGu.trim(),
          nameHi: values.nameHi.trim(),
          descriptionEn: values.descriptionEn.trim(),
          descriptionGu: values.descriptionGu.trim(),
          descriptionHi: values.descriptionHi.trim(),
          sellingPrice: Number(values.sellingPrice),
          originalPrice: values.originalPrice ? Number(values.originalPrice) : null,
          categoryId: values.categoryId,
          sizes,
          colors,
          isActive: values.isActive,
          images: cleanImages.map((img, index) => ({
            ...img,
            sortOrder: index + 1,
            isPrimary: index === 0,
          })),
          variants: variants.map((v) => ({
            ...v,
            skuSuffix: `${values.sku.trim()}-${v.size}-${v.color}`,
          })),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        throw new Error(err.error ?? err.message ?? "Failed to save product");
      }
      toast.success(mode === "create" ? "Product created" : "Product updated");
      router.push("/pvr/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <h2 className="mb-6 font-heading text-lg font-semibold">
          {mode === "create" ? "Add New Product" : "Edit Product"}
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Field label="SKU" required error={form.formState.errors.sku?.message}>
            <div className="flex gap-2">
              <input {...form.register("sku")} placeholder="e.g. MW-0001" className={inputClass} />
              <button
                type="button"
                onClick={() => {
                  const categoryId = form.getValues("categoryId");
                  const category = categories.find((c) => c.id === categoryId);
                  const prefix = category
                    ? category.slug
                        .split("-")
                        .map((part) => part.charAt(0))
                        .join("")
                        .toUpperCase()
                    : "RF";
                  const suffix = String(Date.now()).slice(-4);
                  form.setValue("sku", `${prefix}-${suffix}`, { shouldValidate: true });
                }}
                className="shrink-0 rounded-md border border-black/20 px-3 text-xs font-medium hover:bg-black/5"
                title="Generate SKU from the category prefix"
              >
                Generate
              </button>
            </div>
          </Field>
          <Field label="Slug" required error={form.formState.errors.slug?.message}>
            <input {...form.register("slug")} placeholder="e.g. mens-premium-shirt" className={inputClass} />
          </Field>
          <Field label="Category" required error={form.formState.errors.categoryId?.message}>
            <select {...form.register("categoryId")} className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.en}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Field label="Product Name (English)" required error={form.formState.errors.nameEn?.message}>
            <input {...form.register("nameEn")} placeholder="Premium Cotton Shirt" className={inputClass} />
          </Field>
          <Field label="Product Name (Gujarati)" required error={form.formState.errors.nameGu?.message}>
            <input {...form.register("nameGu")} placeholder="પ્રીમિયમ કોટન શર્ટ" className={inputClass} />
          </Field>
          <Field label="Product Name (Hindi)" required error={form.formState.errors.nameHi?.message}>
            <input {...form.register("nameHi")} placeholder="प्रीमियम कॉटन शर्ट" className={inputClass} />
          </Field>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Field label="Description (English)" required error={form.formState.errors.descriptionEn?.message}>
            <textarea {...form.register("descriptionEn")} rows={4} className={inputClass} />
          </Field>
          <Field label="Description (Gujarati)" required error={form.formState.errors.descriptionGu?.message}>
            <textarea {...form.register("descriptionGu")} rows={4} className={inputClass} />
          </Field>
          <Field label="Description (Hindi)" required error={form.formState.errors.descriptionHi?.message}>
            <textarea {...form.register("descriptionHi")} rows={4} className={inputClass} />
          </Field>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Field label="Selling Price (₹)" required error={form.formState.errors.sellingPrice?.message}>
            <input {...form.register("sellingPrice")} type="number" min="0" step="1" placeholder="1299" className={inputClass} />
          </Field>
          <Field label="Original Price (₹, optional)" error={form.formState.errors.originalPrice?.message}>
            <input {...form.register("originalPrice")} type="number" min="0" step="1" placeholder="1599" className={inputClass} />
          </Field>
          <label className="flex items-center gap-3 pt-8">
            <input
              {...form.register("isActive")}
              type="checkbox"
              className="h-4 w-4 rounded border-black/20 text-black focus:ring-black"
            />
            <span className="text-sm text-black/70">Active on storefront</span>
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-semibold">Product Images</h3>
          <span className="text-xs text-black/50">First image is the primary image.</span>
        </div>

        <div className="space-y-3">
          {images.map((img, index) => (
            <div key={index} className="flex flex-col gap-2 rounded-lg border border-black/10 p-3 sm:flex-row sm:items-center">
              <span className="w-6 text-xs text-black/40">{index + 1}</span>
              <input
                value={img.url}
                onChange={(e) =>
                  setImages(images.map((x, i) => (i === index ? { ...x, url: e.target.value } : x)))
                }
                placeholder="Image URL (Cloudinary or /images/...)"
                aria-label={`Image ${index + 1} URL`}
                className="min-w-0 flex-1 border-b border-black/20 bg-transparent py-2 text-sm focus:border-black focus:outline-none"
              />
              <input
                value={img.altText}
                onChange={(e) =>
                  setImages(images.map((x, i) => (i === index ? { ...x, altText: e.target.value } : x)))
                }
                placeholder="Alt text"
                aria-label={`Image ${index + 1} alt text`}
                className="border-b border-black/20 bg-transparent py-2 text-sm focus:border-black focus:outline-none sm:w-56"
              />
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== index))}
                  className="self-end p-2 text-black/50 hover:text-red-700 sm:self-auto"
                  aria-label={`Remove image ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm underline underline-offset-4">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {uploading ? "Uploading..." : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadImage(file);
                e.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              if (images.length >= 10) {
                toast.error("Maximum 10 images");
                return;
              }
              setImages([...images, { url: "", altText: "" }]);
            }}
            className="text-sm underline underline-offset-4"
          >
            + Add image URL
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <h3 className="mb-2 font-heading text-lg font-semibold">Sizes, Colors &amp; Stock</h3>
        <p className="mb-4 text-sm text-black/50">
          Stock is tracked per size + color combination.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Sizes (comma-separated)">
            <input
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              placeholder="S, M, L, XL"
              className={inputClass}
            />
          </Field>
          <Field label="Colors (comma-separated)">
            <input
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              placeholder="Black, White, Beige"
              className={inputClass}
            />
          </Field>
        </div>

        {sizes.length > 0 && colors.length > 0 ? (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-black/10 bg-black/5">
                  <th className="w-28 px-4 py-3 text-left text-xs font-semibold uppercase text-black/50">
                    Size \ Color
                  </th>
                  {colors.map((color) => (
                    <th key={color} className="px-4 py-3 text-center text-xs font-semibold uppercase text-black/50">
                      {color}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizes.map((size) => (
                  <tr key={size} className="border-b border-black/10">
                    <th className="px-4 py-3 text-left font-medium text-black">{size}</th>
                    {colors.map((color) => {
                      const key = `${size}-${color}`;
                      return (
                        <td key={key} className="px-4 py-3 text-center">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={stock[key] ?? "0"}
                            onChange={(e) =>
                              setStock((current) => ({ ...current, [key]: e.target.value }))
                            }
                            aria-label={`Stock for ${size} ${color}`}
                            className="w-20 rounded-md border border-black/20 bg-white px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-black"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-6 text-sm text-red-700">
            Add at least one size and one color to set stock.
          </p>
        )}
      </section>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="lg" onClick={() => router.push("/pvr/products")}>
          Cancel
        </Button>
        <Button type="submit" variant="default" size="lg" disabled={submitting || uploading} className="w-48">
          {submitting ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

function splitList(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ];
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
        {label}
        {required ? " *" : ""}
      </label>
      {children}
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
