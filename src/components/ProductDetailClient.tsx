"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { type ProductDTO } from "@/types";
import { formatINR } from "@/lib/utils";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";
import { Minus, Plus, CheckCircle2, XCircle } from "lucide-react";

interface ProductDetailClientProps {
  product: ProductDTO;
  whatsappNumber: string;
}

export function ProductDetailClient({ product, whatsappNumber }: ProductDetailClientProps) {
  const pathname = usePathname();
  const productUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${pathname}`;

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
      "/images/products/p01.svg"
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

  const handleQty = (delta: number) => {
    const next = quantity + delta;
    if (next < 1 || next > maxQty) return;
    setQuantity(next);
  };

  return (
    <article className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Gallery */}
      <div className="lg:col-span-7 space-y-6">
        <div className="relative h-[560px] rounded-lg border border-black/10 bg-white overflow-hidden">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={product.name.en}
              fill
              className="object-cover object-center"
              priority
            />
          ) : null}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {product.images.map((img) => (
            <button
              key={img.id}
              onClick={() => setMainImage(img.url)}
              className={`aspect-square rounded-md border overflow-hidden ${
                img.url === mainImage ? "border-black ring-2 ring-offset-2 ring-offset-beige ring-black" : "border-black/20 hover:border-black/50"
              }`}
              aria-label={img.altText}
            >
              <Image src={img.url} alt={img.altText} fill className="object-cover object-center" />
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="lg:col-span-5 space-y-6">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-lg font-bold">{formatINR(product.sellingPrice)}</span>
          {product.originalPrice && (
            <span className="text-sm text-black/50 line-through">{formatINR(product.originalPrice)}</span>
          )}
        </div>

        <h1 className={[
          "font-heading text-3xl font-bold text-black leading-tight",
          "lg:text-4xl",
        ].join(" ")}>
          {product.name.en}
        </h1>

        <p className="text-black/60 text-sm leading-relaxed">
          {product.description.en}
        </p>

        {/* Variants */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">Size</h3>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const v = product.variants.find((x) => x.size === s && x.color === selectedColor);
                const disabled = v ? v.stockQuantity === 0 : false;
                return (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    disabled={disabled}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedSize === s
                        ? "bg-black text-white border-black"
                        : disabled
                          ? "border-black/20 text-black/30 bg-black/5"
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
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">Color</h3>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => {
                const v = product.variants.find((x) => x.color === c && x.size === selectedSize);
                const disabled = v ? v.stockQuantity === 0 : false;
                return (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    disabled={disabled}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedColor === c
                        ? "bg-black text-white border-black"
                        : disabled
                          ? "border-black/20 text-black/30 bg-black/5"
                          : "border-black/20 bg-white hover:bg-black/5"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock */}
          <div className={`flex items-center gap-2 px-3 py-2 rounded-md border ${
            inStock ? "bg-black/5 border-black/20" : "bg-red-50 border-red-200"
          }`}>
            {inStock ? (
              <CheckCircle2 className="w-4 h-4 text-green-700" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 text-red-700" aria-hidden="true" />
            )}
            <span className={`font-semibold text-sm ${
              inStock ? "text-green-800" : "text-red-800"
            }`}>
              {inStock ? "In Stock" : "Out of Stock"}
            </span>
            {selectedVariant && inStock && (
              <span className="text-xs text-black/50 ml-auto">SKU: {variantSku} · {selectedVariant.stockQuantity} left</span>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Quantity</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleQty(-1)}
                disabled={quantity <= 1 || !canOrder}
                className="w-10 h-10 rounded-md border border-black/20 bg-white disabled:opacity-50 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                type="number"
                value={quantity}
                min={1}
                max={maxQty}
                readOnly
                className="w-16 h-10 rounded-md border border-black/20 text-center text-sm font-semibold"
              />
              <button
                onClick={() => handleQty(1)}
                disabled={quantity >= maxQty || !canOrder}
                className="w-10 h-10 rounded-md border border-black/20 bg-white disabled:opacity-50 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            {!canOrder && (
              <p className="mt-1 text-xs text-red-700">Selected variant is out of stock.</p>
            )}
          </div>

          <WhatsAppOrderButton
            whatsappNumber={whatsappNumber}
            productName={product.name.en}
            price={product.sellingPrice}
            size={selectedSize ?? product.sizes[0] ?? ""}
            color={selectedColor ?? product.colors[0] ?? ""}
            quantity={quantity}
            productUrl={productUrl}
            disabled={!canOrder}
            className="w-full"
          />
        </div>

        <div className="pt-6 border-t border-black/10">
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-2">SKU</h3>
          <p className="text-sm text-black/60">{product.sku}</p>
        </div>
      </div>
    </article>
  );
}
