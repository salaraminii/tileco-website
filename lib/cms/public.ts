import "server-only";

import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "../supabase/service";
import { siteConfig } from "../../config/site";
import type { AdminDatabase, TeamMemberRow, WebsiteSettingsRow } from "../../types/admin";

export type PublicLocale = "en" | "sv";
export type PublicTeamMember = { name: string; position_en: string | null; position_sv: string | null; email: string | null; phone: string | null; imageUrl: string; crop: string };
export type PublicWebsiteSettings = { companyName: string; email: string | null; phone: string | null; linkedinUrl: string | null; instagramUrl: string | null; facebookUrl: string | null; defaultMetaTitle: string | null; defaultMetaDescription: string | null };

const fallbackTeam: PublicTeamMember[] = [
  { name: "Salar Amini", position_en: "Export & Business Development Manager", position_sv: "Export- & affärsutvecklingsansvarig", email: "salaramini1993@gmail.com", phone: "+467123456789", imageUrl: "/images/team/salar-amini.jpg", crop: "object-center origin-[50%_0%] scale-[1.35]" },
  { name: "Saman Amini", position_en: "Logistics & Supplier Relations Manager", position_sv: "Logistik- & leverantörsansvarig", email: "saman123@gmail.com", phone: "+98123456789", imageUrl: "/images/team/saman-amini.jpg", crop: "object-center origin-[50%_0%] scale-[1.45]" },
];

const fallbackSettings: PublicWebsiteSettings = { companyName: siteConfig.name, email: siteConfig.contacts.salar.email, phone: siteConfig.contacts.salar.phone, linkedinUrl: null, instagramUrl: null, facebookUrl: null, defaultMetaTitle: null, defaultMetaDescription: null };

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public CMS is not configured.");
  return createClient<AdminDatabase>(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
function safeUrl(value: string | null) { if (!value) return null; try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null; } catch { return null; } }
async function publicTeamImage(member: Pick<TeamMemberRow, "image_url">) {
  if (!member.image_url) return null;
  if (member.image_url.startsWith("/images/")) return member.image_url;
  if (!member.image_url.startsWith("team/")) return null;
  try { const { data } = await createServiceClient().storage.from("team-images").createSignedUrl(member.image_url, 900); return data?.signedUrl ?? null; } catch { return null; }
}

const readPublicTeam = unstable_cache(async (): Promise<PublicTeamMember[]> => {
  try {
    const { data, error } = await publicClient().from("team_members").select("name, position_en, position_sv, email, phone, image_url, sort_order").eq("active", true).order("sort_order");
    if (error || !data?.length) return fallbackTeam;
    const members = await Promise.all(data.map(async (member, index) => ({
      name: member.name,
      position_en: member.position_en,
      position_sv: member.position_sv,
      email: member.email,
      phone: member.phone,
      // A missing or temporarily unavailable CMS image must never break the public team area.
      imageUrl: (await publicTeamImage(member)) ?? fallbackTeam[index % fallbackTeam.length].imageUrl,
      crop: "object-center",
    })));
    return members.length ? members : fallbackTeam;
  } catch { return fallbackTeam; }
}, ["tileco-public-team-v1"], { revalidate: 120 });

const readPublicSettings = unstable_cache(async (): Promise<PublicWebsiteSettings> => {
  try {
    const { data, error } = await publicClient().from("website_settings").select("*").eq("singleton", true).maybeSingle();
    if (error || !data) return fallbackSettings;
    const settings = data as WebsiteSettingsRow;
    return { companyName: settings.company_name || fallbackSettings.companyName, email: settings.company_email || fallbackSettings.email, phone: settings.company_phone || fallbackSettings.phone, linkedinUrl: safeUrl(settings.linkedin_url), instagramUrl: safeUrl(settings.instagram_url), facebookUrl: safeUrl(settings.facebook_url), defaultMetaTitle: settings.default_meta_title || null, defaultMetaDescription: settings.default_meta_description || null };
  } catch { return fallbackSettings; }
}, ["tileco-public-settings-v1"], { revalidate: 120 });

export async function getPublicTeamMembers() { return readPublicTeam(); }
export async function getPublicWebsiteSettings() { return readPublicSettings(); }
export function getFallbackTeamMembers() { return fallbackTeam; }
