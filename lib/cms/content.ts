import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicClient } from "../supabase/public";
import { createServiceClient } from "../supabase/service";
import { cmsCacheTags } from "./revalidate";
import { draftMode } from "next/headers";
import { getAdminIdentity } from "../admin/auth";

export type ContentLocale = "en" | "sv";
export type PublicContentBlock = {
  key: string;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  imageUrl: string | null;
};

const readContent = unstable_cache(async (): Promise<PublicContentBlock[]> => {
  try {
    const { data, error } = await createPublicClient().from("content_blocks").select("key, eyebrow, heading, body, cta_label, cta_url, image_url, locale");
    if (error || !data) return [];
    return data.map((block) => ({ key: `${block.key}:${block.locale}`, eyebrow: block.eyebrow, heading: block.heading, body: block.body, ctaLabel: block.cta_label, ctaUrl: block.cta_url, imageUrl: block.image_url }));
  } catch {
    return [];
  }
}, [cmsCacheTags.contentBlocks], { revalidate: 120, tags: [cmsCacheTags.contentBlocks] });

export async function getPublicContentBlocks(keys: string[], locale: ContentLocale) {
  const wanted = new Set(keys);
  const blocks = await readContent();
  return Object.fromEntries(blocks.filter((block) => wanted.has(block.key.replace(/:(en|sv)$/, "")) && block.key.endsWith(`:${locale}`)).map((block) => [block.key.replace(/:(en|sv)$/, ""), block]));
}

export async function getPublicContentBlock(key: string, locale: ContentLocale) {
  return (await getPublicContentBlocks([key], locale))[key] ?? null;
}

/** Preview reads intentionally bypass the shared public cache after server-side admin verification. */
export async function getRequestContentBlocks(keys: string[], locale: ContentLocale) {
  const preview = await draftMode();
  if (!preview.isEnabled || !await getAdminIdentity()) return getPublicContentBlocks(keys, locale);
  try {
    const { data, error } = await createServiceClient().from("content_blocks").select("key, eyebrow, heading, body, cta_label, cta_url, image_url").in("key", keys).eq("locale", locale);
    if (error || !data) return getPublicContentBlocks(keys, locale);
    return Object.fromEntries(data.map((block) => [block.key, { key: block.key, eyebrow: block.eyebrow, heading: block.heading, body: block.body, ctaLabel: block.cta_label, ctaUrl: block.cta_url, imageUrl: block.image_url }]));
  } catch {
    return getPublicContentBlocks(keys, locale);
  }
}

export async function getRequestContentBlock(key: string, locale: ContentLocale) {
  return (await getRequestContentBlocks([key], locale))[key] ?? null;
}
