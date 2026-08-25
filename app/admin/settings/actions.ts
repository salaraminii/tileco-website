"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { requireAdmin } from "../../../lib/admin/auth";
import { revalidateWebsiteSettingsPublicContent } from "../../../lib/cms/revalidate";

const text = (data: FormData, name: string) => { const value = String(data.get(name) ?? "").trim(); return value || null; };
export async function saveWebsiteSettings(data: FormData) {
  await requireAdmin();
  const payload = { singleton: true, company_name: text(data, "company_name"), company_email: text(data, "company_email"), company_phone: text(data, "company_phone"), linkedin_url: text(data, "linkedin_url"), instagram_url: text(data, "instagram_url"), facebook_url: text(data, "facebook_url"), default_meta_title: text(data, "default_meta_title"), default_meta_description: text(data, "default_meta_description") };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("website_settings").select("id").eq("singleton", true).maybeSingle();
  const { error } = existing ? await supabase.from("website_settings").update(payload).eq("id", existing.id) : await supabase.from("website_settings").insert(payload);
  if (error) redirect(`/admin/settings?error=We+could+not+save+website+settings`);
  revalidateWebsiteSettingsPublicContent(); redirect("/admin/settings?saved=1");
}
