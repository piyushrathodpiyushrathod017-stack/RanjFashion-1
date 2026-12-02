import { z } from "zod";

const imageSchema = z.object({
  url: z.string().min(1, "Image URL is required"),
  altText: z.string().optional(),
  sortOrder: z.number().int().optional(),
  isPrimary: z.boolean().optional(),
});

const variantSchema = z.object({
  size: z.string().min(1),
  color: z.string().min(1),
  stockQuantity: z.coerce.number().int().min(0),
  skuSuffix: z.string().optional(),
});

export const productInputSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
  nameEn: z.string().min(1),
  nameGu: z.string().min(1),
  nameHi: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionGu: z.string().min(1),
  descriptionHi: z.string().min(1),
  sellingPrice: z.coerce.number().positive("Selling price must be greater than 0"),
  originalPrice: z.coerce.number().nonnegative().nullable().optional(),
  categoryId: z.string().min(1, "Category is required"),
  sizes: z.array(z.string().min(1)).min(1, "At least one size is required"),
  colors: z.array(z.string().min(1)).min(1, "At least one color is required"),
  isActive: z.boolean(),
  images: z.array(imageSchema).min(1, "At least one image is required").max(10),
  variants: z.array(variantSchema).min(1, "At least one variant is required"),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const settingsInputSchema = z.record(z.string(), z.string());

export function validationError(error: z.ZodError) {
  return new Response(
    JSON.stringify({
      error: "Validation failed",
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    }),
    { status: 400, headers: { "Content-Type": "application/json" } }
  );
}
