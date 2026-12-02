"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { type CategoryDTO } from "@/types";
import { Trash2, Image as ImageIcon } from "lucide-react";

const productSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  slug: z.string().min(1, "Slug is required"),
  nameEn: z.string().min(1, "Name (EN) is required"),
  nameGu: z.string().min(1, "Name (GU) is required"),
  nameHi: z.string().min(1, "Name (HI) is required"),
  descriptionEn: z.string().min(1, "Description (EN) is required"),
  descriptionGu: z.string().min(1, "Description (GU) is required"),
  descriptionHi: z.string().min(1, "Description (HI) is required"),
  sellingPrice: z.coerce.number().positive("Price must be positive"),
  originalPrice: z.coerce
    .number()
    .nonnegative()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v === "" || v == null ? null : v)),
  categoryId: z.string().min(1, "Category is required"),
  sizes: z.string().min(1, "At least one size"),
  colors: z.string().min(1, "At least one color"),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  categories: CategoryDTO[];
  onSubmit: (values: FormValues & { images: any[]; variants: any[] }) => void;
  mode: "create" | "edit";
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
    images: { url: string; altText: string }[];
    variants: { size: string; color: string; stockQuantity: number }[];
  };
  submitting: boolean;
}

export function ProductForm({
  categories,
  onSubmit,
  mode,
  initial,
  submitting,
}: ProductFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const defaultSizes = initial?.sizes ?? ["S", "M", "L", "XL"];
  const defaultColors = initial?.colors ?? ["Black", "White", "Beige"];

  const form = useForm<FormValues>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      sku: initial?.sku ?? "",
      slug: initial?.slug ?? "",
      nameEn: initial?.nameEn ?? "",
      nameGu: initial?.nameGu ?? "",
      nameHi: initial?.nameHi ?? "",
      descriptionEn: initial?.descriptionEn ?? "",
      descriptionGu: initial?.descriptionGu ?? "",
      descriptionHi: initial?.descriptionHi ?? "",
      sellingPrice: initial?.sellingPrice ?? 0,
      originalPrice: initial?.originalPrice ?? 0,
      categoryId: initial?.categoryId ?? "",
      sizes: defaultSizes.join(","),
      colors: defaultColors.join(","),
      isActive: initial?.isActive ?? true,
    } as FormValues,
  });

  const [images, setImages] = React.useState(
    initial?.images.map((img, i) => ({ url: img.url, altText: img.altText })) ?? []
  );
  const [sizesList, setSizesList] = React.useState(defaultSizes);
  const [colorsList, setColorsList] = React.useState(defaultColors);

  const handleSubmit = (values: FormValues) => {
    const imagesPayload = images.map((img, i) => ({
      url: img.url,
      altText: img.altText || `Product image ${i + 1}`,
      sortOrder: i + 1,
      isPrimary: i === 0,
    }));

    const variantsPayload: any[] = [];
    for (const size of sizesList) {
      for (const color of colorsList) {
        const existing = initial?.variants?.find(
          (v) => v.size === size && v.color === color
        );
        variantsPayload.push({
          size,
          color,
          stockQuantity: existing?.stockQuantity ?? 0,
          skuSuffix: `${values.sku}-${size}-${color}`,
        });
      }
    }

    onSubmit({ ...values, images: imagesPayload, variants: variantsPayload });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-heading font-semibold mb-6">
          {mode === "create" ? "Add New Product" : "Edit Product"}
        </h2>

        {/* Basic info */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <TextField
            {...form.register("sku")}
            label="SKU"
            placeholder="e.g. MW-0001"
            required
          />
          <TextField
            {...form.register("slug")}
            label="Slug"
            placeholder="e.g. mens-premium-shirt"
            required
          />
          <SelectField
            {...form.register("categoryId")}
            label="Category"
            options={categories.map((c) => ({ value: c.id, label: c.name.en }))}
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <TextField
            {...form.register("nameEn")}
            label="Product Name (English)"
            placeholder="e.g. Premium Cotton Shirt"
            required
          />
          <TextField
            {...form.register("nameGu")}
            label="Product Name (Gujarati)"
            placeholder="e.g. પ્રીમિયમ કોટન શર્ટ"
            required
          />
          <TextField
            {...form.register("nameHi")}
            label="Product Name (Hindi)"
            placeholder="e.g. प्रीमियम कॉटन शर्ट"
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <TextField
            {...form.register("descriptionEn")}
            as="textarea"
            rows={3}
            label="Description (English)"
            required
          />
          <TextField
            {...form.register("descriptionGu")}
            as="textarea"
            rows={3}
            label="Description (Gujarati)"
            required
          />
          <TextField
            {...form.register("descriptionHi")}
            as="textarea"
            rows={3}
            label="Description (Hindi)"
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <TextField
            {...form.register("sellingPrice")}
            type="number"
            label="Selling Price (₹)"
            placeholder="0"
            required
          />
          <TextField
            {...form.register("originalPrice")}
            type="number"
            label="Original Price (₹) - optional"
            placeholder="0"
          />
          <ToggleField
            {...form.register("isActive")}
            label="Active on storefront"
            checked={form.getValues("isActive")}
          />
        </div>
      </div>

      {/* Images */}
      <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-heading font-semibold">Product Images</h3>
          <span className="text-xs text-black/50">
            Min 1, max 10 images. First image is primary.
          </span>
        </div>
        <div className="space-y-3">
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-3 border border-black/10 p-3 rounded-lg">
              <ImageIcon className="w-5 h-5 text-black/50" aria-hidden="true" />
              <div className="flex-1">
                <input
                  value={img.url}
                  onChange={(e) =>
                    setImages(
                      images.map((x, j) =>
                        j === i ? { ...x, url: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Image URL (Cloudinary)"
                  className="w-full border-b border-black/20 focus:border-black text-sm"
                />
                <input
                  value={img.altText}
                  onChange={(e) =>
                    setImages(
                      images.map((x, j) =>
                        j === i ? { ...x, altText: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Alt text"
                  className="ml-3 border-b border-black/20 focus:border-black text-sm w-48"
                />
              </div>
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, j) => j !== i))}
                  className="text-black/50 hover:text-red-700"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              if (images.length >= 10) {
                toast.error("Maximum 10 images");
                return;
              }
              setImages([...images, { url: "", altText: "" }]);
            }}
            className="text-sm text-black underline underline-offset-4"
          >
            + Add image
          </button>
        </div>
      </div>

      {/* Variants */}
      <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-heading font-semibold mb-2">Sizes & Colors</h3>
          <p className="text-sm text-black/50">
            Stock is tracked per size + color combination.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Sizes (comma-separated)
            </label>
            <input
              value={sizesList.join(", ")}
              onChange={(e) =>
                setSizesList(
                  e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="S, M, L, XL"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Colors (comma-separated)
            </label>
            <input
              value={colorsList.join(", ")}
              onChange={(e) =>
                setColorsList(
                  e.target.value
                    .split(",")
                    .map((c) => c.trim())
                    .filter(Boolean)
                )
              }
              className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Black, White, Beige"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-black/10 bg-black/5">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-black/50 w-24">
                  Size \ Color
                </th>
                {colorsList.map((c) => (
                  <th key={c} className="px-4 py-3 text-center text-xs font-semibold uppercase text-black/50">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sizesList.map((size) => (
                <tr key={size} className="border-b border-black/10">
                  <th className="px-4 py-3 text-left font-medium text-black">
                    {size}
                  </th>
                  {colorsList.map((color, ci) => (
                    <td key={color} className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        defaultValue={
                          initial?.variants.find(
                            (v) => v.size === size && v.color === color
                          )?.stockQuantity ?? 0
                        }
                        className="w-16 rounded-md border border-black/20 bg-white px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          variant="default"
          size="lg"
          disabled={submitting}
          className="w-48"
        >
          {submitting ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

function TextField({
  label,
  required,
  type = "text",
  as,
  rows,
  ...props
}: {
  label: string;
  required?: boolean;
  type?: string;
  as?: "textarea";
  rows?: number;
  [key: string]: any;
}) {
  const Comp = as === "textarea" ? "textarea" : "input";
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
        {label}{required ? " *" : ""}
      </label>
      <Comp
        {...props}
        type={as === "textarea" ? undefined : type}
        rows={rows}
        className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black"
      />
    </div>
  );
}

function SelectField({
  label,
  required,
  options,
  ...props
}: {
  label: string;
  required?: boolean;
  options: { value: string; label: string }[];
  [key: string]: any;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
        {label}{required ? " *" : ""}
      </label>
      <select
        {...props}
        className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black"
      >
        <option value="">Select</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleField({
  label,
  checked,
  ...props
}: {
  label: string;
  checked: boolean;
  [key: string]: any;
}) {
  return (
    <div className="flex items-center gap-2 pt-8">
      <input
        {...props}
        type="checkbox"
        className="rounded border-black/20 text-black focus:ring-black"
        checked={checked}
        onChange={(e) => props.onChange(e.target.checked)}
      />
      <label className="text-sm text-black/70 cursor-pointer">{label}</label>
    </div>
  );
}
