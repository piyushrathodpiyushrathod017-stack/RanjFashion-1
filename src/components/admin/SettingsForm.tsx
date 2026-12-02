"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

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

interface SettingsFormProps {
  initial: SettingsValues;
}

export function SettingsForm({ initial }: SettingsFormProps) {
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initial,
  });

  async function onSubmit(values: SettingsValues) {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      toast.success("Settings saved");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save settings");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-heading font-semibold mb-4">
          Store Information
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField {...form.register("store_name")} label="Store Name" required />
          <TextField {...form.register("whatsapp_number")} label="WhatsApp Number" required />
          <TextField {...form.register("store_email")} label="Email" type="email" required />
          <TextField
            {...form.register("default_language")}
            label="Default Language (en/gu/hi)"
            required
          />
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
  );
}

function TextField(props: {
  label: string;
  required?: boolean;
  type?: string;
  as?: "textarea";
  rows?: number;
  [key: string]: unknown;
}) {
  const { label, required, type = "text", as, ...rest } = props;
  const Comp = as === "textarea" ? "textarea" : "input";
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/70">
        {label}{required ? " *" : ""}
      </label>
      <Comp
        {...(rest as Record<string, unknown>)}
        type={as === "textarea" ? undefined : type}
        className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black"
      />
    </div>
  );
}
