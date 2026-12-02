"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getAdminSettings, updateSettings } from "@/lib/admin";

const settingsSchema = z.object({
  store_name: z.string().min(1),
  store_tagline: z.string().min(1),
  whatsapp_number: z.string().min(1),
  store_email: z.string().email(),
  store_address: z.string().min(1),
  store_hours: z.string().min(1),
  store_description: z.string().min(1),
  default_language: z.string().min(1),
  instagram_url: z.string().optional().or(z.literal("")),
  facebook_url: z.string().optional().or(z.literal("")),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export default async function SettingsPage() {
  const settings = await getAdminSettings();
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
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
    },
  });

  async function onSubmit(values: SettingsValues) {
    try {
      await updateSettings(values);
      toast.success("Settings saved");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save settings");
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-heading font-bold mb-6">Store Settings</h1>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-heading font-semibold mb-4">Store Information</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField {...form.register("store_name")} label="Store Name" required />
            <TextField {...form.register("whatsapp_number")} label="WhatsApp Number" required />
            <TextField {...form.register("store_email")} label="Email" type="email" required />
            <TextField {...form.register("default_language")} label="Default Language (en/gu/hi)" required />
          </div>
          <TextField
            {...form.register("store_address")}
            label="Store Address"
            rows={2}
            as="textarea"
            required
          />
          <TextField {...form.register("store_hours")} label="Store Hours" required />
          <TextField
            {...form.register("store_description")}
            label="Store Description"
            rows={3}
            as="textarea"
            required
          />
        </div>

        <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-heading font-semibold mb-4">Social Media</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField {...form.register("instagram_url")} label="Instagram URL" />
            <TextField {...form.register("facebook_url")} label="Facebook URL" />
          </div>
        </div>

        <Button variant="default" size="lg" className="w-48">
          Save Changes
        </Button>
      </form>
    </div>
  );
}

function TextField({
  label,
  required,
  type,
  as,
  rows,
  ...props
}: {
  label: string;
  required?: boolean;
  type?: string;
  as?: "textarea";
  rows?: number;
  [key: string]: any;
}) {
  const Comp = as === "textarea" ? "textarea" : "input";
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
        {label}{required ? " *" : ""}
      </label>
      <Comp
        {...props}
        type={as === "textarea" ? undefined : type}
        rows={rows}
        className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black"
      />
    </div>
  );
}
