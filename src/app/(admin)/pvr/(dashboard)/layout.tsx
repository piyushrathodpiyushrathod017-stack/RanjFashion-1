import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/admin/LogoutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/pvr");

  const user = session.user as { email?: string | null };

  return (
    <div className="flex min-h-screen bg-beige">
      <aside className="hidden w-64 flex-col border-r border-black/10 bg-white lg:flex">
        <div className="px-6 py-8">
          <Link href="/pvr/dashboard" className="font-heading text-lg font-bold tracking-tight">
            RANJFASHION
          </Link>
          <p className="mt-1 text-xs text-black/50">Admin Panel</p>
        </div>
        <AdminNav />
        <div className="border-t border-black/10 p-4">
          <LogoutButton />
          {user?.email && (
            <p className="mt-3 truncate text-xs text-black/50">{user.email}</p>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-black/10 bg-white px-4 py-3 lg:hidden">
          <div className="mb-2 flex items-center justify-between">
            <Link href="/pvr/dashboard" className="font-heading text-base font-bold tracking-tight">
              RANJFASHION
            </Link>
            <LogoutButton />
          </div>
          <AdminNav horizontal />
        </header>
        <div className="p-4 sm:p-6 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
