import "server-only";

import { unstable_cache } from "next/cache";
import { tileProducts, type MerchandisingTag, type ProductImageQuality, type TileCategory, type TileFinish, type TileProduct } from "../../data/tile-products";
import { createPublicClient } from "../supabase/public";
import { createServiceClient } from "../supabase/service";
import { cmsCacheTags } from "./revalidate";
import type { ProductImageRow, ProductRow } from "../../types/admin";

const PUBLIC_PRODUCTS_REVALIDATE_SECONDS = 120;
const PUBLIC_HIDDEN_PRODUCT_SLUGS = new Set(["kanzas-cream-80-160-cm", "armita", "aysan", "anet", "sky-series"]);
// Legacy Falcon variants remain in CMS for redirect compatibility, but must
// not appear as additional public catalogue options.
const PUBLIC_LEGACY_PRODUCT_SLUGS = new Set(["falcon-silver-80-160-cm", "falcon-gray-80-160-cm"]);
const VERIFIED_POLISHED_SLUGS = new Set([
  "falcon-cream-80-160-cm",
  "falcon-white-80-160-cm",
  "falcon-black-80-160-cm",
  "calacatta-gold-80-160-cm",
  "kanzas-silver-80-160-cm",
  "kanzas-grafito-80-160-cm",
]);
const VERIFIED_MATT_SLUGS = new Set([
  "cafu-silver",
  "cafu-gray",
  "kanzas-silver",
  "marrica-silver",
  "marrica-gray",
]);
/** A future Admin save hook can invalidate this established public cache tag. */
export const PUBLIC_PRODUCTS_CACHE_TAG = cmsCacheTags.products;

const categoryValues: TileCategory[] = ["indoor", "outdoor", "large-format", "facade", "stair", "pool", "special"];
const finishValues: TileFinish[] = ["Matt", "Silky Matt", "Rough Matt", "Sugar Matt", "Nano Polish", "Crystal Polish", "Matt-Spray", "Trans", "Not confirmed"];
const placeholder = {
  card: "/images/products/product-placeholder-card.webp",
  primary: "/images/products/product-placeholder.webp",
};

function filterPublicProducts(products: TileProduct[]) {
  return products.filter((product) => !PUBLIC_HIDDEN_PRODUCT_SLUGS.has(product.slug) && !PUBLIC_LEGACY_PRODUCT_SLUGS.has(product.slug));
}

function reconcileVerifiedPolishedProducts(products: TileProduct[]) {
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const verifiedSlugs = new Set([...VERIFIED_POLISHED_SLUGS, ...VERIFIED_MATT_SLUGS]);
  for (const verified of tileProducts.filter((product) => verifiedSlugs.has(product.slug))) {
    const current = bySlug.get(verified.slug);
    if (!current) {
      bySlug.set(verified.slug, verified);
      continue;
    }
    // CMS remains authoritative for general content; only verified finish
    // classifications and explicitly documented technical fields are repaired
    // when the live row is stale or incomplete.
    bySlug.set(verified.slug, {
      ...current,
      finish: verified.finish,
      thicknessMm: current.thicknessMm ?? verified.thicknessMm,
      body: current.body ?? verified.body,
      faceCount: current.faceCount ?? verified.faceCount,
    });
  }
  return filterPublicProducts([...bySlug.values()]);
}

type PublicImageRow = Pick<ProductImageRow, "product_id" | "role" | "url" | "storage_path" | "sort_order" | "source_type">;

