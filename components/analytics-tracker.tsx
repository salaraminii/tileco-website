"use client";

import { useEffect } from "react";
import { trackEvent } from "../lib/analytics";

export function ProductViewTracker({ locale, product }: { locale: "en" | "sv"; product: string }) {
  useEffect(() => { trackEvent("product_viewed", { locale, page: window.location.pathname, product }); }, [locale, product]);
  return null;
}
