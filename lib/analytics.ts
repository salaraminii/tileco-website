"use client";

import { track } from "@vercel/analytics";
import type { AnalyticsEvent, AnalyticsMetadata } from "../types/analytics";

/** Sends anonymous, allow-listed behavioural metadata only. Never pass form values or PII. */
export function trackEvent(event: AnalyticsEvent, metadata: AnalyticsMetadata = {}) {
  try {
    track(event, metadata);
  } catch {
    // Analytics must never interrupt a buyer action or page navigation.
  }
}
