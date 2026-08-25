import { access, readFile } from "node:fs/promises";
import { tileProductBySlug, type TileProduct } from "../../../data/tile-products";
import type { ProductImageRole } from "../../../types/admin";
import { findGenerationEntries, referencePathFor, type GenerationManifestEntry } from "./manifest";
import { buildApplicationImagePlan, type ApplicationImagePlan } from "./prompt-builder";
import { getApplicationImageProvider } from "./providers";
import { postprocessApplicationImage } from "./image-postprocess";
import { getLocalImageConfig, requiredExecutionVariables } from "./local-config";

export type ApplicationGenerationSelection = { sku?: string; family?: string; allReady?: boolean };
export type ApplicationGenerationRunOptions = ApplicationGenerationSelection & { execute?: boolean; force?: boolean; localOnly?: boolean };
export type ApplicationGenerationPlan = { product: TileProduct; entry: GenerationManifestEntry; plans: ApplicationImagePlan[] };
export type ApplicationGenerationResult = { sku: string; role: ProductImageRole; status: "planned" | "skipped" | "created" | "failed"; storagePath: string; message: string; orphanedStoragePath?: string };

const imageRoles = new Set<ProductImageRole>(["application_1", "application_2"]);

export async function prepareApplicationGeneration(selection: ApplicationGenerationSelection): Promise<ApplicationGenerationPlan[]> {
  const entries = await findGenerationEntries(selection);
  return Promise.all(entries.map(async (entry) => {
    const product = tileProductBySlug(entry.sku);
    if (!product) throw new Error(`Manifest SKU ${entry.sku} is not present in the TileCo catalogue.`);
    const referencePath = referencePathFor(entry);
    try {
      await access(referencePath);
    } catch {
      throw new Error(`The exact local reference image for ${entry.sku} is unavailable.`);
    }
    return { product, entry, plans: buildApplicationImagePlan(product, entry, referencePath) };
  }));
}

export async function runApplicationGeneration(options: ApplicationGenerationRunOptions): Promise<ApplicationGenerationResult[]> {
  const prepared = await prepareApplicationGeneration(options);
  if (!options.execute) return prepared.flatMap(({ product, plans }) => plans.map((plan) => ({ sku: product.slug, role: plan.role, status: "planned" as const, storagePath: plan.storagePath, message: "Dry run: no provider call, Storage upload, or database write was made." })));

  const provider = getApplicationImageProvider();
  if (options.localOnly && provider.id !== "comfyui") throw new Error("--local-only requires IMAGE_PROVIDER=comfyui and never permits a cloud provider.");
  await validateExecutionEnvironment(provider.id, Boolean(options.localOnly));
  await provider.assertReady();
  const results: ApplicationGenerationResult[] = [];
  for (const item of prepared) {
    results.push(...(options.localOnly
      ? await generateForProductLocally(item, provider)
      : await generateForProduct(item, Boolean(options.force), provider)));
  }
  return results;
}

