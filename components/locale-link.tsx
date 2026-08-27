"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";
import { trackEvent } from "../lib/analytics";
import { localizedPathname, type SiteLocale } from "../lib/locale-routes";

export type { SiteLocale } from "../lib/locale-routes";
export { localizedPathname } from "../lib/locale-routes";

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  locale: SiteLocale;
};

export function LocaleLink({ locale, ...props }: LocaleLinkProps) {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => {
      setHash(window.location.hash);
    };

    updateHash();
    window.addEventListener("hashchange", updateHash);
    window.addEventListener("popstate", updateHash);

    return () => {
      window.removeEventListener("hashchange", updateHash);
      window.removeEventListener("popstate", updateHash);
    };
  }, [pathname]);

  // The middleware uses this marker only for its internal English rewrite.
  // Never expose it in a public locale-switch URL, while preserving real
  // query parameters from the current page.
  const publicSearchParams = new URLSearchParams(searchParams.toString());
  publicSearchParams.delete("__tileco_locale");
  const query = publicSearchParams.toString();
  const urlSuffix = `${query ? `?${query}` : ""}${hash}`;

  const currentLocale = pathname.startsWith("/sv") ? "sv" : "en";
  const handleClick: ComponentProps<typeof Link>["onClick"] = (event) => { trackEvent("language_changed", { locale: currentLocale, page: pathname, cta_location: "locale_switcher" }); props.onClick?.(event); };
  return <Link {...props} href={`${localizedPathname(pathname, locale)}${urlSuffix}`} onClick={handleClick} />;
}
