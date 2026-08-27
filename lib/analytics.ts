"use client";

import { track } from "@vercel/analytics";
import type { AnalyticsEvent, AnalyticsMetadata } from "../types/analytics";

declare global { interface Window { gtag?: (...args: unknown[]) => void; __tilecoAnalyticsConsent?: "granted" | "denied"; } }

const eventMap: Partial<Record<AnalyticsEvent, AnalyticsEvent>> = { quote_started: "request_pricing_click", sample_requested: "request_sample_click", quote_success: "rfq_submit_success", quote_error: "rfq_submit_error", product_viewed: "product_view" };
const allowedKeys = new Set<keyof AnalyticsMetadata>(["locale", "page", "product", "collection", "application", "cta_location", "form_type", "product_slug", "product_name", "variant", "size", "inquiry_type", "project_type", "timeframe", "error_category", "family", "size_filter", "colour_filter", "application_filter", "surface_filter", "indoor_outdoor_filter", "result_count"]);

function hasConsent() {
  if (typeof window === "undefined") return false;
  if (window.__tilecoAnalyticsConsent === "granted") return true;
  try { return window.localStorage.getItem("tileco_analytics_consent") === "granted"; } catch { return false; }
}

/** Sends anonymous, allow-listed behavioural metadata only. Never pass form values or PII. */
export function trackEvent(event: AnalyticsEvent, metadata: AnalyticsMetadata = {}) {
  try {
    track(event, metadata);
    if (!hasConsent() || !window.gtag) return;
    const safe: Record<string, string | number> = {};
    for (const [key, value] of Object.entries(metadata)) if (allowedKeys.has(key as keyof AnalyticsMetadata) && (typeof value === "string" || typeof value === "number")) safe[key] = value;
    const mapped = eventMap[event] ?? event;
    window.gtag("event", mapped, safe);
  } catch {
    // Analytics must never interrupt a buyer action or page navigation.
  }
}
