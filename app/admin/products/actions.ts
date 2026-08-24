"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../../../lib/supabase/server";
import { requireAdmin } from "../../../lib/admin/auth";
import type { DocumentLanguage, ProductDocumentType, ProductImageRole, ProductStatus } from "../../../types/admin";
import sharp from "sharp";

const statuses = new Set<ProductStatus>(["draft", "published", "archived"]);
const imageRoles = new Set<ProductImageRole>(["card", "primary", "detail", "gallery", "sample"]);
const documentTypes = new Set<ProductDocumentType>(["technical_sheet", "dop", "ce", "test_report", "packing", "catalogue", "other"]);
const documentLanguages = new Set<DocumentLanguage>(["en", "sv", "both", "neutral"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;

const text = (formData: FormData, name: string) => {
  const value = String(formData.get(name) ?? "").trim();
  return value || null;
};
const number = (formData: FormData, name: string) => {
  const value = text(formData, name);
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const list = (formData: FormData, name: string) => String(formData.get(name) ?? "").split(",").map((item) => item.trim()).filter(Boolean);

function productPayload(formData: FormData) {
  const slug = text(formData, "slug")?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const status = text(formData, "status") ?? "draft";
  if (!slug) throw new Error("A URL slug is required.");
  if (!statuses.has(status as ProductStatus)) throw new Error("Select a valid publication status.");
  return {
    slug, brand: text(formData, "brand") ?? "TileCo", collection: text(formData, "collection"), variant: text(formData, "variant"), category: text(formData, "category"), look: text(formData, "look"), tone: text(formData, "tone"), colors: list(formData, "colors"), applications: list(formData, "applications"),
    marketing_size: text(formData, "marketing_size"), actual_size: text(formData, "actual_size"), width_cm: number(formData, "width_cm"), length_cm: number(formData, "length_cm"), thickness_mm: number(formData, "thickness_mm"), finish: text(formData, "finish"), body: text(formData, "body"), face_count: number(formData, "face_count"),
    sweden_priority: text(formData, "sweden_priority"), sweden_edit: formData.get("sweden_edit") === "on", featured: formData.get("featured") === "on", sort_order: number(formData, "sort_order") ?? 0,
    water_absorption: text(formData, "water_absorption"), slip_resistance: text(formData, "slip_resistance"), frost_resistance: text(formData, "frost_resistance"), breaking_strength: text(formData, "breaking_strength"), abrasion_resistance: text(formData, "abrasion_resistance"), chemical_resistance: text(formData, "chemical_resistance"), stain_resistance: text(formData, "stain_resistance"),
    pieces_per_box: number(formData, "pieces_per_box"), sqm_per_box: number(formData, "sqm_per_box"), box_weight_kg: number(formData, "box_weight_kg"), boxes_per_pallet: number(formData, "boxes_per_pallet"), sqm_per_pallet: number(formData, "sqm_per_pallet"),
    seo_title_en: text(formData, "seo_title_en"), seo_description_en: text(formData, "seo_description_en"), seo_title_sv: text(formData, "seo_title_sv"), seo_description_sv: text(formData, "seo_description_sv"), status: status as ProductStatus,
  };
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const payload = productPayload(formData);
  const { data, error } = await (await createClient()).from("products").insert(payload).select("id").single();
  if (error) redirect(`/admin/products/new?error=${encodeURIComponent(error.code === "23505" ? "This slug is already in use." : "We could not create the product.")}`);
  revalidatePath("/admin/products");
  redirect(`/admin/products/${data.id}?saved=created`);
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();
  const payload = productPayload(formData);
  const { error } = await (await createClient()).from("products").update(payload).eq("id", id);
  if (error) redirect(`/admin/products/${id}?error=${encodeURIComponent(error.code === "23505" ? "This slug is already in use." : "We could not save the product.")}`);
  revalidatePath("/admin/products"); revalidatePath(`/admin/products/${id}`);
  redirect(`/admin/products/${id}?saved=updated`);
}

export async function changeProductStatus(id: string, status: ProductStatus) {
  await requireAdmin();
  if (!statuses.has(status)) redirect(`/admin/products/${id}?error=Invalid+status`);
  await (await createClient()).from("products").update({ status }).eq("id", id);
  revalidatePath("/admin/products"); revalidatePath(`/admin/products/${id}`);
}

export async function uploadProductImage(id: string, formData: FormData) {
  await requireAdmin();
  const file = formData.get("file"); const role = text(formData, "role");
  if (!(file instanceof File) || file.size === 0 || !role || !imageRoles.has(role as ProductImageRole)) redirect(`/admin/products/${id}?error=Choose+a+valid+image+and+role`);
  if (!file.type.startsWith("image/") || file.size > MAX_IMAGE_BYTES) redirect(`/admin/products/${id}?error=Images+must+be+image+files+under+8+MB`);
  let dimensions: { width: number | null; height: number | null };
  try {
    const metadata = await sharp(Buffer.from(await file.arrayBuffer())).metadata();
    dimensions = { width: metadata.width ?? null, height: metadata.height ?? null };
  } catch {
    redirect(`/admin/products/${id}?error=The+uploaded+file+is+not+a+valid+image`);
  }
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "image";
  const storagePath = `${id}/${crypto.randomUUID()}.${extension}`;
  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage.from("product-images").upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) redirect(`/admin/products/${id}?error=Image+upload+failed`);
  const { error } = await supabase.from("product_images").insert({ product_id: id, role: role as ProductImageRole, storage_path: storagePath, alt_en: text(formData, "alt_en"), alt_sv: text(formData, "alt_sv"), sort_order: number(formData, "sort_order") ?? 0, width: dimensions.width, height: dimensions.height });
  if (error) { await supabase.storage.from("product-images").remove([storagePath]); redirect(`/admin/products/${id}?error=Image+record+could+not+be+saved`); }
  revalidatePath(`/admin/products/${id}`);
}

export async function updateProductImage(id: string, imageId: string, formData: FormData) {
  await requireAdmin();
  const role = text(formData, "role");
  if (!role || !imageRoles.has(role as ProductImageRole)) redirect(`/admin/products/${id}?error=Invalid+image+role`);
  await (await createClient()).from("product_images").update({ role: role as ProductImageRole, alt_en: text(formData, "alt_en"), alt_sv: text(formData, "alt_sv"), sort_order: number(formData, "sort_order") ?? 0 }).eq("id", imageId).eq("product_id", id);
  revalidatePath(`/admin/products/${id}`);
}

export async function deleteProductImage(id: string, imageId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("product_images").select("storage_path").eq("id", imageId).eq("product_id", id).maybeSingle();
  await supabase.from("product_images").delete().eq("id", imageId).eq("product_id", id);
  if (data?.storage_path) await supabase.storage.from("product-images").remove([data.storage_path]);
  revalidatePath(`/admin/products/${id}`);
}

export async function uploadProductDocument(id: string, formData: FormData) {
  await requireAdmin();
  const file = formData.get("file"); const type = text(formData, "type"); const language = text(formData, "language"); const title = text(formData, "title");
  if (!(file instanceof File) || file.size === 0 || !title || !type || !language || !documentTypes.has(type as ProductDocumentType) || !documentLanguages.has(language as DocumentLanguage)) redirect(`/admin/products/${id}?error=Complete+the+document+fields`);
  if (file.size > MAX_DOCUMENT_BYTES) redirect(`/admin/products/${id}?error=Documents+must+be+under+15+MB`);
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "file";
  const storagePath = `${id}/${crypto.randomUUID()}.${extension}`;
  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage.from("documents").upload(storagePath, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (uploadError) redirect(`/admin/products/${id}?error=Document+upload+failed`);
  const { error } = await supabase.from("product_documents").insert({ product_id: id, type: type as ProductDocumentType, title, language: language as DocumentLanguage, storage_path: storagePath });
  if (error) { await supabase.storage.from("documents").remove([storagePath]); redirect(`/admin/products/${id}?error=Document+record+could+not+be+saved`); }
  revalidatePath(`/admin/products/${id}`);
}

export async function deleteProductDocument(id: string, documentId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("product_documents").select("storage_path").eq("id", documentId).eq("product_id", id).maybeSingle();
  await supabase.from("product_documents").delete().eq("id", documentId).eq("product_id", id);
  if (data?.storage_path) await supabase.storage.from("documents").remove([data.storage_path]);
  revalidatePath(`/admin/products/${id}`);
}
