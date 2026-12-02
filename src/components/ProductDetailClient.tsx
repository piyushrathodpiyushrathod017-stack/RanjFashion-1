"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type Locale, type ProductDTO } from "@/types";
import { isValidLocale } from "@/types";
import { formatINR } from "@/lib/utils";
import { pick } from "@/lib/i18n";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";
import { Minus, Plus, CheckCircle2, XCircle } from "lucide-react";

interface ProductDetailClientProps {
  product: ProductDTO;
  whatsappNumber: string;
}

export function ProductDetailClient({ product, whatsappNumber }: ProductDetailClientProps) {
  const rawLocale = useLocale();
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const t = useTranslations();
  const pathname = usePathname();
  const productUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${pathname}`;
  const name = pick(locale, product.name);
  const description = pick(locale, product.description);

  const [selectedSize, setSelectedSize] = React.useState<string | null>(
    product.sizes[0] ?? null
  );
  const [selectedColor, setSelectedColor] = React.useState<string | null>(
    product.colors[0] ?? null
  );
  const [quantity, setQuantity] = React.useState(1);
  const [mainImage, setMainImage] = React.useState<string>(
    product.images.find((i) => i.isPrimary)?.url ??
      product.images[0]?.url ??
      "/images/products/placeholder.svg"
  );

  const selectedVariant = React.useMemo(
    () =>
      product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      ),
    [product.variants, selectedSize, selectedColor]
  );

  const inStock = Boolean((selectedVariant?.stockQuantity ?? 0) > 0);
  const maxQty = inStock ? (selectedVariant?.stockQuantity ?? 0) : 0;
  const canOrder = inStock && maxQty > 0;
  const variantSku = selectedVariant?.skuSuffix ?? product.sku;

  React.useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), Math.max(1, maxQty)));
  }, [maxQty]);

  const handleQty = (delta: number) => {
    const next = quantity + delta;
    if (next < 1 || next > maxQty) return;
    setQuantity(next);
  };

  return (
    <article className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-6 lg:col-span-7">
        <div className="relative h-[420px] overflow-hidden rounded-lg border border-black/10 bg-white sm:h-[560px]">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={name}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center"
              priority
            />
          ) : null}
        </div>
        {product.images.length > 1 && (
          <div className="grid grid-cols-5 gap-2">
            {product.images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setMainImage(img.url)}
                className={`relative aspect-square overflow-hidden rounded-md border ${
                  img.url === mainImage
                    ? "border-black ring-2 ring-black ring-offset-2 ring-offset-beige"
                    : "border-black/20 hover:border-black/50"
                }`}
                aria-label={img.altText || name}
                aria-pressed={img.url === mainImage}
              >
                <Image src={img.url} alt={img.altText || name} fill sizes="20vw" className="object-cover object-center" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-6 lg:col-span-5">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatINR(product.sellingPrice)}</span>
          {product.originalPrice && (
            <span className="text-sm text-black/50 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        <h1 className="font-heading text-3xl font-bold leading-tight text-black lg:text-4xl">
          {name}
        </h1>

        <p className="text-sm leading-relaxed text-black/60">{description}</p>

        <div className="space-y-4">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider">
              {t("product.size")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const v = product.variants.find(
                  (x) => x.size === s && x.color === selectedColor
                );
                const disabled = v ? v.stockQuantity === 0 : false;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    disabled={disabled}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedSize === s
                        ? "border-black bg-black text-white"
                        : disabled
                          ? "border-black/20 bg-black/5 text-black/30"
                          : "border-black/20 bg-white hover:bg-black/5"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider">
              {t("product.color")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => {
                const v = product.variants.find(
                  (x) => x.color === c && x.size === selectedSize
                );
                const disabled = v ? v.stockQuantity === 0 : false;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    disabled={disabled}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedColor === c
                        ? "border-black bg-black text-white"
                        : disabled
                          ? "border-black/20 bg-black/5 text-black/30"
                          : "border-black/20 bg-white hover:bg-black/5"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-md border px-3 py-2 ${
              inStock ? "border-black/20 bg-black/5" : "border-red-200 bg-red-50"
            }`}
          >
            {inStock ? (
              <CheckCircle2 className="h-4 w-4 text-green-700" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 text-red-700" aria-hidden="true" />
            )}
            <span
              className={`text-sm font-semibold ${
                inStock ? "text-green-800" : "text-red-800"
              }`}
            >
              {inStock ? t("product.inStock") : t("product.outOfStock")}
            </span>
            {selectedVariant && inStock && (
              <span className="ml-auto text-xs text-black/50">
                SKU: {variantSku} · {selectedVariant.stockQuantity} left
              </span>
            )}
          </div>

          <div>
            <label
              htmlFor="product-quantity"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider"
            >
              {t("product.quantity")}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleQty(-1)}
                disabled={quantity <= 1 || !canOrder}
                className="h-10 w-10 rounded-md border border-black/20 bg-white transition-colors disabled:opacity-50"
                aria-label="Decrease quantity"
              >
                <Minus className="h-5 w-5" />
              </button>
              <input
                id="product-quantity"
                type="number"
                value={quantity}
                min={1}
                max={Math.max(1, maxQty)}
                readOnly
                className="h-10 w-16 rounded-md border border-black/20 text-center text-sm font-semibold"
              />
              <button
                type="button"
                onClick={() => handleQty(1)}
                disabled={quantity >= maxQty || !canOrder}
                className="h-10 w-10 rounded-md border border-black/20 bg-white transition-colors disabled:opacity-50"
                aria-label="Increase quantity"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            {!canOrder && (
              <p className="mt-1 text-xs text-red-700">
                {t("product.outOfStock")}
              </p>
            )}
          </div>

          <WhatsAppOrderButton
            whatsappNumber={whatsappNumber}
            productName={name}
            price={product.sellingPrice}
            size={selectedSize ?? product.sizes[0] ?? ""}
            color={selectedColor ?? product.colors[0] ?? ""}
            quantity={quantity}
            productUrl={productUrl}
            label={t("cta.orderWhatsApp")}
            disabled={!canOrder}
            className="w-full"
          />
        </div>

        <div className="border-t border-black/10 pt-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            SKU
          </h3>
          <p className="text-sm text-black/60">{product.sku}</p>
        </div>
      </div>
    </article>
  );
}
