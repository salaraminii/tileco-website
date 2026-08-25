import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { AdminDatabase } from "../../types/admin";

/**
 * RLS-safe client for server-rendered public reads. This intentionally never
 * receives the server-only Supabase secret key.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) throw new Error("Public CMS is not configured.");

  return createClient<AdminDatabase>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
