import { cookies } from "next/headers";
import { auth } from "@/auth";

export async function getSession() {
  return auth();
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("UNAUTHENTICATED");
  }
  return session.user as { id: string; email: string; name: string | null };
}

export async function getCookieStore() {
  return cookies();
}
