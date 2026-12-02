"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ShoppingBag,
  Upload,
  Settings,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/pvr/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/pvr/products", label: "Products", icon: ShoppingBag },
  { href: "/pvr/import", label: "Import / Export", icon: Upload },
  { href: "/pvr/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ horizontal = false }: { horizontal?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        horizontal ? "flex gap-1 overflow-x-auto" : "flex-1 space-y-1 px-4 py-2"
      )}
      aria-label="Admin navigation"
    >
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors whitespace-nowrap",
              active
                ? "bg-black text-white"
                : "text-black/70 hover:bg-black/5 hover:text-black"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
      <Link
        href="/en"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-black/70 transition-colors hover:bg-black/5 hover:text-black whitespace-nowrap",
          horizontal ? "" : "mt-4 border-t border-black/10 pt-4"
        )}
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <span>View Store</span>
      </Link>
    </nav>
  );
}
