import { getPublicSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { STORE_DEFAULT } from "@/types";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";

export async function generateMetadata() {
  return {
    title: "Contact — RANJFASHION",
    description: "Contact RANJFASHION. Order on WhatsApp.",
  };
}

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const phoneDigits = (settings.whatsapp_number ?? "").replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-12">
        <div className="container-custom">
          <h1 className="text-3xl font-heading font-bold mb-8">Contact Us</h1>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="text-black text-lg leading-relaxed">
                Reach us on WhatsApp to place an order. We are happy to help you choose
                the right size, color, and quantity.
              </p>
              <div className="space-y-4">
                <div className="flex gap-3 items-start">
                  <span className="text-black/50 mt-0.5">ⓘ</span>
                  <p className="text-black"><strong>Address:</strong> {settings.store_address}</p>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="text-black/50 mt-0.5">📞</span>
                  <p className="text-black"><strong>WhatsApp:</strong>{" "}
                    <a
                      href={`https://wa.me/${phoneDigits}`}
                      className="underline hover:text-black/70"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {settings.whatsapp_number}
                    </a></p>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="text-black/50 mt-0.5">✉️</span>
                  <p className="text-black"><strong>Email:</strong>{" "}
                    <a href={`mailto:${settings.store_email}`} className="underline hover:text-black/70">
                      {settings.store_email}
                    </a></p>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="text-black/50 mt-0.5">🕒</span>
                  <p className="text-black"><strong>Hours:</strong> {settings.store_hours}</p>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-heading font-semibold mb-4">Place an Order</h3>
              <p className="text-sm text-black/60 mb-4">
                Ordering is via WhatsApp only — no cart, no online payment.
              </p>
              <WhatsAppOrderButton
                whatsappNumber={settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber}
                productName="General Inquiry"
                price={0}
                size={""}
                color={""}
                quantity={1}
                productUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/contact`}
                label="Message on WhatsApp"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
