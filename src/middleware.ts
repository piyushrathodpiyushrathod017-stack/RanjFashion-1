import createNextIntlMiddleware from "next-intl/middleware";
import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

const intlMiddleware = createNextIntlMiddleware({
  locales: ["en", "gu", "hi"],
  defaultLocale: "en",
  localePrefix: "always",
});

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdmin = pathname === "/pvr" || pathname.startsWith("/pvr/");
  const isApi = pathname.startsWith("/api");

  // Public routes: next-intl handles locale prefix (e.g. / -> /en/).
  if (!isAdmin && !isApi) {
    return intlMiddleware(req);
  }

  // Admin routes (/pvr/*): session protection.
  if (isAdmin) {
    const session = await auth();
    if (!session?.user) {
      if (pathname !== "/pvr") {
        return NextResponse.redirect(new URL("/pvr", req.url));
      }
      return NextResponse.next();
    }
    if (pathname === "/pvr") {
      return NextResponse.redirect(new URL("/pvr/dashboard", req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js)$).*)",
  ],
};
