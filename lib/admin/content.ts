import "server-only";

import { createClient } from "../supabase/server";
import { requireAdmin } from "./auth";
import type { ContentBlockRow } from "../../types/admin";

export const contentKeys = ["homepage.hero", "homepage.professional-buyers", "homepage.architectural-inspiration", "homepage.purchasing-process", "homepage.final-cta", "about.intro", "buyers.intro", "contact.intro"] as const;
export type ContentKey = typeof contentKeys[number];
export const contentGroups = [
  { label: "Homepage", keys: contentKeys.slice(0, 5) },
  { label: "Other", keys: contentKeys.slice(5) },
] as const;

export function isContentKey(value: string): value is ContentKey {
  return contentKeys.includes(value as ContentKey);
}

export async function getAdminContentBlocks() {
  await requireAdmin();
  const { data, error } = await (await createClient()).from("content_blocks").select("*").order("key").order("locale");
  if (error) throw new Error("Unable to load content blocks.");
  return data as ContentBlockRow[];
}

export async function getAdminContentBlock(key: ContentKey, locale: "en" | "sv") {
  await requireAdmin();
  const { data, error } = await (await createClient()).from("content_blocks").select("*").eq("key", key).eq("locale", locale).maybeSingle();
  if (error) throw new Error("Unable to load content block.");
  return data as ContentBlockRow | null;
}
