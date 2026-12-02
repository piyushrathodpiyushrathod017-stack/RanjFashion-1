import { getAdminSettings } from "@/lib/admin";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function SettingsPage() {
  const settings = await getAdminSettings();

  const initial = {
    store_name: settings.store_name ?? "RANJFASHION",
    store_tagline: settings.store_tagline ?? "Style That Defines You.",
    whatsapp_number: settings.whatsapp_number ?? "+91 6353243596",
    store_email: settings.store_email ?? "ranjfashion1111@gmail.com",
    store_address: settings.store_address ?? "",
    store_hours: settings.store_hours ?? "",
    store_description: settings.store_description ?? "",
    default_language: settings.default_language ?? "en",
    instagram_url: settings.instagram_url ?? "",
    facebook_url: settings.facebook_url ?? "",
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-heading font-bold mb-6">Store Settings</h1>
      <SettingsForm initial={initial} />
    </div>
  );
}
