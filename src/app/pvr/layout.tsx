import Link from "next/link";
import { getSession } from "@/lib/session";
import { signOut } from "next-auth/react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const user = session?.user as { email?: string } | null;

  return (
    <div className="flex min-h-screen bg-beige">
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-black/10 bg-white">
        <div className="px-6 py-8">
          <span className={["font-heading", "text-lg font-bold tracking-tight"].join(" ")}>
            RANJFASHION
          </span>
          <p className="text-xs text-black/50 mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 px-4 py-2 space-y-1">
          <NavItem href="/pvr/dashboard" label="Dashboard" icon="layout-grid" />
          <NavItem href="/pvr/products" label="Products" icon="shopping-bag" />
          <NavItem href="/pvr/import" label="Import / Export" icon="upload" />
          <NavItem href="/pvr/settings" label="Settings" icon="sliders" />
        </nav>
        <div className="p-4 border-t border-black/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void signOut({ callbackUrl: "/pvr" });
            }}
            className="w-full"
          >
            <button
              type="submit"
              className="w-full text-left px-3 py-2 text-sm text-black rounded-md hover:bg-black/5 transition-colors flex items-center gap-2"
            >
              <span className="w-5 h-5">&#10006;</span>
              Logout
            </button>
          </form>
          {user && (
            <p className="text-xs text-black/50 mt-3">{user.email}</p>
          )}
        </div>
      </aside>

      <div className="flex-1 p-6 lg:p-10">
        {children}
      </div>
    </div>
  );
}

function NavItem({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2.5 text-sm text-black/70 rounded-md hover:bg-black/5 hover:text-black transition-colors"
    >
      <span className="w-5 h-5 text-black/50">{iconToSvg(icon)}</span>
      <span>{label}</span>
    </Link>
  );
}

function iconToSvg(icon: string): React.ReactNode {
  const icons: Record<string, string> = {
    "layout-grid": '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="3" height="3"/><rect x="14" y="14" width="3" height="3"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    "shopping-bag": '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    upload: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    "sliders": '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="4"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="4"/></svg>',
  };
  return <span dangerouslySetInnerHTML={{ __html: icons[icon] ?? "" }} />;
}
