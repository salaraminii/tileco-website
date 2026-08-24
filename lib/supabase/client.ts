"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { AdminDatabase } from "../../types/admin";

/** Creates a browser-safe Supabase client using only the public publishable key. */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  return createBrowserClient<AdminDatabase>(url, publishableKey);
}
