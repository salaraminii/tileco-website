import "server-only";

import { createClient } from "../supabase/server";
import { requireAdmin } from "./auth";
import type { ProductDocumentRow, ProductImageRow, ProductRow, ProductStatus } from "../../types/admin";

export type ProductFilters = { query?: string; status?: string; category?: string; swedenEdit?: string; sort?: string };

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
