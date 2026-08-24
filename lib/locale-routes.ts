export type SiteLocale = "en" | "sv";

/** Returns the public URL for a locale. English intentionally has no prefix. */
export function localePath(locale: SiteLocale, path = "/") {
  const withoutLocale = path.replace(/^\/(?:en|sv)(?=\/|$)/, "") || "/";
  const normalizedPath = withoutLocale.startsWith("/") ? withoutLocale : `/${withoutLocale}`;

  return locale === "sv" ? `/sv${normalizedPath === "/" ? "" : normalizedPath}` : normalizedPath;
}

/** Replaces only a leading locale segment, retaining deeper route segments. */
export function localizedPathname(pathname: string, locale: SiteLocale) {
  return localePath(locale, pathname);
}
