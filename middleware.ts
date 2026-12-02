import { NextRequest, NextResponse } from "next/server";
import createNextIntlMiddleware from "next-intl/middleware";

const intlMiddleware = createNextIntlMiddleware({
  locales: ["en", "gu", "hi"],
  defaultLocale: "en",
  localePrefix: "always",
});

// NextAuth session cookie names: dev and secure/production variants.
const SESSION_COOKIES = ["next-auth.session-token", "__Secure-next-auth.session-token"];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdmin = pathname === "/pvr" || pathname.startsWith("/pvr/");
  const isApi = pathname.startsWith("/api");

  if (!isAdmin && !isApi) {
    return intlMiddleware(req);
  }

  if (isAdmin) {
    const hasSession = SESSION_COOKIES.some((name) => Boolean(req.cookies.get(name)?.value));
    if (!hasSession && pathname !== "/pvr") {
      const url = req.nextUrl.clone();
      url.pathname = "/pvr";
      url.search = "";
      return NextResponse.redirect(url);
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
