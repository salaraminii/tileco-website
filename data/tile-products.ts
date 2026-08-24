export type TileCategory = "indoor" | "outdoor" | "large-format" | "facade" | "stair" | "pool" | "special";
export type SwedenPriority = "A" | "B" | "C";
export type TileFinish = "Matt" | "Silky Matt" | "Rough Matt" | "Sugar Matt" | "Nano Polish" | "Crystal Polish" | "Matt-Spray" | "Trans" | "Not confirmed";
export type MerchandisingTag = "core" | "large-format" | "outdoor-20mm" | "warm-neutral" | "grey-neutral" | "marble" | "architectural";

export type TileProduct = {
  id: string;
  slug: string;
  brand: "TileCo";
  collection: string;
  variant?: string;
  category: TileCategory;
  marketingSize: string;
  actualSize: string | null;
  widthCm: number | null;
  lengthCm: number | null;
  thicknessMm: number | null;
  finish: TileFinish;
  body: string | null;
  applications: string[];
  tone: string | null;
  look: string | null;
  colors: string[];
  faceCount: number | null;
  swedenPriority: SwedenPriority;
  featured: boolean;
  swedenEdit: boolean;
  merchandisingTags: MerchandisingTag[];
  technical: { waterAbsorption: string | null; slipResistance: string | null; frostResistance: string | null; breakingStrength: string | null; abrasionResistance: string | null; chemicalResistance: string | null; stainResistance: string | null; };
  packing: { piecesPerBox: number | null; sqmPerBox: number | null; boxWeightKg: number | null; boxesPerPallet: number | null; sqmPerPallet: number | null; };
  documents: { technicalSheet: string | null; dop: string | null; ce: string | null; other: string[]; };
  images: { primary: string; detail?: string; secondary?: string; sample?: string; faces?: string[]; };
};

const emptyTechnical: TileProduct["technical"] = { waterAbsorption: null, slipResistance: null, frostResistance: null, breakingStrength: null, abrasionResistance: null, chemicalResistance: null, stainResistance: null };
const emptyPacking: TileProduct["packing"] = { piecesPerBox: null, sqmPerBox: null, boxWeightKg: null, boxesPerPallet: null, sqmPerPallet: null };
const emptyDocuments: TileProduct["documents"] = { technicalSheet: null, dop: null, ce: null, other: [] };
const productImageRoot = "/images/products";
const productPlaceholder = `${productImageRoot}/product-placeholder.webp`;
const materialFaces = (folder: string): TileProduct["images"] => ({
  primary: `${productImageRoot}/${folder}/primary.webp`,
  detail: `${productImageRoot}/${folder}/face-01.webp`,
  secondary: `${productImageRoot}/${folder}/face-02.webp`,
  faces: [`${productImageRoot}/${folder}/face-01.webp`, `${productImageRoot}/${folder}/face-02.webp`],
});

