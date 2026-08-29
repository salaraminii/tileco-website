"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const CONSENT_KEY = "tileco_analytics_consent";

function readConsent() {
  if (typeof window === "undefined") return false;
  if (window.__tilecoAnalyticsConsent === "granted") return true;
  try { return window.localStorage.getItem(CONSENT_KEY) === "granted"; } catch { return false; }
}

export function GoogleAnalytics({ measurementId }: { measurementId?: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [consented, setConsented] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const lastPageView = useRef<string | null>(null);

  useEffect(() => {
    if (!measurementId) return;
    const refresh = () => {
      const next = readConsent();
      setConsented(next);
      if (!next) {
        setLoaded(false);
        lastPageView.current = null;
      }
    };
    refresh();
    const onStorage = (event: StorageEvent) => { if (event.key === CONSENT_KEY) refresh(); };
    const onConsentChange = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("tileco:analytics-consent", onConsentChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("tileco:analytics-consent", onConsentChange);
    };
  }, [measurementId]);

  useEffect(() => {
    if (!measurementId || !consented || !loaded || !window.gtag) return;
    const pagePath = `${pathname}${searchParams.toString() ? `?${searchParams}` : ""}`;
    if (lastPageView.current === pagePath) return;
    lastPageView.current = pagePath;
    window.gtag("event", "page_view", { page_path: pagePath });
  }, [consented, loaded, measurementId, pathname, searchParams]);

  if (!measurementId || !consented) return null;
  return <><Script async id="tileco-ga4-src" onLoad={() => setLoaded(true)} src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} /><Script id="tileco-ga4">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${measurementId}',{send_page_view:false});`}</Script></>;
}
