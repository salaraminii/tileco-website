import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { AdminDatabase } from "../../types/admin";

/**
 * Server-only client for narrowly scoped maintenance tasks.
 * Never import this module from a Client Component or expose its key to users.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Missing server-only Supabase service environment variables.");
  }

  return createClient<AdminDatabase>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
