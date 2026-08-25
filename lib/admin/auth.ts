import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";

export type AdminIdentity = {
  id: string;
  email: string | null;
  role: "admin" | "editor";
};

/** Enforces authentication and an explicit TileCo admin_users membership server-side. */
export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;

  if (claimsError || !userId) return null;

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (membershipError || !membership || (membership.role !== "admin" && membership.role !== "editor")) return null;

  return { id: userId, email: typeof claims?.email === "string" ? claims.email : null, role: membership.role };
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getAdminIdentity();
  if (!admin) redirect("/admin/login");
  return admin;
}
