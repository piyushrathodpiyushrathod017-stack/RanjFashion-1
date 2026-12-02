import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "../../globals.css";

export const metadata: Metadata = {
  title: {
    default: "Admin — RANJFASHION",
    template: "%s — RANJFASHION Admin",
  },
  description: "RANJFASHION administration panel.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F1EA",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}