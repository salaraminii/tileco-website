"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";
import { trackEvent } from "../lib/analytics";

export type SiteLocale = "en" | "sv";

export function localizedPathname(pathname: string, locale: SiteLocale) {
  if (/^\/(en|sv)(?=\/|$)/.test(pathname)) {
    return pathname.replace(/^\/(en|sv)(?=\/|$)/, `/${locale}`);
  }

  return `/${locale}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  locale: SiteLocale;
};

export function LocaleLink({ locale, ...props }: LocaleLinkProps) {
  const pathname = usePathname() || `/${locale}`;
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

  const query = searchParams.toString();
  const urlSuffix = `${query ? `?${query}` : ""}${hash}`;

  const currentLocale = pathname.startsWith("/sv") ? "sv" : "en";
  const handleClick: ComponentProps<typeof Link>["onClick"] = (event) => { trackEvent("language_changed", { locale: currentLocale, page: pathname, cta_location: "locale_switcher" }); props.onClick?.(event); };
  return <Link {...props} href={`${localizedPathname(pathname, locale)}${urlSuffix}`} onClick={handleClick} />;
}