async function validateExecutionEnvironment(provider: "comfyui" | "openai", localOnly: boolean) {
  const missing = requiredExecutionVariables(provider, localOnly).filter((name) => !process.env[name]);
  if (provider === "openai" && !process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured.");
  if (missing.length) throw new Error(`Required server-side configuration is missing: ${missing.join(", ")}.`);
}

async function generateForProductLocally(item: ApplicationGenerationPlan, provider: ReturnType<typeof getApplicationImageProvider>): Promise<ApplicationGenerationResult[]> {
  const results: ApplicationGenerationResult[] = [];
  for (const plan of item.plans) {
    try {
      const generated = await provider.generate(plan);
      const processed = await postprocessApplicationImage(generated.sourcePath, getLocalImageConfig().outputDirectory, plan.filename);
      results.push({
        sku: item.product.slug,
        role: plan.role,
        status: "created",
        storagePath: processed.outputPath,
        message: "Generated locally only. No Supabase Storage upload, database write, or public-site update was made.",
      });
    } catch (error) {
      results.push({
        sku: item.product.slug,
        role: plan.role,
        status: "failed",
        storagePath: plan.storagePath,
        message: error instanceof Error ? error.message : "Local application generation failed.",
      });
    }
  }
  return results;
}

async function generateForProduct(item: ApplicationGenerationPlan, force: boolean, provider: ReturnType<typeof getApplicationImageProvider>): Promise<ApplicationGenerationResult[]> {
  const { createServiceClientCore } = await import("../../supabase/service-core");
  const supabase = createServiceClientCore();
  const { data: productRow, error: productError } = await supabase.from("products").select("id, slug").eq("slug", item.product.slug).maybeSingle();
  if (productError || !productRow) return item.plans.map((plan) => ({ sku: item.product.slug, role: plan.role, status: "failed", storagePath: plan.storagePath, message: "The published product was not found in Supabase; no image was generated." }));

  const { data: existingRows, error: existingError } = await supabase.from("product_images").select("id, role").eq("product_id", productRow.id).in("role", ["application_1", "application_2"]);
  if (existingError) return item.plans.map((plan) => ({ sku: item.product.slug, role: plan.role, status: "failed", storagePath: plan.storagePath, message: "Existing application images could not be checked; no image was generated." }));
  const existingByRole = new Map((existingRows ?? []).filter((row) => imageRoles.has(row.role)).map((row) => [row.role, row.id]));
  const results: ApplicationGenerationResult[] = [];

  for (const plan of item.plans) {
    const existingId = existingByRole.get(plan.role);
    if (existingId && !force) {
      results.push({ sku: item.product.slug, role: plan.role, status: "skipped", storagePath: plan.storagePath, message: "Application image already exists." });
      continue;
    }
    try {
      const generated = await provider.generate(plan);
      const processed = await postprocessApplicationImage(generated.sourcePath, getLocalImageConfig().outputDirectory, plan.filename);
      const bytes = await readFile(processed.outputPath);
      const { error: uploadError } = await supabase.storage.from("product-images").upload(plan.storagePath, bytes, { contentType: "image/webp", upsert: Boolean(force) });
      if (uploadError) throw new Error("Supabase Storage upload failed.");

      const payload = {
        product_id: productRow.id,
        role: plan.role,
        storage_path: plan.storagePath,
        alt_en: `${item.product.collection}${item.product.variant ? ` ${item.product.variant}` : ""} application inspiration — ${plan.application}`,
        alt_sv: `${item.product.collection}${item.product.variant ? ` ${item.product.variant}` : ""} applikationsinspiration — ${plan.application}`,
        sort_order: 1000 + plan.ordinal,
        width: processed.width,
        height: processed.height,
        source_type: "generated" as const,
        application_type: plan.application,
        generation_model: generated.model,
        reference_sku: item.product.slug,
      };
      const databaseResult = existingId && force
        ? await supabase.from("product_images").update(payload).eq("id", existingId).eq("product_id", productRow.id)
        : await supabase.from("product_images").insert(payload);
      if (databaseResult.error) {
        results.push({ sku: item.product.slug, role: plan.role, status: "failed", storagePath: plan.storagePath, orphanedStoragePath: plan.storagePath, message: "Storage upload succeeded but the database record failed. The uploaded path is reported for explicit manual cleanup." });
        continue;
      }
      results.push({ sku: item.product.slug, role: plan.role, status: "created", storagePath: plan.storagePath, message: "Generated application inspiration attached to the product." });
    } catch (error) {
      results.push({ sku: item.product.slug, role: plan.role, status: "failed", storagePath: plan.storagePath, message: error instanceof Error ? error.message : "Application generation failed." });
    }
  }
  if (results.some((result) => result.status === "created")) {
    const { revalidateProductPublicContent } = await import("../../cms/revalidate");
    revalidateProductPublicContent([item.product.slug]);
  }
  return results;
}
