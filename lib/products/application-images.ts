import type { ProductApplicationImageSource, TileProduct } from "../../data/tile-products";

export type ApplicationImageSource = "exact" | "family" | "generated" | "inspiration";
export type ProductApplicationImage = { role: "application_1" | "application_2"; url: string; source: ApplicationImageSource };

const scenes = { bathroom: "/images/application-bathroom.webp", hospitality: "/images/application-hospitality.webp", outdoor: "/images/application-outdoor.webp", lobby: "/images/architectural-lobby-porcelain.webp", architectural: "/images/tile-lobby-hero.webp" } as const;

// Reserved for future Admin/CMS assignments. No exact or family-installed photographs are currently verified.
const exactSkuApplications: Partial<Record<string, readonly [string, string]>> = {};
const familyApplications: Partial<Record<string, readonly [string, string]>> = {};

const inspirationFor = (product: TileProduct): readonly [string, string] => {
  if (product.category === "outdoor" || product.thicknessMm === 20) return [scenes.outdoor, scenes.outdoor];
  if (product.category === "facade") return [scenes.outdoor, scenes.outdoor];
  if (product.category === "pool") return [scenes.outdoor, scenes.bathroom];
  if (product.category === "stair") return [scenes.architectural, scenes.lobby];
  if (product.category === "large-format" || (product.lengthCm ?? 0) >= 150) return [scenes.bathroom, scenes.lobby];
  if ((product.lengthCm ?? 0) >= 120) return [scenes.bathroom, scenes.architectural];
  return [scenes.bathroom, scenes.hospitality];
};

export function resolveProductApplicationImages(product: TileProduct): ProductApplicationImage[] {
  const managedApplications = product.images.applications ?? [];
  const verifiedSku = managedApplications.filter((image) => image.source === "verified_sku");
  if (verifiedSku.length) return completeApplicationPair(verifiedSku, "exact", product);
  const verifiedFamily = managedApplications.filter((image) => image.source === "verified_family");
  if (verifiedFamily.length) return completeApplicationPair(verifiedFamily, "family", product);
  const generated = managedApplications.filter((image) => image.source === "generated");
  if (generated.length) return completeApplicationPair(generated, "generated", product);
  const exact = exactSkuApplications[product.slug];
  if (exact) return exact.map((url, index) => ({ role: index === 0 ? "application_1" : "application_2", url, source: "exact" }));
  const family = familyApplications[product.familyKey];
  if (family) return family.map((url, index) => ({ role: index === 0 ? "application_1" : "application_2", url, source: "family" }));
  return inspirationFor(product).map((url, index) => ({ role: index === 0 ? "application_1" : "application_2", url, source: "inspiration" }));
}

function completeApplicationPair(images: TileProduct["images"]["applications"], source: ApplicationImageSource, product: TileProduct): ProductApplicationImage[] {
  const fallback = inspirationFor(product);
  return (["application_1", "application_2"] as const).map((role, index) => ({
    role,
    url: images?.find((image) => image.role === role)?.url ?? fallback[index],
    source: images?.some((image) => image.role === role) ? source : "inspiration",
  }));
}
