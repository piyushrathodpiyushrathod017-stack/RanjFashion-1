import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = {
  title: "Admin Login",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session?.user) redirect("/pvr/dashboard");
  return <LoginForm />;
}