// Verified assets are assigned only where the current TileCo SKU is a trustworthy match.
// Every other SKU deliberately receives the neutral TileCo placeholder rather than a visually similar product.
const verifiedProductImages: Record<string, TileProduct["images"]> = {
  avisa: { primary: `${productImageRoot}/avisa/primary.webp` },
  dayan: materialFaces("dayan"),
  melina: { primary: `${productImageRoot}/melina/primary.webp` },
  "mateo-light-cream": materialFaces("mateo/light-cream"),
  "natali-cream": materialFaces("natali/cream"),
  "prato-a1": materialFaces("prato/a1"),
  "anison-silver": materialFaces("anison/silver"),
  "anison-gray": materialFaces("anison/gray"),
  "london-cream": materialFaces("london/cream"),
  "london-gray": materialFaces("london/gray"),
  "sanches-silver": materialFaces("sanches/silver"),
  "sanches-gray": materialFaces("sanches/gray"),
  "tokyo-gray": materialFaces("tokyo/gray"),
  "pietra-a1": materialFaces("pietra/a1"),
  "pietra-a2": materialFaces("pietra/a2"),
  "pietra-a4": materialFaces("pietra/a4"),
  "raphael-cream": materialFaces("raphael/cream"),
  "raphael-silver": materialFaces("raphael/silver"),
  "raphael-gray": materialFaces("raphael/gray"),
  "raphael-grafito": materialFaces("raphael/grafito"),
  "zagalo-cream-rocky": materialFaces("zagalo/cream-rocky"),
  "zagalo-silver-rocky": materialFaces("zagalo/silver-rocky"),
  "zagalo-grafito-rocky": materialFaces("zagalo/grafito-rocky"),
  "tokyo-cream-75-150-cm": materialFaces("tokyo/cream-75-150"),
  "tokyo-silver-75-150-cm": materialFaces("tokyo/silver-75-150"),
  "tokyo-beige-80-120-cm": materialFaces("tokyo/beige-80-120"),
  "calacatta-gold-80-160-cm": materialFaces("calacatta/gold-80-160"),
  "falcon-cream-80-160-cm": materialFaces("falcon/cream-80-160"),
};

const imagesFor = (slug: string): TileProduct["images"] => verifiedProductImages[slug] ?? { primary: productPlaceholder };

type ProductInput = Omit<TileProduct, "id" | "brand" | "technical" | "packing" | "documents" | "images" | "featured" | "swedenEdit">;
const tile = (input: ProductInput): TileProduct => ({ id: `tileco-${input.slug}`, brand: "TileCo", featured: input.swedenPriority === "A", swedenEdit: input.swedenPriority === "A", technical: { ...emptyTechnical }, packing: { ...emptyPacking }, documents: { ...emptyDocuments, other: [] }, images: imagesFor(input.slug), ...input });

