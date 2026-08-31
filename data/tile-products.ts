export type TileCategory = "indoor" | "outdoor" | "large-format" | "facade" | "stair" | "pool" | "special";
export type SwedenPriority = "A" | "B" | "C";
export type TileFinish = "Matt" | "Silky Matt" | "Rough Matt" | "Sugar Matt" | "Nano Polish" | "Crystal Polish" | "Matt-Spray" | "Trans" | "Not confirmed";
export type MerchandisingTag = "core" | "large-format" | "outdoor-20mm" | "warm-neutral" | "grey-neutral" | "marble" | "architectural";
export type ProductImageQuality = "high" | "medium" | "low";
export type ProductApplicationImageSource = "verified_sku" | "verified_family" | "generated" | "inspiration";
export type ProductApplicationImage = { role: "application_1" | "application_2"; url: string; source: ProductApplicationImageSource };

export type TileProduct = {
  id: string;
  slug: string;
  familyKey: string;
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
  seo?: { titleEn: string | null; descriptionEn: string | null; titleSv: string | null; descriptionSv: string | null; };
  images: { card?: string; primary: string; detail?: string; secondary?: string; sample?: string; faces?: string[]; applications?: ProductApplicationImage[]; imageQuality: ProductImageQuality; };
};

const emptyTechnical: TileProduct["technical"] = { waterAbsorption: null, slipResistance: null, frostResistance: null, breakingStrength: null, abrasionResistance: null, chemicalResistance: null, stainResistance: null };
const emptyPacking: TileProduct["packing"] = { piecesPerBox: null, sqmPerBox: null, boxWeightKg: null, boxesPerPallet: null, sqmPerPallet: null };
const emptyDocuments: TileProduct["documents"] = { technicalSheet: null, dop: null, ce: null, other: [] };
const productImageRoot = "/images/products";
const familyKeyBySlug: Record<string, string> = {
  "anison-silver": "anison", "anison-gray": "anison", "cafu-silver": "cafu", "cafu-gray": "cafu", "cafu-grafito": "cafu", "london-gray": "london", "london-cream": "london", "marrica-silver": "marrica", "marrica-gray": "marrica", "marrica-grafito": "marrica", "sanches-silver": "sanches", "sanches-gray": "sanches", "pietra-a1": "pietra", "pietra-a2": "pietra", "pietra-a4": "pietra", "raphael-cream": "raphael", "raphael-silver": "raphael", "raphael-gray": "raphael", "raphael-grafito": "raphael", "zagalo-cream-rocky": "zagalo", "zagalo-silver-rocky": "zagalo", "zagalo-grafito-rocky": "zagalo", "tokyo-silver": "tokyo", "tokyo-gray": "tokyo", "tokyo-cream-75-150-cm": "tokyo", "tokyo-silver-75-150-cm": "tokyo", "tokyo-beige-80-120-cm": "tokyo", "kanzas-silver": "kanzas", "kanzas-silver-80-160-cm": "kanzas", "kanzas-cream-80-160-cm": "kanzas", "kanzas-grafito-80-160-cm": "kanzas", "kanzas-silver-stair": "kanzas-stair", "kanzas-silver-u-stair": "kanzas-stair", "falcon-cream-80-160-cm": "falcon", "falcon-white-80-160-cm": "falcon", "falcon-black-80-160-cm": "falcon",
};
const productPlaceholder: TileProduct["images"] = { card: `${productImageRoot}/product-placeholder-card.webp`, primary: `${productImageRoot}/product-placeholder.webp`, imageQuality: "medium" };
const materialImages = (folder: string, imageQuality: ProductImageQuality, hasDetail = false): TileProduct["images"] => ({
  card: `${productImageRoot}/${folder}/card.webp`,
  primary: `${productImageRoot}/${folder}/primary.webp`,
  ...(hasDetail ? { detail: `${productImageRoot}/${folder}/detail.webp` } : {}),
  imageQuality,
});
const generatedGalleryImages = (folder: string, imageQuality: ProductImageQuality): TileProduct["images"] => ({
  ...materialImages(folder, imageQuality),
  detail: `${productImageRoot}/${folder}/product-01.webp`,
  secondary: `${productImageRoot}/${folder}/product-02.webp`,
  applications: [1, 2].map((index) => ({ role: `application_${index}` as "application_1" | "application_2", url: `${productImageRoot}/${folder}/application-0${index}.webp`, source: "generated" as const })),
});

