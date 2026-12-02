"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const [pending, setPending] = React.useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setPending(true);
    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (result?.error) {
        toast.error("Invalid email or password");
        return;
      }
      toast.success("Signed in");
      window.location.href = "/pvr/dashboard";
    } catch {
      toast.error("Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-beige px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="font-heading text-3xl font-bold tracking-tight">
            RANJFASHION
          </span>
          <p className="mt-2 text-sm text-black/50">Admin sign in</p>
        </div>

        <div className="rounded-lg border border-black/10 bg-white p-8 shadow-sm">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-black/70"
              >
                Email
              </label>
              <input
                id="admin-email"
                {...form.register("email")}
                type="email"
                autoComplete="username"
                placeholder="admin@ranjfashion.in"
                className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50"
              />
              {form.formState.errors.email && (
                <p className="text-xs text-red-700">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-black/70"
              >
                Password
              </label>
              <input
                id="admin-password"
                {...form.register("password")}
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-md border border-black/20 bg-white px-4 py-3 text-black focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50"
              />
              {form.formState.errors.password && (
                <p className="text-xs text-red-700">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <Button
              variant="default"
              size="lg"
              type="submit"
              disabled={pending}
              className="w-full"
              style={{ minHeight: 52 }}
            >
              {pending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-black/50">
          Single administrator. Contact the store owner for access.
        </p>
      </div>
    </div>
  );
}
