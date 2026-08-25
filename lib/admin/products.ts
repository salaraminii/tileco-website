import "server-only";

import { createClient } from "../supabase/server";
import { requireAdmin } from "./auth";
import type { ProductDocumentRow, ProductImageRow, ProductRow, ProductStatus } from "../../types/admin";

export type ProductFilters = { query?: string; status?: string; category?: string; swedenEdit?: string; sort?: string };
export type MediaFilters = { query?: string; role?: string; product?: string; source?: string };
export type AdminMediaItem = ProductImageRow & { product: Pick<ProductRow, "id" | "slug" | "collection" | "variant">; previewUrl: string | null; sourceType: "legacy-local" | "supabase-storage" };

export async function getAdminProducts(filters: ProductFilters) {
  await requireAdmin();
  const supabase = await createClient();
  let query = supabase.from("products").select("id, slug, collection, variant, marketing_size, finish, category, sweden_edit, featured, status, updated_at");
  if (filters.query) query = query.or(`slug.ilike.%${filters.query}%,collection.ilike.%${filters.query}%,variant.ilike.%${filters.query}%`);
  if (filters.status && ["draft", "published", "archived"].includes(filters.status)) query = query.eq("status", filters.status as ProductStatus);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.swedenEdit === "true") query = query.eq("sweden_edit", true);
  if (filters.swedenEdit === "false") query = query.eq("sweden_edit", false);
  const ascending = filters.sort === "updated-asc";
  const { data, error } = await query.order("updated_at", { ascending });
  if (error) throw new Error("Unable to load CMS products.");
  return data;
}

export async function getProductCategories() {
  await requireAdmin();
  const { data, error } = await (await createClient()).from("products").select("category").not("category", "is", null);
  if (error) return [];
  return [...new Set(data.map((product) => product.category).filter((category): category is string => Boolean(category)))].sort();
}

export async function getAdminProduct(id: string): Promise<{ product: ProductRow; images: ProductImageRow[]; documents: ProductDocumentRow[]; signedImages: Record<string, string> } | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data: product, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error || !product) return null;
  const [{ data: images }, { data: documents }] = await Promise.all([
    supabase.from("product_images").select("*").eq("product_id", id).order("sort_order"),
    supabase.from("product_documents").select("*").eq("product_id", id).order("created_at", { ascending: false }),
  ]);
  const signedImages: Record<string, string> = {};
  await Promise.all((images ?? []).filter((image) => image.storage_path).map(async (image) => {
    const { data } = await supabase.storage.from("product-images").createSignedUrl(image.storage_path!, 3600);
    if (data?.signedUrl) signedImages[image.id] = data.signedUrl;
  }));
  return { product, images: images ?? [], documents: documents ?? [], signedImages };
}

export async function getAdminMedia(filters: MediaFilters): Promise<AdminMediaItem[]> {
  await requireAdmin();
  const supabase = await createClient();
  let imageQuery = supabase.from("product_images").select("*").order("created_at", { ascending: false });
  if (filters.role && ["card", "primary", "detail", "gallery", "sample", "application_1", "application_2"].includes(filters.role)) imageQuery = imageQuery.eq("role", filters.role as ProductImageRow["role"]);
  if (filters.product) imageQuery = imageQuery.eq("product_id", filters.product);
  if (filters.source === "legacy-local") imageQuery = imageQuery.is("storage_path", null).not("url", "is", null);
  if (filters.source === "supabase-storage") imageQuery = imageQuery.not("storage_path", "is", null);
  const { data: images, error } = await imageQuery;
  if (error) throw new Error("Unable to load admin media.");
  const productIds = [...new Set(images.map((image) => image.product_id))];
  const { data: products } = productIds.length ? await supabase.from("products").select("id, slug, collection, variant").in("id", productIds) : { data: [] };
  const byId = new Map((products ?? []).map((product) => [product.id, product]));
  const filtered = images.filter((image) => {
    const product = byId.get(image.product_id);
    const query = filters.query?.trim().toLowerCase();
    if (!product) return false;
    if (!query) return true;
    return [product.slug, product.collection, product.variant, image.url, image.storage_path].filter(Boolean).some((value) => value!.toLowerCase().includes(query));
  });
  const signed = await Promise.all(filtered.map(async (image) => {
    if (!image.storage_path) return [image.id, null] as const;
    const { data } = await supabase.storage.from("product-images").createSignedUrl(image.storage_path, 900);
    return [image.id, data?.signedUrl ?? null] as const;
  }));
  const signedById = new Map(signed);
  return filtered.map((image) => ({ ...image, product: byId.get(image.product_id)!, previewUrl: signedById.get(image.id) ?? image.url, sourceType: image.storage_path ? "supabase-storage" : "legacy-local" }));
}

export async function getAdminMediaProducts() {
  await requireAdmin();
  const { data } = await (await createClient()).from("products").select("id, slug, collection, variant").order("collection");
  return data ?? [];
}