// Verified assets are assigned only where the current TileCo SKU is a trustworthy match.
// Every other SKU deliberately receives the neutral TileCo placeholder rather than a visually similar product.
const verifiedProductImages: Record<string, TileProduct["images"]> = {
  avisa: generatedGalleryImages("avisa", "high"), dayan: generatedGalleryImages("dayan", "low"), melina: generatedGalleryImages("melina", "high"),
  "mateo-light-cream": generatedGalleryImages("mateo/light-cream", "low"), "natali-cream": generatedGalleryImages("natali/cream", "low"), "prato-a1": generatedGalleryImages("prato/a1", "low"),
  "anison-silver": generatedGalleryImages("anison/silver", "low"), "anison-gray": { ...generatedGalleryImages("anison/gray", "low"), primary: `${productImageRoot}/anison/gray/product-01.webp` }, "london-cream": generatedGalleryImages("london/cream", "low"), "london-gray": generatedGalleryImages("london/gray", "low"),
  "sanches-silver": generatedGalleryImages("sanches/silver", "medium"), "sanches-gray": generatedGalleryImages("sanches/gray", "medium"), "tokyo-gray": generatedGalleryImages("tokyo/gray", "medium"),
  "pietra-a1": generatedGalleryImages("pietra/a1", "low"), "pietra-a2": generatedGalleryImages("pietra/a2", "low"), "pietra-a4": generatedGalleryImages("pietra/a4", "low"),
  "raphael-cream": generatedGalleryImages("raphael/cream", "low"), "raphael-silver": generatedGalleryImages("raphael/silver", "low"), "raphael-gray": generatedGalleryImages("raphael/gray", "low"), "raphael-grafito": generatedGalleryImages("raphael/grafito", "low"),
  "zagalo-cream-rocky": generatedGalleryImages("zagalo/cream-rocky", "low"), "zagalo-silver-rocky": generatedGalleryImages("zagalo/silver-rocky", "low"), "zagalo-grafito-rocky": generatedGalleryImages("zagalo/grafito-rocky", "low"),
  "kanzas-silver": { ...generatedGalleryImages("kanzas/silver", "medium"), primary: `${productImageRoot}/kanzas/silver-60-120/primary.webp`, card: `${productImageRoot}/kanzas/silver-60-120/card.webp` },
  "tokyo-silver": generatedGalleryImages("tokyo", "medium"),
  "cafu-silver": generatedGalleryImages("cafu/silver", "medium"), "cafu-gray": generatedGalleryImages("cafu/gray", "medium"),
  "marrica-silver": generatedGalleryImages("marrica/silver", "medium"), "marrica-gray": { ...generatedGalleryImages("marrica/gray", "medium"), primary: `${productImageRoot}/marrica/gray/product-01.webp` },
  "cafu-grafito": generatedGalleryImages("cafu/grafito", "medium"), "marrica-grafito": generatedGalleryImages("marrica/grafito", "medium"),
  "carrara-classic": generatedGalleryImages("carrara/classic", "medium"),
  "kanzas-silver-80-160-cm": generatedGalleryImages("kanzas/silver-80-160", "medium"), "kanzas-grafito-80-160-cm": generatedGalleryImages("kanzas/grafito-80-160", "medium"),
  "kanzas-silver-stair": generatedGalleryImages("kanzas/silver-stair", "low"), "kanzas-silver-u-stair": generatedGalleryImages("kanzas/silver-u-stair", "low"),
  sydney: generatedGalleryImages("sydney", "medium"),
  "tokyo-cream-75-150-cm": generatedGalleryImages("tokyo/cream-75-150", "medium"), "tokyo-silver-75-150-cm": generatedGalleryImages("tokyo/silver-75-150", "medium"), "tokyo-beige-80-120-cm": generatedGalleryImages("tokyo/beige-80-120", "low"),
  "calacatta-gold-80-160-cm": generatedGalleryImages("calacatta/gold-80-160", "medium"), "falcon-cream-80-160-cm": generatedGalleryImages("falcon/cream-80-160", "medium"), "falcon-white-80-160-cm": generatedGalleryImages("falcon/white-80-160", "medium"), "falcon-black-80-160-cm": generatedGalleryImages("falcon/black-80-160", "medium"),
};

const imagesFor = (slug: string): TileProduct["images"] => verifiedProductImages[slug] ?? productPlaceholder;

type ProductInput = Omit<TileProduct, "id" | "brand" | "familyKey" | "technical" | "packing" | "documents" | "images" | "featured" | "swedenEdit">;
const tile = (input: ProductInput): TileProduct => ({ id: `tileco-${input.slug}`, brand: "TileCo", featured: input.swedenPriority === "A", swedenEdit: input.swedenPriority === "A", technical: { ...emptyTechnical }, packing: { ...emptyPacking }, documents: { ...emptyDocuments, other: [] }, images: imagesFor(input.slug), ...input, familyKey: familyKeyBySlug[input.slug] ?? input.slug });

