"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../../../lib/supabase/server";
import { requireAdmin } from "../../../lib/admin/auth";
import { revalidateProductPublicContent } from "../../../lib/cms/revalidate";
import type { DocumentLanguage, ProductDocumentType, ProductImageRole, ProductStatus } from "../../../types/admin";
import sharp from "sharp";

const statuses = new Set<ProductStatus>(["draft", "published", "archived"]);
const imageRoles = new Set<ProductImageRole>(["card", "primary", "detail", "gallery", "sample", "application_1", "application_2"]);
const documentTypes = new Set<ProductDocumentType>(["technical_sheet", "dop", "ce", "test_report", "packing", "catalogue", "other"]);
const documentLanguages = new Set<DocumentLanguage>(["en", "sv", "both", "neutral"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;
const imageMimeTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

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
    slug, family_key: text(formData, "family_key")?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ?? slug, brand: text(formData, "brand") ?? "TileCo", collection: text(formData, "collection"), variant: text(formData, "variant"), category: text(formData, "category"), look: text(formData, "look"), tone: text(formData, "tone"), colors: list(formData, "colors"), applications: list(formData, "applications"),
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
  const { data, error } = await (await createClient()).from("products").insert(payload).select("id, slug").single();
  if (error) redirect(`/admin/products/new?error=${encodeURIComponent(error.code === "23505" ? "This slug is already in use." : "We could not create the product.")}`);
  revalidateProductPublicContent([data.slug]);
  redirect(`/admin/products/${data.id}?saved=created`);
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();
  const payload = productPayload(formData);
  const supabase = await createClient();
  const { data: existing } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("products").update(payload).eq("id", id);
  if (error) redirect(`/admin/products/${id}?error=${encodeURIComponent(error.code === "23505" ? "This slug is already in use." : "We could not save the product.")}`);
  revalidateProductPublicContent([existing?.slug ?? "", payload.slug]);
  redirect(`/admin/products/${id}?saved=updated`);
}

export async function changeProductStatus(id: string, status: ProductStatus) {
  await requireAdmin();
  if (!statuses.has(status)) redirect(`/admin/products/${id}?error=Invalid+status`);
  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  await supabase.from("products").update({ status }).eq("id", id);
  revalidateProductPublicContent([product?.slug ?? ""]);
}

async function applyImageRole(productId: string, imageId: string, role: ProductImageRole) {
  const supabase = await createClient();
  if (role !== "gallery") {
    const { error: demoteError } = await supabase.from("product_images").update({ role: "gallery" }).eq("product_id", productId).eq("role", role).neq("id", imageId);
    if (demoteError) throw new Error("Unable to update the existing image role.");
  }
  const { error } = await supabase.from("product_images").update({ role }).eq("id", imageId).eq("product_id", productId);
  if (error) throw new Error("Unable to save the image role.");
}

export async function uploadProductImages(id: string, formData: FormData) {
  await requireAdmin();
  const files = formData.getAll("files").filter((value): value is File => value instanceof File && value.size > 0);
  const role = text(formData, "role");
  if (!files.length || !role || !imageRoles.has(role as ProductImageRole)) redirect(`/admin/products/${id}?error=Choose+at+least+one+valid+image+and+role`);
  if (files.some((file) => !imageMimeTypes.has(file.type) || file.size > MAX_IMAGE_BYTES)) redirect(`/admin/products/${id}?error=Images+must+be+JPEG%2C+PNG%2C+or+WebP+files+under+10+MB`);
  if (role !== "gallery" && files.length > 1) redirect(`/admin/products/${id}?error=Upload+one+file+at+a+time+for+Card%2C+Primary%2C+Detail%2C+or+Sample`);
  const supabase = await createClient();
  const uploadedPaths: string[] = [];
  const insertedImageIds: string[] = [];
  try {
    for (const file of files) {
      const metadata = await sharp(Buffer.from(await file.arrayBuffer())).metadata();
      const extension = imageMimeTypes.get(file.type)!;
      const safeName = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
      const storagePath = `products/${id}/${crypto.randomUUID()}-${safeName}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(storagePath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error("Image upload failed.");
      uploadedPaths.push(storagePath);
      const { data: image, error: insertError } = await supabase.from("product_images").insert({ product_id: id, role: role as ProductImageRole, storage_path: storagePath, alt_en: text(formData, "alt_en"), alt_sv: text(formData, "alt_sv"), sort_order: number(formData, "sort_order") ?? 0, width: metadata.width ?? null, height: metadata.height ?? null }).select("id").single();
      if (insertError) throw new Error("Image record could not be saved.");
      insertedImageIds.push(image.id);
      await applyImageRole(id, image.id, role as ProductImageRole);
    }
  } catch {
    if (insertedImageIds.length) await supabase.from("product_images").delete().in("id", insertedImageIds).eq("product_id", id);
    if (uploadedPaths.length) await supabase.storage.from("product-images").remove(uploadedPaths);
    redirect(`/admin/products/${id}?error=Image+upload+failed.+No+new+image+records+were+kept`);
  }
  const { data: product } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  revalidateProductPublicContent([product?.slug ?? ""]);
}

export async function updateProductImage(id: string, imageId: string, formData: FormData) {
  await requireAdmin();
  const role = text(formData, "role");
  if (!role || !imageRoles.has(role as ProductImageRole)) redirect(`/admin/products/${id}?error=Invalid+image+role`);
  const supabase = await createClient();
  const { error } = await supabase.from("product_images").update({ alt_en: text(formData, "alt_en"), alt_sv: text(formData, "alt_sv"), sort_order: number(formData, "sort_order") ?? 0 }).eq("id", imageId).eq("product_id", id);
  if (error) redirect(`/admin/products/${id}?error=Image+metadata+could+not+be+saved`);
  try { await applyImageRole(id, imageId, role as ProductImageRole); } catch { redirect(`/admin/products/${id}?error=Image+role+could+not+be+saved`); }
  const { data: product } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  revalidateProductPublicContent([product?.slug ?? ""]);
}

export async function deleteProductImage(id: string, imageId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("product_images").select("storage_path").eq("id", imageId).eq("product_id", id).maybeSingle();
  const { error } = await supabase.from("product_images").delete().eq("id", imageId).eq("product_id", id);
  if (error) redirect(`/admin/products/${id}?error=Image+record+could+not+be+deleted`);
  if (data?.storage_path?.startsWith(`products/${id}/`)) {
    const { error: storageError } = await supabase.storage.from("product-images").remove([data.storage_path]);
    if (storageError) redirect(`/admin/products/${id}?error=Image+record+was+removed%2C+but+the+storage+file+could+not+be+deleted`);
  }
  const { data: product } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  revalidateProductPublicContent([product?.slug ?? ""]);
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
