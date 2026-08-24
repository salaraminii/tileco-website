import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { AdminDatabase } from "../../types/admin";

/** Creates a cookie-aware client for Server Components, Server Actions, and Route Handlers. */
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  const cookieStore = await cookies();

  return createServerClient<AdminDatabase>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot always write cookies. A future admin auth
          // middleware will refresh sessions and persist any updated cookies.
        }
      },
    },
  });
}