const indoor6060 = (collection: string, variant?: string, tone: string | null = null) => tile({ slug: `${collection}${variant ? `-${variant}` : ""}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "indoor", marketingSize: "60×60 cm", actualSize: "59.5×59.5 cm", widthCm: 59.5, lengthCm: 59.5, thicknessMm: 14, finish: "Matt", body: "White Body", applications: ["Indoor", "Floor"], tone, look: null, colors: tone ? [tone] : [], faceCount: null, swedenPriority: "A", merchandisingTags: ["core", ...(tone?.toLowerCase().includes("cream") ? ["warm-neutral" as const] : [])] });
const product60120 = (collection: string, variant: string, tags: MerchandisingTag[] = ["core", "grey-neutral"]) => tile({ slug: `${collection}-${variant}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "indoor", marketingSize: "60×120 cm", actualSize: null, widthCm: 60, lengthCm: 120, thicknessMm: null, finish: "Not confirmed", body: null, applications: ["Indoor", "Floor", "Wall"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "A", merchandisingTags: tags });
const verifiedSilkyMatt60120 = (collection: string, variant: string, faceCount: number) => tile({ slug: `${collection}-${variant}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "indoor", marketingSize: "60×120 cm", actualSize: null, widthCm: 60, lengthCm: 120, thicknessMm: 7, finish: "Silky Matt", body: "White Body", applications: ["Indoor", "Floor", "Wall"], tone: null, look: null, colors: [], faceCount, swedenPriority: "A", merchandisingTags: ["core", "grey-neutral"] });
const outdoor = (collection: string, variant: string, finish: "Sugar Matt" | "Rough Matt") => tile({ slug: `${collection}-${variant}`.toLowerCase().replace(/\s+/g, "-"), collection, variant, category: "outdoor", marketingSize: "60×60 cm", actualSize: null, widthCm: 60, lengthCm: 60, thicknessMm: 20, finish, body: "Porcelain", applications: ["Outdoor", "Traffic / outdoor"], tone: null, look: null, colors: [], faceCount: null, swedenPriority: "A", merchandisingTags: ["core", "outdoor-20mm", "architectural"] });
const large = (collection: string, variant: string, size: string, widthCm: number, lengthCm: number, tags: MerchandisingTag[], priority: SwedenPriority = "B", finish: TileFinish = "Not confirmed", thicknessMm: number | null = null, body: string | null = null, faceCount: number | null = null) => tile({ slug: `${collection}-${variant}-${size}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), collection, variant, category: "large-format", marketingSize: size, actualSize: null, widthCm, lengthCm, thicknessMm, finish, body, applications: ["Indoor", "Floor", "Wall"], tone: null, look: null, colors: [], faceCount, swedenPriority: priority, merchandisingTags: ["large-format", ...tags] });

export const tileProducts: TileProduct[] = [
  indoor6060("Avisa"), indoor6060("Dayan"), indoor6060("Melina"), indoor6060("Mateo", "Light Cream", "Light Cream"), indoor6060("Natali", "Cream", "Cream"), indoor6060("Prato", "A1"),
  product60120("Tokyo", "Silver"), product60120("Tokyo", "Gray"), product60120("London", "Gray"), product60120("London", "Cream", ["core", "warm-neutral"]), product60120("Anison", "Silver"), product60120("Anison", "Gray"), verifiedSilkyMatt60120("Cafu", "Silver", 6), verifiedSilkyMatt60120("Cafu", "Gray", 6), product60120("Cafu", "Grafito"), product60120("Carrara", "Classic", ["core", "marble"]), verifiedSilkyMatt60120("Kanzas", "Silver", 6), verifiedSilkyMatt60120("Marrica", "Silver", 4), verifiedSilkyMatt60120("Marrica", "Gray", 4), product60120("Marrica", "Grafito"), product60120("Sanches", "Silver"), product60120("Sanches", "Gray"),
  outdoor("Pietra", "A1", "Sugar Matt"), outdoor("Pietra", "A2", "Sugar Matt"), outdoor("Pietra", "A4", "Sugar Matt"), outdoor("Raphael", "Cream", "Rough Matt"), outdoor("Raphael", "Silver", "Rough Matt"), outdoor("Raphael", "Gray", "Rough Matt"), outdoor("Raphael", "Grafito", "Rough Matt"), outdoor("Zagalo", "Cream Rocky", "Rough Matt"), outdoor("Zagalo", "Silver Rocky", "Rough Matt"), outdoor("Zagalo", "Grafito Rocky", "Rough Matt"),
  large("Tokyo", "Cream", "75×150 cm", 75, 150, ["warm-neutral"], "A"), large("Tokyo", "Silver", "75×150 cm", 75, 150, ["grey-neutral"], "A"), large("Tokyo", "Beige", "80×120 cm", 80, 120, ["warm-neutral"], "A"), large("Calacatta", "Gold", "80×160 cm", 80, 160, ["marble"], "A", "Nano Polish", 10, "White Body", 5), large("Kanzas", "Silver", "80×160 cm", 80, 160, ["grey-neutral"], "B", "Nano Polish", 10, "White Body", 8), large("Kanzas", "Cream", "80×160 cm", 80, 160, ["warm-neutral"]), large("Kanzas", "Grafito", "80×160 cm", 80, 160, ["grey-neutral"], "B", "Nano Polish", 10, "White Body", 8), large("Falcon", "Cream", "80×160 cm", 80, 160, ["warm-neutral"], "B", "Nano Polish", 10, "White Body"), large("Falcon", "White", "80×160 cm", 80, 160, ["grey-neutral"], "B", "Nano Polish", 10, "White Body"), large("Falcon", "Black", "80×160 cm", 80, 160, ["grey-neutral"], "B", "Nano Polish", 10, "White Body"),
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
