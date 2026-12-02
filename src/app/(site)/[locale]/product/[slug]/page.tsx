export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getProduct, getPublicSettings } from "@/lib/data";
import { isValidLocale, type Locale, formatINR, STORE_DEFAULT } from "@/types";
import { pick, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import Script from "next/script";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };

  const name = pick(valid, product.name);
  const description = pick(valid, product.description);
  const price = formatINR(product.sellingPrice);
  return {
    title: `${name} — ${price}`,
    description: description.slice(0, 160),
    alternates: seoAlternates(valid, `/product/${product.slug}`),
    openGraph: {
      title: `${name} — RANJFASHION`,
      description: description.slice(0, 160),
      images: product.images.map((i) => ({ url: i.url, alt: i.altText })),
    },
  };
}

type PageParams = { params: Promise<{ slug: string; locale: Locale }> };

export default async function ProductPage({ params }: PageParams) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const settings = await getPublicSettings();

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-8">
        <div className="container-custom">
          <ProductDetailClient product={product} whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber} />
          <Script
            id="product-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org/",
                "@type": "Product",
                name: product.name.en,
                image: product.images.map((i) => i.url),
                description: product.description.en,
                sku: product.sku,
                brand: { "@type": "Brand", name: "RANJFASHION" },
                offers: {
                  "@type": "Offer",
                  price: product.sellingPrice,
                  priceCurrency: "INR",
                  priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
                  availability: product.inStock
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                  seller: { "@type": "Organization", name: "RANJFASHION" },
                },
              }),
            }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
