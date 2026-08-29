import type { TileProduct } from "../../data/tile-products";
export type ProductMetadataLocale = "en" | "sv";

const known = (value: string | null | undefined) => {
  const trimmed = typeof value === "string" ? value.trim() : null;
  return trimmed && trimmed !== "Not confirmed" ? trimmed : null;
};

const nameOf = (product: TileProduct) => {
  const collection = known(product.collection) ?? "TileCo surface";
  const variant = known(product.variant);
  return `${collection}${variant ? ` ${variant}` : ""}`;
};

const categoryLabel = (category: TileProduct["category"], locale: ProductMetadataLocale) => {
  const labels = locale === "sv"
    ? { indoor: "inomhusyta", outdoor: "utomhusyta", "large-format": "storformatyta", facade: "fasadyta", stair: "trappyta", pool: "pool- och våtrumsyta", special: "arkitektonisk yta" }
    : { indoor: "interior surface", outdoor: "outdoor surface", "large-format": "large-format surface", facade: "facade surface", stair: "stair surface", pool: "pool and wet-area surface", special: "architectural surface" };
  return labels[category] ?? (locale === "sv" ? "arkitektonisk yta" : "architectural surface");
};

const applicationLabel = (value: string, locale: ProductMetadataLocale) => {
  const normalized = value.trim().toLowerCase();
  const labels: Record<string, [string, string]> = {
    indoor: ["interior", "inomhus"], floor: ["floor", "golv"], wall: ["wall", "vägg"], outdoor: ["outdoor", "utomhus"], "traffic / outdoor": ["traffic and outdoor", "trafik och utomhus"], stair: ["stair", "trappa"], pool: ["pool and wet areas", "pool och våtrum"], facade: ["facade", "fasad"],
  };
  return labels[normalized]?.[locale === "sv" ? 1 : 0] ?? null;
};

const formatApplications = (applications: string[], locale: ProductMetadataLocale) => {
  const values = new Set(applications);
  if (locale === "en" && values.has("interior") && values.has("floor") && values.has("wall")) return "interior floors and walls";
  if (locale === "sv" && values.has("inomhus") && values.has("golv") && values.has("vägg")) return "inomhusgolv och innerväggar";
  if (locale === "en" && values.has("outdoor") && values.has("traffic and outdoor")) return "outdoor and traffic areas";
  if (locale === "sv" && values.has("utomhus") && values.has("trafik och utomhus")) return "utomhus- och trafikytor";
  if (applications.length === 1) return applications[0];
  const last = applications[applications.length - 1];
  return `${applications.slice(0, -1).join(", ")} ${locale === "sv" ? "och" : "and"} ${last}`;
};

const isGeneric = (value: string | null | undefined) => {
  const normalized = value?.trim().toLowerCase();
  return !normalized || normalized.includes("porcelain surface for architectural and professional project applications") || normalized.includes("tileco surface for professional projects") || normalized.includes("tileco-yta för professionella projekt");
};

export function productMetadata(product: TileProduct, locale: ProductMetadataLocale) {
  const name = nameOf(product);
  const size = known(product.marketingSize);
  const finish = known(product.finish);
  const titleParts = [name, size, finish].filter(Boolean);
  const title = `${titleParts.join(" ")} | TileCo`;
  const rawApplications = Array.isArray(product.applications) ? product.applications : [];
  const applications = [...new Set(rawApplications.filter((application): application is string => typeof application === "string").map((application) => applicationLabel(application, locale)).filter((value): value is string => Boolean(value)))];
  const category = categoryLabel(product.category, locale);
  const description = locale === "sv"
    ? applications.length
      ? `${name}${size ? ` är en TileCo-yta i formatet ${size}` : " är en TileCo-yta"}${finish ? ` med ytfinishen ${finish}` : ""}, lämplig för ${formatApplications(applications, locale)} i professionella projekt. Teknisk information finns på begäran.`
      : `${name}${size ? ` är en TileCo-yta i formatet ${size}` : " är en TileCo-yta"}${finish ? ` med ytfinishen ${finish}` : ""}, en ${category} för professionella arkitekturprojekt. Teknisk information finns på begäran.`
    : applications.length
      ? `${name}${size ? ` is a TileCo surface in ${size}` : " is a TileCo surface"}${finish ? ` with a ${finish} finish` : ""}, suitable for ${formatApplications(applications, locale)} in professional projects. Technical information is available on request.`
      : `${name}${size ? ` is a TileCo surface in ${size}` : " is a TileCo surface"}${finish ? ` with a ${finish} finish` : ""}, a ${category} for professional architectural projects. Technical information is available on request.`;
  return { title, description, customDescriptionIsUsable: locale === "sv" ? !isGeneric(product.seo?.descriptionSv) : !isGeneric(product.seo?.descriptionEn), customTitleIsUsable: locale === "sv" ? !isGeneric(product.seo?.titleSv) : !isGeneric(product.seo?.titleEn) };
}
