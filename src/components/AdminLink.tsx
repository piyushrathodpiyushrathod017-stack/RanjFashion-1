"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export function AdminLink() {
  const { data: session } = useSession();
  if (!session?.user) return null;
  return (
    <Link
      href="/pvr/dashboard"
      className="text-xs font-medium underline underline-offset-4 hover:text-black/70 transition-colors"
    >
      Admin
    </Link>
  );
}
