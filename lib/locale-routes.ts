export type SiteLocale = "en" | "sv";

export const localizedGuideRoutes: Record<string, string> = {
  "/guides": "/sv/guider",
  "/guides/porcelain-tiles-for-projects": "/sv/guider/granitkeramik-for-projekt",
  "/guides/tile-specification-checklist": "/sv/guider/checklista-for-kakelspecifikation",
  "/guides/large-format-tiles": "/sv/guider/storformatsplattor",
  "/guides/tile-finishes": "/sv/guider/ytbehandlingar",
  "/guides/project-tile-sourcing-sweden": "/sv/guider/projektsourcing-av-plattor",
  "/guides/tiles-for-hospitality-projects": "/sv/guider/plattor-for-hotellprojekt",
  "/guides/contractor-tile-coordination": "/sv/guider/samordning-av-plattor",
  "/guides/outdoor-porcelain-projects": "/sv/guider/granitkeramik-for-utomhusprojekt",
  "/guides/commercial-interior-tile-planning": "/sv/guider/planering-av-plattor-for-kommersiella-interiorer",
  "/guides/architect-tile-specification-workflow": "/sv/guider/arkitektens-arbetsflode-for-kakelspecifikation",
};
const reverseLocalizedGuideRoutes = Object.fromEntries(Object.entries(localizedGuideRoutes).map(([en, sv]) => [sv, en]));

/** Returns the public URL for a locale. English intentionally has no prefix. */
export function localePath(locale: SiteLocale, path = "/") {
  const withoutLocale = path.replace(/^\/(?:en|sv)(?=\/|$)/, "") || "/";
  const normalizedPath = withoutLocale.startsWith("/") ? withoutLocale : `/${withoutLocale}`;

  if (locale === "sv" && localizedGuideRoutes[normalizedPath]) return localizedGuideRoutes[normalizedPath];
  return locale === "sv" ? `/sv${normalizedPath === "/" ? "" : normalizedPath}` : normalizedPath;
}

/** Replaces only a leading locale segment, retaining deeper route segments. */
export function localizedPathname(pathname: string, locale: SiteLocale) {
  const cleanPath = pathname || "/";
  if (locale === "sv" && localizedGuideRoutes[cleanPath]) return localizedGuideRoutes[cleanPath];
  if (locale === "en" && reverseLocalizedGuideRoutes[cleanPath]) return reverseLocalizedGuideRoutes[cleanPath];
  return localePath(locale, cleanPath);
}
