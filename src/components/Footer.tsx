import Link from "next/link";
import { getPublicSettings } from "@/lib/data";


export async function Footer() {
  const settings = await getPublicSettings();

  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="container-custom px-4 py-12 md:px-0 lg:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12 mb-12">
          <div className="col-span-2 md:col-span-auto">
            <span className={["font-heading", "text-lg font-bold tracking-tight"].join(" ")}>
              RANJFASHION
            </span>
            <p className="mt-3 text-sm text-black/60 leading-relaxed">
              {settings.store_description || "Premium home-based clothing from Palitana, Gujarat."}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Navigation</h3>
            <ul className="space-y-2 text-sm text-black/70">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li><Link href="/products" className="hover:underline">Products</Link></li>
              <li><Link href="/about" className="hover:underline">About</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2">
                <span className="text-black/50 mt-0.5">ⓘ</span>
                {settings.store_address}
              </li>
              <li>
                <a
                  href={`https://wa.me/${(settings.whatsapp_number ?? "").replace(/\D/g, "")}`}
                  className="hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp: {settings.whatsapp_number}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.store_email}`} className="hover:underline">
                  {settings.store_email}
                </a>
              </li>
              <li>{settings.store_hours}</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Follow us</h3>
            <div className="flex gap-4">
              <a href="#" className="text-sm text-black hover:underline" aria-label="Instagram">Instagram</a>
              <a href="#" className="text-sm text-black hover:underline" aria-label="Facebook">Facebook</a>
            </div>
          </div>
        </div>

        <div className="border-t border-black/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-black/50">
          <span>RanjFashion © {new Date().getFullYear()}</span>
          <span>WhatsApp ordering only · No online payment</span>
        </div>
      </div>
    </footer>
  );
}
