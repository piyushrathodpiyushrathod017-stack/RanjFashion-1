"use client";

import Link from "next/link";
import Image from "next/image";
import { type ProductDTO } from "@/types";
import { formatINR } from "@/lib/utils";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";

interface ProductCardProps {
  product: ProductDTO;
  whatsappNumber: string;
}

export function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const primary = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const firstSize = product.sizes[0];
  const firstColor = product.colors[0];
  const inStock =
    firstSize && firstColor
      ? product.variants.some(
          (v) => v.size === firstSize && v.color === firstColor && v.stockQuantity > 0
        )
      : product.inStock;

  return (
    <article className="group rounded-lg border border-black/10 bg-white overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
      <div className="relative h-64 overflow-hidden bg-beige">
        {primary ? (
          <Image
            src={primary.url}
            alt={primary.altText || product.name.en}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={product.images.indexOf(primary) === 0}
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : null}
        {!inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-semibold text-sm uppercase tracking-wider">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <Link
          href={`/product/${product.slug}`}
          className="block mb-1 text-base font-heading font-semibold leading-tight hover:underline"
          title={product.name.en}
        >
          {product.name.en}
        </Link>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-lg font-bold">{formatINR(product.sellingPrice)}</span>
          {product.originalPrice && (
            <span className="text-sm text-black/50 line-through">{formatINR(product.originalPrice)}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mb-3 text-xs font-medium">
          <span
            className={`px-2 py-0.5 rounded text-center ${
              inStock
                ? "bg-black/10 text-black border border-black/20"
                : "bg-black text-white"
            }`}
          >
            {inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
        <WhatsAppOrderButton
          whatsappNumber={whatsappNumber}
          productName={product.name.en}
          price={product.sellingPrice}
          size={firstSize ?? ""}
          color={firstColor ?? ""}
          quantity={1}
          productUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/product/${product.slug}`}
          label="Order on WhatsApp"
          className="w-full"
        />
      </div>
    </article>
  );
}
