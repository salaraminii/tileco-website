import { createClient } from "@supabase/supabase-js";
import type { AdminDatabase } from "../../types/admin";

/**
 * Privileged Supabase client construction shared by server-only Next.js code and
 * the local maintenance CLI. Never import this module from browser code.
 */
export function createServiceClientCore() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Missing server-only Supabase service environment variables.");
  }

  return createClient<AdminDatabase>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
