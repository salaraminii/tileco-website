import type { TileProduct } from "../../data/tile-products";

export type ArchitecturalCollectionSlug = "indoor-porcelain" | "marble-surfaces" | "outdoor-porcelain" | "large-format";
export type ArchitecturalCollection = {
  slug: ArchitecturalCollectionSlug;
  image: string;
  filter: (product: TileProduct) => boolean;
  copy: Record<"en" | "sv", { name: string; short: string; description: string; imageAlt: string }>;
};

/**
 * These public collection directions are deliberately derived from fields held
 * in the live catalogue. They are discovery layers, not invented product ranges.
 */
export const architecturalCollections: ArchitecturalCollection[] = [
  {
    slug: "indoor-porcelain",
    image: "/images/application-kitchen.webp",
    filter: (product) => product.category === "indoor",
    copy: {
      en: { name: "Indoor Porcelain", short: "Focused formats for considered interiors.", description: "A concise selection of indoor porcelain surfaces for residential, hospitality and commercial specification.", imageAlt: "Indoor porcelain surface in a restrained architectural kitchen" },
      sv: { name: "Inomhusporslin", short: "Utvalda format för genomtänkta interiörer.", description: "Ett koncentrerat urval av porslinsytor för inomhusmiljöer inom bostad, hotell och kommersiella projekt.", imageAlt: "Porslinsyta för inomhusmiljö i ett återhållet arkitektoniskt kök" },
    },
  },
  {
    slug: "marble-surfaces",
    image: "/images/architectural-lobby-porcelain.webp",
    filter: (product) => product.merchandisingTags.includes("marble"),
    copy: {
      en: { name: "Marble Surfaces", short: "Expressive veining, porcelain practicality.", description: "Marble-direction porcelain for projects that need a more distinct material gesture without losing specification clarity.", imageAlt: "Marble-direction porcelain in a calm architectural lobby" },
      sv: { name: "Marmorytor", short: "Uttrycksfull ådring med porslinets praktiska egenskaper.", description: "Porslin med marmorkänsla för projekt som behöver ett tydligare materialuttryck och fortsatt tydlig specifikation.", imageAlt: "Porslin med marmorkänsla i en lugn arkitektonisk lobby" },
    },
  },
  {
    slug: "outdoor-porcelain",
    image: "/images/application-outdoor.webp",
    filter: (product) => product.category === "outdoor",
    copy: {
      en: { name: "Outdoor Porcelain", short: "Composed surfaces for exterior movement.", description: "Outdoor porcelain formats selected for terraces, entrances and other exterior project conditions.", imageAlt: "Outdoor porcelain across a composed architectural terrace" },
      sv: { name: "Utomhusporslin", short: "Komponerade ytor för miljöer utomhus.", description: "Utomhusformat i porslin för terrasser, entréer och andra exteriöra projektförutsättningar.", imageAlt: "Utomhusporslin i en genomtänkt arkitektonisk terrass" },
    },
  },
  {
    slug: "large-format",
    image: "/images/tile-lobby-hero.webp",
    filter: (product) => product.category === "large-format",
    copy: {
      en: { name: "Large Format", short: "Continuity at an architectural scale.", description: "Large-format porcelain for expansive walls and floors where surface continuity is part of the design intent.", imageAlt: "Large-format porcelain in a premium hospitality interior" },
      sv: { name: "Storformat", short: "Kontinuitet i arkitektonisk skala.", description: "Storformatsporslin för väggar och golv där materialets kontinuitet är en del av gestaltningen.", imageAlt: "Storformatsporslin i en exklusiv hotellmiljö" },
    },
  },
];

export function getArchitecturalCollection(slug: string) {
  return architecturalCollections.find((collection) => collection.slug === slug);
}

export function productsForArchitecturalCollection(collection: ArchitecturalCollection, products: TileProduct[]) {
  return products.filter(collection.filter);
}
