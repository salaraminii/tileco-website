import "server-only";

import { createClient } from "../supabase/server";
import { requireAdmin } from "./auth";
import type { TeamMemberRow, WebsiteSettingsRow } from "../../types/admin";

export type AdminTeamMember = TeamMemberRow & { previewUrl: string | null };

async function signedTeamImage(member: TeamMemberRow, supabase: Awaited<ReturnType<typeof createClient>>) {
  if (!member.image_url?.startsWith("team/")) return member.image_url;
  const { data } = await supabase.storage.from("team-images").createSignedUrl(member.image_url, 900);
  return data?.signedUrl ?? null;
}

export async function getAdminTeam(): Promise<AdminTeamMember[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("team_members").select("*").order("sort_order").order("name");
  if (error) throw new Error("Unable to load team members.");
  return Promise.all(data.map(async (member) => ({ ...member, previewUrl: await signedTeamImage(member, supabase) })));
}

export async function getAdminTeamMember(id: string): Promise<AdminTeamMember | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("team_members").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return { ...data, previewUrl: await signedTeamImage(data, supabase) };
}

export async function getWebsiteSettings(): Promise<WebsiteSettingsRow | null> {
  await requireAdmin();
  const { data, error } = await (await createClient()).from("website_settings").select("*").eq("singleton", true).maybeSingle();
  if (error) throw new Error("Unable to load website settings.");
  return data;
}
