import { getAdminStats, getRecentActivity } from "@/lib/admin";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { Plus, AlertCircle, Users, ShoppingBag } from "lucide-react";

export default async function DashboardPage() {
  const session = await getSession();
  const user = session?.user as { email?: string } | null;
  const stats = await getAdminStats();
  const recent = await getRecentActivity();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Dashboard</h1>
        <p className="text-black/60">Store overview and activity.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <StatCard
          title="Products"
          value={stats.productCount}
          icon={<ShoppingBag className="w-5 h-5" />}
          subtitle="Total in catalogue"
        />
        <StatCard
          title="Active"
          value={stats.activeCount}
          icon={<Users className="w-5 h-5" />}
          subtitle="Visible on storefront"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStockCount}
          icon={<AlertCircle className="w-5 h-5" />}
          subtitle="Variants at or below zero"
          tone="warning"
        />
        <StatCard
          title="Categories"
          value={stats.categoryCount}
          icon={<Plus className="w-5 h-5" />}
          subtitle="Men's, Women's, Kids, Inner"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-heading font-semibold mb-4">
              Recent Activity
            </h2>
            <div className="space-y-4">
              {recent.length > 0 ? (
                recent.map((p) => (
                  <div
                    key={p.id}
                    className="flex justify-between items-start border-b pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{p.nameEn}</p>
                      <p className="text-xs text-black/50">
                        {p.category.nameEn} &bull; SKU {p.sku}
                      </p>
                    </div>
                    <span className="text-xs text-black/50">
                      Updated {relativeTime(p.updatedAt)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-black/50">No recent activity.</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-heading font-semibold mb-4">
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                href="/pvr/products/add"
                className="inline-flex h-11 w-full items-center justify-center rounded-md bg-black px-8 font-medium text-white transition-colors hover:bg-black/90"
              >
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> Add Product
              </Link>
              <Link
                href="/pvr/products"
                className="inline-flex h-11 w-full items-center justify-center rounded-md border border-black px-8 font-medium text-black transition-colors hover:bg-black/5"
              >
                Manage Products
              </Link>
              <Link
                href="/pvr/settings"
                className="inline-flex h-11 w-full items-center justify-center rounded-md border border-black px-8 font-medium text-black transition-colors hover:bg-black/5"
              >
                Store Settings
              </Link>
            </div>
            {user && (
              <div className="mt-6 pt-6 border-t border-black/10">
                <p className="text-xs text-black/50 mb-2">Signed in as</p>
                <p className="text-sm font-medium">{user.email}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard(props: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  subtitle: string;
  tone?: "warning";
}) {
  const { title, value, icon, subtitle, tone } = props;
  return (
    <div className={`rounded-lg border border-black/10 bg-white p-6 shadow-sm ${tone === "warning" ? "border-amber-100 bg-amber-50" : ""}`}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-black/50">
            {title}
          </h3>
          <p className="text-3xl font-heading font-bold">{value}</p>
          <p className="text-xs text-black/50 mt-1">{subtitle}</p>
        </div>
        <div className="p-2 rounded-md bg-black/5">{icon}</div>
      </div>
    </div>
  );
}

function relativeTime(date: Date): string {
  const seconds = (Date.now() - new Date(date).getTime()) / 1000;
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
