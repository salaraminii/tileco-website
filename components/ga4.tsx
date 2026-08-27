"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { trackEvent } from "../lib/analytics";

export function GoogleAnalytics({ measurementId }: { measurementId?: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    if (!measurementId || typeof window === "undefined" || !window.gtag) return;
    try { if (window.__tilecoAnalyticsConsent !== "granted" && window.localStorage.getItem("tileco_analytics_consent") !== "granted") return; } catch { return; }
    window.gtag("event", "page_view", { page_path: `${pathname}${searchParams.toString() ? `?${searchParams}` : ""}` });
  }, [measurementId, pathname, searchParams]);
  if (!measurementId) return null;
  return <><Script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} /><Script id="tileco-ga4">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${measurementId}',{send_page_view:false});`}</Script></>;
}
