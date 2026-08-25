import type { TileProduct } from "../../../data/tile-products";
import type { GenerationManifestEntry } from "./manifest";

export const APPLICATION_IMAGE_MODEL = "gpt-image-2";
export const APPLICATION_IMAGE_SIZE = "1536x1024";
export const APPLICATION_IMAGE_QUALITY = "high" as const;

export type ApplicationImagePlan = {
  sku: string;
  family: string;
  role: "application_1" | "application_2";
  ordinal: 1 | 2;
  application: string;
  prompt: string;
  storagePath: string;
  filename: string;
  referencePath: string;
};

export function buildApplicationImagePlan(product: TileProduct, entry: GenerationManifestEntry, referencePath: string): ApplicationImagePlan[] {
  return entry.applications.map((application, index) => {
    const ordinal = (index + 1) as 1 | 2;
    const filename = `${product.slug}-application-0${ordinal}.webp`;
    return {
      sku: product.slug,
      family: product.familyKey,
      role: ordinal === 1 ? "application_1" : "application_2",
      ordinal,
      application,
      filename,
      storagePath: `applications/${product.familyKey}/${product.slug}/application-0${ordinal}.webp`,
      referencePath,
      prompt: buildPrompt(product, entry, application),
    };
  });
}

function buildPrompt(product: TileProduct, entry: GenerationManifestEntry, application: string) {
  const materialName = `${product.collection}${product.variant ? ` ${product.variant}` : ""}`;
  const finish = product.finish === "Not confirmed" ? "the supplied reference surface finish" : product.finish.toLowerCase();
  return [
    "Create one realistic, landscape architectural application photograph for TileCo, a premium Scandinavian B2B tile supplier.",
    `Use the supplied exact SKU reference image only as the material source for ${materialName} (${entry.sku}), ${entry.size}, ${finish}.`,
    `Scene: ${application}. Premium Nordic daylight, restrained warm-neutral architecture, believable scale, subtle natural wood or landscaping only when contextually appropriate, controlled editorial composition.`,
    `Tile-layout accuracy: ${tileLayoutGuidance(product)} Use a narrow, consistent grout joint and physically plausible tile scale.`,
    "Material fidelity is critical: closely preserve the reference image’s base colour, undertone, pattern, texture, veining, mottling and surface character. Do not invent marble veins, terrazzo, concrete markings, decorative patterns or gloss unless clearly present in the reference.",
    "Show the installed porcelain surface as a meaningful architectural element. No logos, no text, no watermarks, no people as focal subjects, no fake showroom, no fantasy architecture, no gold-heavy or Dubai-style luxury styling.",
  ].join(" ");
}

function tileLayoutGuidance(product: TileProduct) {
  const width = product.widthCm;
  const length = product.lengthCm;
  if (!width || !length) return "Follow the actual nominal format from the supplied material reference.";
  const ratio = length / width;
  if (Math.abs(ratio - 1) < 0.08) return `Use a square ${width}×${length} cm grid.`;
  if (Math.abs(ratio - 2) < 0.12) return `Use a clearly rectangular approximately 1:2 ${width}×${length} cm tile rhythm.`;
  if (Math.abs(ratio - 1.5) < 0.12) return `Use a clearly rectangular approximately 2:3 ${width}×${length} cm tile rhythm.`;
  return `Represent the ${width}×${length} cm rectangle at its true ${ratio.toFixed(2)}:1 proportion.`;
}
