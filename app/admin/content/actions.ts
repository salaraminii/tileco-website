"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { requireAdmin } from "../../../lib/admin/auth";
import { isContentKey, type ContentKey } from "../../../lib/admin/content";
import { revalidateContentBlock } from "../../../lib/cms/revalidate";

const text = (data: FormData, name: string) => {
  const value = String(data.get(name) ?? "").trim();
  return value || null;
};

const publicPaths: Record<ContentKey, Record<"en" | "sv", string>> = {
  "homepage.hero": { en: "/", sv: "/sv" },
  "homepage.professional-buyers": { en: "/", sv: "/sv" },
  "homepage.architectural-inspiration": { en: "/", sv: "/sv" },
  "homepage.purchasing-process": { en: "/", sv: "/sv" },
  "homepage.final-cta": { en: "/", sv: "/sv" },
  "about.intro": { en: "/about", sv: "/sv/about" },
  "buyers.intro": { en: "/buyers", sv: "/sv/buyers" },
  "contact.intro": { en: "/contact", sv: "/sv/contact" },
};

export async function saveContentBlock(key: string, locale: "en" | "sv", data: FormData) {
  await requireAdmin();
  if (!isContentKey(key) || (locale !== "en" && locale !== "sv")) redirect("/admin/content");
  const payload = { key, locale, eyebrow: text(data, "eyebrow"), heading: text(data, "heading"), body: text(data, "body"), cta_label: text(data, "cta_label"), cta_url: text(data, "cta_url"), image_url: text(data, "image_url") };
  const { error } = await (await createClient()).from("content_blocks").upsert(payload, { onConflict: "key,locale" });
  if (error) redirect(`/admin/content/${encodeURIComponent(key)}?locale=${locale}&error=We+could+not+save+this+content+block`);
  revalidateContentBlock(key, locale, [publicPaths[key][locale]]);
  redirect(`/admin/content/${encodeURIComponent(key)}?locale=${locale}&saved=1`);
}
