import { getPublicSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Image from "next/image";

export async function generateMetadata() {
  return {
    title: "About — RANJFASHION",
    description: "About RANJFASHION, home-based clothing store in Palitana, Gujarat.",
  };
}

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-12">
        <div className="container-custom">
          <h1 className="text-3xl font-heading font-bold mb-8">About the Store</h1>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="text-black text-lg leading-relaxed">
                {settings.store_description ||
                  "We sell from home — all types of clothing available: Men's Wear, Women's Wear, Kids Wear, and Inner Wear."}
              </p>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="text-black/50 mt-0.5">ⓘ</span>
                  <p className="text-black"><strong>Address:</strong> {settings.store_address}</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-black/50 mt-0.5">📞</span>
                  <p className="text-black"><strong>Phone / WhatsApp:</strong> {settings.whatsapp_number}</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-black/50 mt-0.5">✉️</span>
                  <p className="text-black"><strong>Email:</strong> {settings.store_email}</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-black/50 mt-0.5">🕒</span>
                  <p className="text-black"><strong>Hours:</strong> {settings.store_hours}</p>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-black/10 bg-white overflow-hidden shadow-sm">
              <Image
                src="/images/about.svg"
                alt="RANJFASHION store"
                fill
                className="object-cover object-center h-[400px] w-full"
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
