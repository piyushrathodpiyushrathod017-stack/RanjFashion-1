import Link from "next/link";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <Link
      href="/pvr/logout"
      prefetch={false}
      className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-black/70 transition-colors hover:bg-black/5 hover:text-black"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>Logout</span>
    </Link>
  );
}
