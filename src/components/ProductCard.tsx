"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { type Locale, type ProductDTO } from "@/types";
import { isValidLocale } from "@/types";
import { formatINR } from "@/lib/utils";
import { pick } from "@/lib/i18n";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";

interface ProductCardProps {
  product: ProductDTO;
  whatsappNumber: string;
}

export function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const rawLocale = useLocale();
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const t = useTranslations();
  const name = pick(locale, product.name);

  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const firstSize = product.sizes[0] ?? "";
  const firstColor = product.colors[0] ?? "";
  const inStock =
    firstSize && firstColor
      ? product.variants.some(
          (v) => v.size === firstSize && v.color === firstColor && v.stockQuantity > 0
        )
      : product.inStock;

  return (
    <article className="group overflow-hidden rounded-lg border border-black/10 bg-white transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-64 overflow-hidden bg-beige">
        <Link href={`/${locale}/product/${product.slug}`} aria-label={name}>
          {primary ? (
            <Image
              src={primary.url}
              alt={primary.altText || name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs text-black/40">
              No image
            </span>
          )}
        </Link>
        {!inStock && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="text-sm font-semibold uppercase tracking-wider text-white">
              {t("product.outOfStock")}
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <Link
          href={`/${locale}/product/${product.slug}`}
          className="mb-1 block font-heading text-base font-semibold leading-tight hover:underline"
          title={name}
        >
          {name}
        </Link>
        <div className="mb-3 flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatINR(product.sellingPrice)}</span>
          {product.originalPrice && (
            <span className="text-sm text-black/50 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>
        <div className="mb-3 flex items-center gap-2 text-xs font-medium">
          <span
            className={`rounded px-2 py-0.5 text-center ${
              inStock ? "border border-black/20 bg-black/10 text-black" : "bg-black text-white"
            }`}
          >
            {inStock ? t("product.inStock") : t("product.outOfStock")}
          </span>
        </div>
        <WhatsAppOrderButton
          whatsappNumber={whatsappNumber}
          productName={name}
          price={product.sellingPrice}
          size={firstSize}
          color={firstColor}
          quantity={1}
          productUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/${locale}/product/${product.slug}`}
          label={t("cta.orderWhatsApp")}
          className="w-full"
        />
      </div>
    </article>
  );
}
