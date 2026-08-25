import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

export const cmsCacheTags = {
  products: "tileco-public-products",
  product: (slug: string) => `tileco-product:${slug}`,
  team: "tileco-public-team-v1",
  websiteSettings: "tileco-public-settings-v1",
  contentBlocks: "tileco-content-blocks",
  content: (key: string, locale: "en" | "sv") => `tileco-content:${key}:${locale}`,
} as const;

function invalidate(tag: string) {
  revalidateTag(tag);
}

export function revalidateProductPublicContent(slugs: string[]) {
  invalidate(cmsCacheTags.products);
  for (const slug of new Set(slugs.filter(Boolean))) {
    invalidate(cmsCacheTags.product(slug));
    revalidatePath(`/products/${slug}`);
    revalidatePath(`/sv/products/${slug}`);
  }
  revalidatePath("/products");
  revalidatePath("/sv/products");
  revalidatePath("/");
  revalidatePath("/sv");
  revalidatePath("/sitemap.xml");
}

export function revalidateTeamPublicContent() {
  invalidate(cmsCacheTags.team);
  revalidatePath("/");
  revalidatePath("/sv");
}

export function revalidateWebsiteSettingsPublicContent() {
  invalidate(cmsCacheTags.websiteSettings);
  revalidatePath("/", "layout");
}

export function revalidateContentBlock(key: string, locale: "en" | "sv", paths: string[]) {
  invalidate(cmsCacheTags.contentBlocks);
  invalidate(cmsCacheTags.content(key, locale));
  for (const path of paths) revalidatePath(path);
}
