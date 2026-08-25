"use server";

import sharp from "sharp";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../../../lib/supabase/server";
import { requireAdmin } from "../../../lib/admin/auth";

const MAX_TEAM_IMAGE_BYTES = 10 * 1024 * 1024;
const teamImageMimeTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);
const text = (data: FormData, name: string) => { const value = String(data.get(name) ?? "").trim(); return value || null; };
const numeric = (data: FormData, name: string) => { const value = text(data, name); if (value === null) return 0; const parsed = Number(value); return Number.isFinite(parsed) ? parsed : 0; };
function teamPayload(data: FormData) { const name = text(data, "name"); if (!name) throw new Error("Name is required."); return { name, position_en: text(data, "position_en"), position_sv: text(data, "position_sv"), email: text(data, "email"), phone: text(data, "phone"), active: data.get("active") === "on", sort_order: numeric(data, "sort_order") }; }

export async function createTeamMember(data: FormData) {
  await requireAdmin();
  const { data: member, error } = await (await createClient()).from("team_members").insert(teamPayload(data)).select("id").single();
  if (error) redirect(`/admin/team/new?error=${encodeURIComponent("We could not create this team member.")}`);
  revalidatePath("/admin/team"); redirect(`/admin/team/${member.id}?saved=created`);
}
export async function updateTeamMember(id: string, data: FormData) {
  await requireAdmin();
  const { error } = await (await createClient()).from("team_members").update(teamPayload(data)).eq("id", id);
  if (error) redirect(`/admin/team/${id}?error=We+could+not+save+this+team+member`);
  revalidatePath("/admin/team"); revalidatePath(`/admin/team/${id}`); redirect(`/admin/team/${id}?saved=updated`);
}
export async function uploadTeamImage(id: string, data: FormData) {
  await requireAdmin();
  const file = data.get("file");
  if (!(file instanceof File) || !teamImageMimeTypes.has(file.type) || file.size === 0 || file.size > MAX_TEAM_IMAGE_BYTES) redirect(`/admin/team/${id}?error=Choose+a+JPEG%2C+PNG%2C+or+WebP+image+under+10+MB`);
  try { await sharp(Buffer.from(await file.arrayBuffer())).metadata(); } catch { redirect(`/admin/team/${id}?error=The+selected+file+is+not+a+valid+image`); }
  const extension = teamImageMimeTypes.get(file.type)!;
  const safeName = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "portrait";
  const storagePath = `team/${id}/${crypto.randomUUID()}-${safeName}.${extension}`;
  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage.from("team-images").upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) redirect(`/admin/team/${id}?error=Image+upload+failed`);
  const { data: previous, error } = await supabase.from("team_members").update({ image_url: storagePath }).eq("id", id).select("image_url").single();
  if (error) { await supabase.storage.from("team-images").remove([storagePath]); redirect(`/admin/team/${id}?error=Image+record+could+not+be+saved`); }
  // Replacement deliberately preserves the old asset; removal is an explicit action.
  void previous;
  revalidatePath("/admin/team"); revalidatePath(`/admin/team/${id}`);
}
export async function removeTeamImage(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: member } = await supabase.from("team_members").select("image_url").eq("id", id).maybeSingle();
  await supabase.from("team_members").update({ image_url: null }).eq("id", id);
  if (member?.image_url?.startsWith(`team/${id}/`)) {
    const { count } = await supabase.from("team_members").select("id", { count: "exact", head: true }).eq("image_url", member.image_url);
    if (count === 0) await supabase.storage.from("team-images").remove([member.image_url]);
  }
  revalidatePath("/admin/team"); revalidatePath(`/admin/team/${id}`);
}
export async function deleteTeamMember(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: member } = await supabase.from("team_members").select("image_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) redirect(`/admin/team/${id}?error=This+team+member+could+not+be+deleted`);
  if (member?.image_url?.startsWith(`team/${id}/`)) {
    const { count } = await supabase.from("team_members").select("id", { count: "exact", head: true }).eq("image_url", member.image_url);
    if (count === 0) await supabase.storage.from("team-images").remove([member.image_url]);
  }
  revalidatePath("/admin/team"); redirect("/admin/team?deleted=1");
}
