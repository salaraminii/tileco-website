import type { TileProduct } from "./tile-products";

export const marketStyleCategories = [
  "Limestone & Soft Stone",
  "Concrete & Mineral",
  "Nordic Stone",
  "Marble",
  "Dark Stone & Statement Surfaces",
  "Textured Natural Stone",
  "Sand & Warm Neutrals",
] as const;
export type MarketStyleCategory = (typeof marketStyleCategories)[number];

export const marketColourFamilies = [
  "Warm Beige", "Light Beige", "Ivory", "Bone", "Cream", "Sand", "Greige",
  "Warm Grey", "Light Grey", "Dark Grey", "White", "Warm White", "Taupe", "Black", "Brown",
] as const;
export type MarketColourFamily = (typeof marketColourFamilies)[number];

export type MarketTaxonomy = {
  style: MarketStyleCategory;
  colour: MarketColourFamily;
};

const taxonomy: Record<string, MarketTaxonomy> = {};
const assign = (slugs: string[], style: MarketStyleCategory, colour: MarketColourFamily) => slugs.forEach((slug) => { taxonomy[slug] = { style, colour }; });

assign(["mateo-light-cream", "natali-cream", "pietra-a1", "pietra-a2"], "Limestone & Soft Stone", "Cream");
assign(["dayan", "melina", "prato-a1"], "Limestone & Soft Stone", "Light Beige");
assign(["pietra-a4"], "Limestone & Soft Stone", "Greige");
assign(["tokyo-silver", "tokyo-gray", "tokyo-cream-75-150-cm", "tokyo-silver-75-150-cm", "tokyo-beige-80-120-cm", "cafu-silver", "cafu-gray"], "Concrete & Mineral", "Light Grey");
assign(["london-gray", "anison-gray", "anison-silver", "sanches-gray", "sanches-silver"], "Nordic Stone", "Warm Grey");
assign(["kanzas-silver", "marrica-silver", "kanzas-silver-80-160-cm"], "Nordic Stone", "Light Grey");
assign(["marrica-gray"], "Nordic Stone", "Warm Grey");
assign(["carrara-classic"], "Marble", "White");
assign(["calacatta-gold-80-160-cm", "falcon-white-80-160-cm"], "Marble", "Warm White");
assign(["falcon-cream-80-160-cm"], "Marble", "Cream");
assign(["cafu-grafito", "marrica-grafito", "raphael-grafito", "zagalo-grafito-rocky", "falcon-black-80-160-cm"], "Dark Stone & Statement Surfaces", "Dark Grey");
assign(["raphael-cream", "raphael-silver", "raphael-gray", "zagalo-cream-rocky", "zagalo-silver-rocky", "kanzas-silver-stair", "kanzas-silver-u-stair"], "Textured Natural Stone", "Warm Grey");
assign(["raphael-cream", "zagalo-cream-rocky"], "Textured Natural Stone", "Cream");
assign(["london-cream", "tokyo-cream-75-150-cm"], "Sand & Warm Neutrals", "Warm Beige");

const hiddenSlugs = new Set(["kanzas-cream-80-160-cm", "armita", "aysan", "anet", "sky-series"]);

/** Returns only the market taxonomy for public products; hidden products are excluded. */
export function marketTaxonomyFor(product: Pick<TileProduct, "slug">): MarketTaxonomy | undefined {
  if (hiddenSlugs.has(product.slug)) return undefined;
  return taxonomy[product.slug];
}

export const marketTaxonomyBySlug: Readonly<Record<string, MarketTaxonomy>> = taxonomy;
