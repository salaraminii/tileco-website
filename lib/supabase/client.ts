"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { AdminDatabase } from "../../types/admin";

/** Creates a browser-safe Supabase client using only the public anon key. */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  return createBrowserClient<AdminDatabase>(url, anonKey);
}
