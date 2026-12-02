import type { Decimal } from "@prisma/client/runtime/library";

export type Locale = "en" | "gu" | "hi";

export const LOCALES: Locale[] = ["en", "gu", "hi"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  gu: "ગુજરાતી",
  hi: "हिन्दी",
};

export const LOCALE_CODES: Record<Locale, string> = {
  en: "en-IN",
  gu: "gu-IN",
  hi: "hi-IN",
};

export const CATEGORIES = [
  {
    slug: "mens-wear",
    prefixes: ["MW"],
    nameEn: "Men's Wear",
    nameGu: "પુરુષોના કપડાં",
    nameHi: "पुरुषों के कपड़े",
  },
  {
    slug: "womens-wear",
    prefixes: ["WW"],
    nameEn: "Women's Wear",
    nameGu: "સ્ત્રીઓના કપડાં",
    nameHi: "महिलाओं के कपड़े",
  },
  {
    slug: "kids-wear",
    prefixes: ["KW"],
    nameEn: "Kids Wear",
    nameGu: "બાળકોના કપડાં",
    nameHi: "बच्चों के कपड़े",
  },
  {
    slug: "inner-wear",
    prefixes: ["IW"],
    nameEn: "Inner Wear",
    nameGu: "અંદરના કપડાં",
    nameHi: "अंडरवियर",
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const STORE_DEFAULT = {
  name: "RANJFASHION",
  tagline: "Style That Defines You.",
  whatsappNumber: "+91 6353243596",
  email: "ranjfashion1111@gmail.com",
  address: "Ravi Darshan Society, Jivapur, Palitana, Gujarat 364270",
  hours: "8:00 AM to 10:00 PM, Monday to Sunday",
  description:
    "We sell from home — all types of clothing available: Men's Wear, Women's Wear, Kids Wear, and Inner Wear.",
};

export const WHATSAPP_MESSAGE_TEMPLATE = `Hello RanjFashion!

I want to order the following product:

Product: {{productName}}
Price: {{price}}
Size: {{size}}
Color: {{color}}
Quantity: {{quantity}}

Product Link: {{productUrl}}

Please confirm availability and my order.`;

// Page size used everywhere
export const PRODUCTS_PER_PAGE = 12;

export interface LocalizedText {
  en: string;
  gu: string;
  hi: string;
}

export type LocalizedMap<T> = Record<Locale, T>;

export type ProductImageDTO = {
  id: string;
  url: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
};

export type VariantDTO = {
  id: string;
  size: string;
  color: string;
  stockQuantity: number;
  skuSuffix: string;
};

export type CategoryDTO = {
  id: string;
  slug: string;
  name: LocalizedMap<string>;
  tagline?: LocalizedMap<string | undefined>;
  imageUrl: string | null;
  productCount: number;
};

export type ProductDTO = {
  id: string;
  sku: string;
  slug: string;
  name: LocalizedMap<string>;
  description: LocalizedMap<string>;
  sellingPrice: number;
  originalPrice: number | null;
  category: { id: string; slug: string; name: LocalizedMap<string> };
  images: ProductImageDTO[];
  variants: VariantDTO[];
  sizes: string[];
  colors: string[];
  isActive: boolean;
  isFeatured: boolean;
  inStock: boolean;
  totalStock: number;
  createdAt: string;
};

export type FilterPreset = {
  search?: string;
  category?: string;
  size?: string;
  color?: string;
  availability?: "in-stock" | "out-of-stock";
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
  page?: number;
  pageSize?: number;
};

export type SettingKey =
  | "store_name"
  | "store_tagline"
  | "whatsapp_number"
  | "store_email"
  | "store_address"
  | "store_hours"
  | "store_description"
  | "default_language"
  | "instagram_url"
  | "facebook_url";

export interface SettingsMap {
  store_name: string;
  store_tagline: string;
  whatsapp_number: string;
  store_email: string;
  store_address: string;
  store_hours: string;
  store_description: string;
  default_language: Locale;
  instagram_url: string;
  facebook_url: string;
}

export type ActionState<T> = { ok: boolean; message: string; data?: T };

export function formatINR(value: number | Decimal | string | null | undefined): string {
  const n = value == null ? 0 : Number(value);
  if (!Number.isFinite(n)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatINRCompact(value: number | Decimal | string | null | undefined): string {
  const n = value == null ? 0 : Number(value);
  if (!Number.isFinite(n)) return "₹0";
  if (n >= 100000) return `₹${(n / 100000).toLocaleString("en-IN")}Lakh`;
  if (n >= 1000) return `₹${(n / 1000).toLocaleString("en-IN")}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function assetPath(url: string | null | undefined): string {
  if (!url) return "/images/products/placeholder.svg";
  return url.startsWith("/") ? url : `https://res.cloudinary.com/${url}`;
}

export function isValidLocale(locale: string): locale is Locale {
  return (LOCALES as readonly string[]).includes(locale);
}