const indoor6060 = (collection: string, variant?: string, tone: string | null = null) => tile({ slug: `${collection}${variant ? `-${variant}` : ""}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "indoor", marketingSize: "60×60 cm", actualSize: "59.5×59.5 cm", widthCm: 59.5, lengthCm: 59.5, thicknessMm: 14, finish: "Matt", body: "White Body", applications: ["Indoor", "Floor"], tone, look: null, colors: tone ? [tone] : [], faceCount: null, swedenPriority: "A", merchandisingTags: ["core", ...(tone?.toLowerCase().includes("cream") ? ["warm-neutral" as const] : [])] });
const product60120 = (collection: string, variant: string, tags: MerchandisingTag[] = ["core", "grey-neutral"]) => tile({ slug: `${collection}-${variant}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "indoor", marketingSize: "60×120 cm", actualSize: null, widthCm: 60, lengthCm: 120, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Indoor", "Floor", "Wall"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "A", merchandisingTags: tags });
const outdoor = (collection: string, variant: string, finish: "Sugar Matt" | "Rough Matt") => tile({ slug: `${collection}-${variant}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "outdoor", marketingSize: "60×60 cm", actualSize: null, widthCm: 60, lengthCm: 60, thicknessMm: 20, finish, body: "Porcelain", applications: ["Outdoor", "Traffic / outdoor"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "A", merchandisingTags: ["core", "outdoor-20mm", "architectural"] });
const large = (collection: string, variant: string, size: string, widthCm: number, lengthCm: number, tags: MerchandisingTag[], priority: SwedenPriority = "B") => tile({ slug: `${collection}-${variant}-${size}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), collection, variant, category: "large-format", marketingSize: size, actualSize: null, widthCm, lengthCm, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Indoor", "Floor", "Wall"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: priority, merchandisingTags: ["large-format", ...tags] });

export const tileProducts: TileProduct[] = [
  indoor6060("Avisa"), indoor6060("Dayan"), indoor6060("Melina"), indoor6060("Mateo", "Light Cream", "Light Cream"), indoor6060("Natali", "Cream", "Cream"), indoor6060("Prato", "A1"),
  product60120("Tokyo", "Silver"), product60120("Tokyo", "Gray"), product60120("London", "Gray"), product60120("London", "Cream", ["core", "warm-neutral"]), product60120("Anison", "Silver"), product60120("Anison", "Gray"), product60120("Cafu", "Silver"), product60120("Cafu", "Gray"), product60120("Cafu", "Grafito"), product60120("Carrara", "Classic", ["core", "marble"]), product60120("Kanzas", "Silver"), product60120("Marrica", "Silver"), product60120("Marrica", "Gray"), product60120("Marrica", "Grafito"), product60120("Sanches", "Silver"), product60120("Sanches", "Gray"),
  outdoor("Pietra", "A1", "Sugar Matt"), outdoor("Pietra", "A2", "Sugar Matt"), outdoor("Pietra", "A4", "Sugar Matt"), outdoor("Raphael", "Cream", "Rough Matt"), outdoor("Raphael", "Silver", "Rough Matt"), outdoor("Raphael", "Gray", "Rough Matt"), outdoor("Raphael", "Grafito", "Rough Matt"), outdoor("Zagalo", "Cream Rocky", "Rough Matt"), outdoor("Zagalo", "Silver Rocky", "Rough Matt"), outdoor("Zagalo", "Grafito Rocky", "Rough Matt"),
  large("Tokyo", "Cream", "75×150 cm", 75, 150, ["warm-neutral"], "A"), large("Tokyo", "Silver", "75×150 cm", 75, 150, ["grey-neutral"], "A"), large("Tokyo", "Beige", "80×120 cm", 80, 120, ["warm-neutral"], "A"), large("Calacatta", "Gold", "80×160 cm", 80, 160, ["marble"], "A"), large("Kanzas", "Silver", "80×160 cm", 80, 160, ["grey-neutral"]), large("Kanzas", "Cream", "80×160 cm", 80, 160, ["warm-neutral"]), large("Kanzas", "Grafito", "80×160 cm", 80, 160, ["grey-neutral"]), large("Falcon", "Cream", "80×160 cm", 80, 160, ["warm-neutral"]), large("Falcon", "Silver", "80×160 cm", 80, 160, ["grey-neutral"]), large("Falcon", "Gray", "80×160 cm", 80, 160, ["grey-neutral"]),
  tile({ slug: "armita", collection: "Armita", category: "facade", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Facade"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }), tile({ slug: "aysan", collection: "Aysan", category: "facade", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Facade"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }), tile({ slug: "anet", collection: "Anet", category: "facade", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Facade"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }),
  tile({ slug: "kanzas-silver-stair", collection: "Kanzas", variant: "Silver Stair", category: "stair", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Stair"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }), tile({ slug: "kanzas-silver-u-stair", collection: "Kanzas", variant: "Silver U-Stair", category: "stair", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Stair"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }),
  tile({ slug: "sky-series", collection: "Sky", variant: "Series", category: "pool", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Pool"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] }), tile({ slug: "sydney", collection: "Sydney", category: "pool", marketingSize: "Not confirmed", actualSize: null, widthCm: null, lengthCm: null, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Pool"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "B", merchandisingTags: ["architectural"] })
];

export const swedenEditProducts = tileProducts.filter((product) => product.swedenEdit);
export const tileProductBySlug = (slug: string) => tileProducts.find((product) => product.slug === slug);
export const getProductBySlug = tileProductBySlug;

export function getRelatedProducts(product: TileProduct, limit = 4) {
  return tileProducts
    .filter((candidate) => candidate.slug !== product.slug)
    .map((candidate) => ({
      candidate,
      score: (candidate.marketingSize === product.marketingSize ? 8 : 0)
        + (candidate.finish === product.finish ? 4 : 0)
        + (candidate.tone && candidate.tone === product.tone ? 2 : 0)
        + (candidate.category === product.category ? 2 : 0)
        + (candidate.swedenEdit ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.collection.localeCompare(b.candidate.collection))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
