import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const legacyFalconRedirects: Record<string, string> = {
    "falcon-silver-80-160-cm": "falcon-white-80-160-cm",
    "falcon-gray-80-160-cm": "falcon-black-80-160-cm",
  };
  const falconMatch = pathname.match(/^\/(?:(en|sv)\/)?products\/(falcon-silver-80-160-cm|falcon-gray-80-160-cm)$/);
  if (falconMatch) {
    const destination = request.nextUrl.clone();
    destination.pathname = `${falconMatch[1] === "sv" ? "/sv" : ""}/products/${legacyFalconRedirects[falconMatch[2]]}`;
    return NextResponse.redirect(destination, 308);
  }

  // Keep the Swedish Guides namespace canonical. Only redirect known Swedish
  // guide slugs; unknown paths continue through normal routing and do not
  // create duplicate pages under /sv/guides.
  if (pathname === "/sv/guides") {
    const destination = request.nextUrl.clone();
    destination.pathname = "/sv/guider";
    return NextResponse.redirect(destination, 308);
  }
  const swedishGuideMatch = pathname.match(/^\/sv\/guides\/(granitkeramik-for-projekt|checklista-for-kakelspecifikation|storformatsplattor|ytbehandlingar|projektsourcing-av-plattor|plattor-for-hotellprojekt|samordning-av-plattor|granitkeramik-for-utomhusprojekt|planering-av-plattor-for-kommersiella-interiorer|arkitektens-arbetsflode-for-kakelspecifikation)$/);
  if (swedishGuideMatch) {
    const destination = request.nextUrl.clone();
    destination.pathname = `/sv/guider/${swedishGuideMatch[1]}`;
    return NextResponse.redirect(destination, 308);
  }

  // English is the default public locale. Keep historic /en links working,
  // while ensuring crawlers and visitors land on the canonical URL.
  // A default-English public route is internally rewritten to /en with this
  // marker. Redirect only a visitor's literal /en URL, never that rewrite.
  const internalEnglishRewrite = request.nextUrl.searchParams.get("__tileco_locale") === "en";
  if ((pathname === "/en" || pathname.startsWith("/en/")) && !internalEnglishRewrite) {
    const destination = request.nextUrl.clone();
    destination.pathname = pathname === "/en" ? "/" : pathname.slice(3);
    return NextResponse.redirect(destination, 308);
  }

  // The private admin area is a root App Router route, not a public locale route.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.next();
  }

  if (internalEnglishRewrite) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  const isSwedish = pathname === "/sv" || pathname.startsWith("/sv/");
  requestHeaders.set("x-site-locale", isSwedish ? "sv" : "en");

  if (!isSwedish) {
    const internalUrl = request.nextUrl.clone();
    internalUrl.pathname = `/en${pathname === "/" ? "" : pathname}`;
    internalUrl.searchParams.set("__tileco_locale", "en");
    return NextResponse.rewrite(internalUrl, { request: { headers: requestHeaders } });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"] };
