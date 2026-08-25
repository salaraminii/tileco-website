import { readFile } from "node:fs/promises";
import path from "node:path";

export type GenerationManifestEntry = {
  sku: string;
  family: string;
  variant: string;
  size: string;
  reference: string;
  referenceQuality: "high" | "medium" | "low";
  generationReady: boolean;
  applications: [string, string];
};

const manifestPath = path.join(process.cwd(), "docs", "image-generation", "priority-a", "manifest.json");
const referenceRoot = path.dirname(manifestPath);

export async function readGenerationManifest(): Promise<GenerationManifestEntry[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    throw new Error("The internal application-image manifest is unavailable. Restore docs/image-generation/priority-a/manifest.json before running this pipeline.");
  }

  if (!Array.isArray(parsed)) throw new Error("The internal application-image manifest is invalid.");
  return parsed.filter(isManifestEntry);
}

export async function findGenerationEntries(selection: { sku?: string; family?: string; allReady?: boolean }) {
  const manifest = await readGenerationManifest();
  const matched = manifest.filter((entry) => selection.allReady || (selection.sku ? entry.sku === selection.sku : entry.family === selection.family));
  if (!matched.length) throw new Error("No manifest entries match the requested SKU or family.");
  const blocked = matched.filter((entry) => !entry.generationReady);
  if (blocked.length) throw new Error(`Generation is blocked for: ${blocked.map((entry) => entry.sku).join(", ")}.`);
  return matched;
}

export function referencePathFor(entry: GenerationManifestEntry) {
  const resolved = path.resolve(referenceRoot, entry.reference);
  if (!resolved.startsWith(`${referenceRoot}${path.sep}`)) throw new Error("The manifest reference path is invalid.");
  return resolved;
}

function isManifestEntry(value: unknown): value is GenerationManifestEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<GenerationManifestEntry>;
  return typeof entry.sku === "string"
    && typeof entry.family === "string"
    && typeof entry.variant === "string"
    && typeof entry.size === "string"
    && typeof entry.reference === "string"
    && typeof entry.generationReady === "boolean"
    && Array.isArray(entry.applications)
    && entry.applications.length === 2
    && entry.applications.every((application) => typeof application === "string");
}
