import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { AdminDatabase } from "../../types/admin";

/**
 * Server-only client for narrowly scoped maintenance tasks.
 * Never import this module from a Client Component or expose its key to users.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Missing server-only Supabase service environment variables.");
  }

  return createClient<AdminDatabase>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
