import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // English is the default public locale. Keep historic /en links working,
  // while ensuring crawlers and visitors land on the canonical URL.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const destination = request.nextUrl.clone();
    destination.pathname = pathname === "/en" ? "/" : pathname.slice(3);
    return NextResponse.redirect(destination, 308);
  }

  // The private admin area is a root App Router route, not a public locale route.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  const isSwedish = pathname === "/sv" || pathname.startsWith("/sv/");
  requestHeaders.set("x-site-locale", isSwedish ? "sv" : "en");

  if (!isSwedish) {
    const internalUrl = request.nextUrl.clone();
    internalUrl.pathname = `/en${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(internalUrl, { request: { headers: requestHeaders } });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"] };