function safeImageUrl(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/images/")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

async function signedStorageUrls(images: PublicImageRow[]) {
  const paths = [...new Set(images.map((image) => image.storage_path).filter((path): path is string => Boolean(path && (path.startsWith("products/") || path.startsWith("applications/")))))];
  if (!paths.length) return new Map<string, string>();

  try {
    const { data } = await createServiceClient().storage.from("product-images").createSignedUrls(paths, 900);
    return new Map(data?.flatMap((item, index) => item.signedUrl ? [[paths[index], item.signedUrl] as const] : []) ?? []);
  } catch {
    return new Map<string, string>();
  }
}

function staticProduct(slug: string) {
  return tileProducts.find((product) => product.slug === slug);
}

function merchandisingTags(row: ProductRow, fallback?: TileProduct): MerchandisingTag[] {
  if (fallback) return fallback.merchandisingTags;
  const tags = new Set<MerchandisingTag>();
  const descriptor = [row.collection, row.variant, row.tone, row.look].filter(Boolean).join(" ").toLowerCase();
  if (row.category === "large-format") tags.add("large-format");
  if (row.category === "outdoor" && row.thickness_mm === 20) tags.add("outdoor-20mm");
  if (/cream|beige|sand|warm|bone|ivory/.test(descriptor)) tags.add("warm-neutral");
  if (/grey|gray|silver|grafito|graphite|ash/.test(descriptor)) tags.add("grey-neutral");
  if (/marble|calacatta|carrara|marmo/.test(descriptor)) tags.add("marble");
  if (["facade", "stair", "pool", "special"].includes(row.category ?? "")) tags.add("architectural");
  if (!tags.size) tags.add("core");
  return [...tags];
}

function qualityFor(slug: string): ProductImageQuality {
  return staticProduct(slug)?.images.imageQuality ?? "medium";
}

function normalizedImages(row: ProductRow, images: PublicImageRow[], signedUrls: Map<string, string>): TileProduct["images"] {
  const fallback = staticProduct(row.slug)?.images;
  const byRole = new Map<ProductImageRow["role"], Array<{ url: string; sourceType: ProductImageRow["source_type"] }>>();
  for (const image of [...images].sort((a, b) => a.sort_order - b.sort_order)) {
    const url = safeImageUrl(image.url) ?? (image.storage_path ? signedUrls.get(image.storage_path) ?? null : null);
    if (!url) continue;
    const existing = byRole.get(image.role) ?? [];
    if (!existing.some((item) => item.url === url)) existing.push({ url, sourceType: image.source_type });
    byRole.set(image.role, existing);
  }

  const role = (value: ProductImageRow["role"]) => byRole.get(value) ?? [];
  const primary = role("primary")[0]?.url ?? role("detail")[0]?.url ?? role("gallery")[0]?.url ?? role("card")[0]?.url ?? fallback?.primary ?? placeholder.primary;
  const card = role("card")[0]?.url ?? primary ?? fallback?.card ?? placeholder.card;
  const uniqueAfterPrimary = (values: Array<{ url: string }>) => values.map((value) => value.url).filter((value, index) => value !== primary && values.findIndex((item) => item.url === value) === index);
  const hasStaticGallery = Boolean(fallback?.detail?.endsWith("/product-01.webp") && fallback?.secondary?.endsWith("/product-02.webp") && fallback?.applications?.length === 2);
  const detail = hasStaticGallery ? fallback?.detail : uniqueAfterPrimary(role("detail"))[0] ?? fallback?.detail;
  const gallery = uniqueAfterPrimary(role("gallery"));
  const secondary = hasStaticGallery ? fallback?.secondary : gallery[0] ?? fallback?.secondary;
  const faces = hasStaticGallery ? [] : gallery.length ? gallery.slice(1) : (fallback?.faces ?? []);
  const sample = uniqueAfterPrimary(role("sample"))[0] ?? undefined;
  const cmsApplications = (["application_1", "application_2"] as const).flatMap((applicationRole) => role(applicationRole).slice(0, 1).map((image) => ({
    role: applicationRole,
    url: image.url,
    source: image.sourceType ?? "verified_sku",
  })));
  const applications = cmsApplications.length ? cmsApplications : (fallback?.applications ?? []);

  return {
    card,
    primary,
    ...(detail ? { detail } : {}),
    ...(secondary ? { secondary } : {}),
    ...(sample ? { sample } : {}),
    ...(faces.length ? { faces } : {}),
    ...(applications.length ? { applications } : {}),
    imageQuality: qualityFor(row.slug),
  };
}

function normalizeProduct(row: ProductRow, images: PublicImageRow[], signedUrls: Map<string, string>): TileProduct | null {
  if (!row.slug || !row.collection || !row.category || !categoryValues.includes(row.category as TileCategory)) return null;
  const fallback = staticProduct(row.slug);
  const priority = row.sweden_priority === "A" || row.sweden_priority === "B" || row.sweden_priority === "C" ? row.sweden_priority : fallback?.swedenPriority ?? "B";
  const finish = row.finish && finishValues.includes(row.finish as TileFinish) ? row.finish as TileFinish : "Not confirmed";

  return {
    id: `tileco-${row.slug}`,
    slug: row.slug,
    familyKey: row.family_key ?? fallback?.familyKey ?? row.slug,
    brand: "TileCo",
    collection: row.collection,
    ...(row.variant ? { variant: row.variant } : {}),
    category: row.category as TileCategory,
    marketingSize: row.marketing_size || "Not confirmed",
    actualSize: row.actual_size,
    widthCm: row.width_cm,
    lengthCm: row.length_cm,
    thicknessMm: row.thickness_mm,
    finish,
    body: row.body,
    applications: row.applications ?? [],
    tone: row.tone,
    look: row.look,
    colors: row.colors ?? [],
    faceCount: row.face_count,
    swedenPriority: priority,
    featured: row.featured,
    swedenEdit: row.sweden_edit,
    merchandisingTags: merchandisingTags(row, fallback),
    technical: {
      waterAbsorption: row.water_absorption,
      slipResistance: row.slip_resistance,
      frostResistance: row.frost_resistance,
      breakingStrength: row.breaking_strength,
      abrasionResistance: row.abrasion_resistance,
      chemicalResistance: row.chemical_resistance,
      stainResistance: row.stain_resistance,
    },
    packing: {
      piecesPerBox: row.pieces_per_box,
      sqmPerBox: row.sqm_per_box,
      boxWeightKg: row.box_weight_kg,
      boxesPerPallet: row.boxes_per_pallet,
      sqmPerPallet: row.sqm_per_pallet,
    },
    documents: { technicalSheet: null, dop: null, ce: null, other: [] },
    seo: {
      titleEn: row.seo_title_en,
      descriptionEn: row.seo_description_en,
      titleSv: row.seo_title_sv,
      descriptionSv: row.seo_description_sv,
    },
    images: normalizedImages(row, images, signedUrls),
  };
}

const readPublicProducts = unstable_cache(async (): Promise<TileProduct[]> => {
  try {
    const client = createPublicClient();
    const { data: rows, error: productError } = await client.from("products").select("*").eq("status", "published").order("sort_order").order("slug");
    if (productError || !rows?.length) {
      console.warn("TileCo public product CMS fallback: published products unavailable.");
      return filterPublicProducts(tileProducts);
    }

    const { data: imageRows, error: imageError } = await client.from("product_images").select("product_id, role, url, storage_path, sort_order, source_type").in("product_id", rows.map((row) => row.id)).order("sort_order");
    if (imageError) {
      console.warn("TileCo public product CMS fallback: product images unavailable.");
      return filterPublicProducts(tileProducts);
    }

    const signedUrls = await signedStorageUrls(imageRows ?? []);
    const imagesByProduct = new Map<string, PublicImageRow[]>();
    for (const image of imageRows ?? []) imagesByProduct.set(image.product_id, [...(imagesByProduct.get(image.product_id) ?? []), image]);
    const normalized = filterPublicProducts(rows.map((row) => normalizeProduct(row, imagesByProduct.get(row.id) ?? [], signedUrls)).filter((product): product is TileProduct => Boolean(product)));
    if (!normalized.length) {
      console.warn("TileCo public product CMS fallback: published product data could not be normalized.");
      return filterPublicProducts(tileProducts);
    }
    return reconcileVerifiedPolishedProducts(normalized);
  } catch {
    console.warn("TileCo public product CMS fallback: query failed.");
    return filterPublicProducts(tileProducts);
  }
}, [PUBLIC_PRODUCTS_CACHE_TAG], { revalidate: PUBLIC_PRODUCTS_REVALIDATE_SECONDS, tags: [PUBLIC_PRODUCTS_CACHE_TAG] });

export async function getPublicProducts() {
  return readPublicProducts();
}

export async function getPublicProductBySlug(slug: string) {
  return (await getPublicProducts()).find((product) => product.slug === slug) ?? null;
}

/** Server-only, request-scoped draft preview data. Call only after an admin check. */
export async function getPreviewProductBySlug(slug: string) {
  try {
    const client = createServiceClient();
    const { data: row, error } = await client.from("products").select("*").eq("slug", slug).neq("status", "archived").maybeSingle();
    if (error || !row) return null;
    const { data: images, error: imageError } = await client.from("product_images").select("product_id, role, url, storage_path, sort_order, source_type").eq("product_id", row.id).order("sort_order");
    if (imageError) return null;
    return normalizeProduct(row, images ?? [], await signedStorageUrls(images ?? []));
  } catch {
    return null;
  }
}

export async function getPublicSwedenEditProducts() {
  return (await getPublicProducts()).filter((product) => product.swedenEdit);
}

export async function getRelatedPublicProducts(product: TileProduct, limit = 4) {
  return (await getPublicProducts())
    .filter((candidate) => candidate.slug !== product.slug && candidate.familyKey !== product.familyKey)
    .map((candidate) => ({
      candidate,
      score: (candidate.marketingSize === product.marketingSize ? 8 : 0)
        + (candidate.finish === product.finish ? 4 : 0)
        + (candidate.tone && candidate.tone === product.tone ? 2 : 0)
        + (candidate.category === product.category ? 2 : 0)
        + (candidate.swedenEdit ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.collection.localeCompare(b.candidate.collection))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export async function getPublicProductFamily(product: TileProduct) {
  return (await getPublicProducts()).filter((candidate) => candidate.familyKey === product.familyKey);
}
