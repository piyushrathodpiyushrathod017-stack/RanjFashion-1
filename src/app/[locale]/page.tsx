import Link from "next/link";
import Image from "next/image";
import { getCategories, getFeaturedProducts, getNewArrivals, getPublicSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { STORE_DEFAULT } from "@/types";

export async function generateMetadata() {
  return {
    title: "RANJFASHION — Style That Defines You.",
    description: "Premium home-based clothing store from Palitana, Gujarat.",
  };
}

export default async function HomePage() {
  const [categories, featured, newArrivals, settings] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getNewArrivals(8),
    getPublicSettings(),
  ]);

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main>
        <section className="relative h-[60vh] md:h-[70vh] overflow-hidden">
          <Image
            src="/images/hero/hero.svg"
            alt="RANJFASHION hero"
            fill
            sizes="100vw"
            className="object-cover object-center opacity-70"
            priority
          />
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <div className="max-w-2xl">
              <h1 className={[
                "font-heading text-5xl font-bold text-black mb-4 tracking-tight",
                "md:text-7xl",
              ].join(" ")}>
                Style That Defines You.
              </h1>
              <p className="text-lg text-black/70 mb-8 max-w-lg mx-auto md:text-xl leading-relaxed">
                Premium clothing for the whole family, made with care in Palitana, Gujarat.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center justify-center px-8 py-4 bg-black text-white font-semibold rounded-md hover:bg-black/90 transition-colors"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-heading font-bold">Shop by Category</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} className="group block">
                  <div className="relative aspect-square rounded-lg border border-black/10 bg-white overflow-hidden mb-3 group-hover:shadow-lg transition-all">
                    <Image
                      src={c.imageUrl ?? "/images/categories/mens-wear.svg"}
                      alt={c.name.en}
                      fill
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-lg font-heading font-semibold">{c.name.en}</h3>
                  <p className="text-xs text-black/50">{c.productCount} products</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-heading font-bold">Featured</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-heading font-bold">New Arrivals</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-beige">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl font-heading font-bold mb-4">About the Store</h2>
              <p className="text-lg text-black/70 leading-relaxed mb-8">
                We sell from home — all types of clothing available: Men&apos;s Wear, Women&apos;s Wear,
                Kids Wear, and Inner Wear.
              </p>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <Image
                  src="/images/about.svg"
                  alt="RANJFASHION store"
                  width={560}
                  height={400}
                  className="rounded-lg shadow-md"
                />
                <div className="text-left">
                  <p className="text-black text-sm mb-2"><strong>Address:</strong> Ravi Darshan Society, Jivapur, Palitana, Gujarat 364270</p>
                  <p className="text-black text-sm mb-2"><strong>Phone / WhatsApp:</strong> +91 6353243596</p>
                  <p className="text-black text-sm mb-2"><strong>Email:</strong> ranjfashion1111@gmail.com</p>
                  <p className="text-black text-sm"><strong>Hours:</strong> 8:00 AM to 10:00 PM, Monday to Sunday</p>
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
