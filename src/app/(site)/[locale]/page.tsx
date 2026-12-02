export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { getCategories, getFeaturedProducts, getNewArrivals, getPublicSettings } from "@/lib/data";
import { isValidLocale, type Locale, STORE_DEFAULT } from "@/types";
import { t, pick, localePath, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  return {
    title: "Style That Defines You.",
    description: t(valid, "home.hero.subhead"),
    alternates: seoAlternates(valid, "/"),
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";

  const [categories, featured, newArrivals, settings] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getNewArrivals(8),
    getPublicSettings(),
  ]);

  const whatsappNumber = settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber;

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main>
        <section className="relative h-[60vh] overflow-hidden md:h-[70vh]">
          <Image
            src="/images/hero/hero.svg"
            alt="RANJFASHION"
            fill
            sizes="100vw"
            className="object-cover object-center opacity-70"
            priority
          />
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <div className="max-w-2xl">
              <h1 className="mb-4 font-heading text-5xl font-bold tracking-tight text-black md:text-7xl">
                {t(locale, "home.hero.headline")}
              </h1>
              <p className="mx-auto mb-8 max-w-lg text-lg leading-relaxed text-black/70 md:text-xl">
                {t(locale, "home.hero.subhead")}
              </p>
              <Link
                href={localePath(locale, "/products")}
                className="inline-flex items-center justify-center rounded-md bg-black px-8 py-4 font-semibold text-white transition-colors hover:bg-black/90"
              >
                {t(locale, "home.hero.cta")}
              </Link>
            </div>
          </div>
        </section>

        <section className="px-4 py-16">
          <div className="container-custom">
            <h2 className="mb-10 font-heading text-3xl font-bold">
              {t(locale, "home.categories.title")}
            </h2>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={localePath(locale, `/category/${c.slug}`)}
                  className="group block"
                >
                  <div className="relative mb-3 aspect-square overflow-hidden rounded-lg border border-black/10 bg-white transition-all group-hover:shadow-lg">
                    <Image
                      src={c.imageUrl ?? "/images/categories/mens-wear.svg"}
                      alt={pick(locale, c.name)}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-heading text-lg font-semibold">
                    {pick(locale, c.name)}
                  </h3>
                  <p className="text-xs text-black/50">
                    {c.productCount} {t(locale, "listing.productsFound")}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {featured.length > 0 && (
          <section className="bg-white py-16">
            <div className="container-custom">
              <div className="mb-10 flex items-center justify-between">
                <h2 className="font-heading text-3xl font-bold">
                  {t(locale, "home.featured.title")}
                </h2>
                <Link
                  href={localePath(locale, "/products")}
                  className="text-sm underline underline-offset-4 hover:text-black/70"
                >
                  {t(locale, "nav.products")}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                {featured.map((p) => (
                  <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="px-4 py-16">
          <div className="container-custom">
            <h2 className="mb-10 font-heading text-3xl font-bold">
              {t(locale, "home.newArrivals.title")}
            </h2>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} />
              ))}
            </div>
          </div>
        </section>

        <section className="bg-beige px-4 py-16">
          <div className="container-custom">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="mb-4 font-heading text-3xl font-bold">
                {t(locale, "home.about.title")}
              </h2>
              <p className="mb-8 text-lg leading-relaxed text-black/70">
                {settings.store_description || t(locale, "home.about.body")}
              </p>
              <div className="flex flex-col items-center justify-center gap-8 md:flex-row">
                <Image
                  src="/images/about.svg"
                  alt="RANJFASHION store"
                  width={560}
                  height={400}
                  className="rounded-lg shadow-md"
                />
                <div className="space-y-2 text-left text-sm text-black">
                  {settings.store_address && (
                    <p><strong>{t(locale, "about.address")}:</strong> {settings.store_address}</p>
                  )}
                  {settings.whatsapp_number && (
                    <p><strong>{t(locale, "about.phone")}:</strong> {settings.whatsapp_number}</p>
                  )}
                  {settings.store_email && (
                    <p><strong>{t(locale, "about.email")}:</strong> {settings.store_email}</p>
                  )}
                  {settings.store_hours && (
                    <p><strong>{t(locale, "about.hours")}:</strong> {settings.store_hours}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
