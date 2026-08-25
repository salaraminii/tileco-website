import type { TileProduct } from "../../data/tile-products";

export type VariantAttribute = "color" | "size" | "finish" | "type";
export const variantType = (product: TileProduct) => product.category === "stair" ? product.variant?.replace(/^Silver\s+/, "") ?? "Standard" : product.category === "outdoor" && /^A\d+$/i.test(product.variant ?? "") ? product.variant ?? "Standard" : "Standard";
export const variantColor = (product: TileProduct) => product.category === "stair" ? "Silver" : product.category === "outdoor" && /^A\d+$/i.test(product.variant ?? "") ? "Standard" : product.variant ?? product.tone ?? "Standard";
export const variantSize = (product: TileProduct) => product.marketingSize === "Not confirmed" ? "Format on request" : product.marketingSize;
export const variantFinish = (product: TileProduct) => product.finish === "Not confirmed" ? "Finish on request" : product.finish;
export const variantValue = (product: TileProduct, attribute: VariantAttribute) => attribute === "color" ? variantColor(product) : attribute === "size" ? variantSize(product) : attribute === "finish" ? variantFinish(product) : variantType(product);
export const variantValues = (members: TileProduct[], attribute: VariantAttribute) => [...new Set(members.map((product) => variantValue(product, attribute)))];
export const matchesVariantSelection = (product: TileProduct, selection: Partial<Record<VariantAttribute, string>>) => (Object.entries(selection) as [VariantAttribute, string | undefined][]).every(([attribute, value]) => !value || variantValue(product, attribute) === value);

export type ProductFamily = { key: string; members: TileProduct[]; representative: TileProduct; colors: string[]; sizes: string[]; finishes: string[] };
const rank = (product: TileProduct) => ({ A: 0, B: 10, C: 20 }[product.swedenPriority] + (product.featured ? -2 : 0));
const unique = (values: string[]) => [...new Set(values)];

export function getProductFamilies(products: TileProduct[]): ProductFamily[] {
  const groups = new Map<string, TileProduct[]>();
  for (const product of products) groups.set(product.familyKey, [...(groups.get(product.familyKey) ?? []), product]);
  return [...groups.entries()].map(([key, members]) => {
    const ordered = [...members].sort((a, b) => rank(a) - rank(b) || a.slug.localeCompare(b.slug));
    return { key, members: ordered, representative: ordered[0], colors: unique(ordered.map(variantColor)), sizes: unique(ordered.map(variantSize)), finishes: unique(ordered.map(variantFinish)) };
  });
}

export function findCompatibleVariant(members: TileProduct[], current: TileProduct, change: Partial<{ color: string; size: string; finish: string }>) {
  const color = change.color ?? variantColor(current), size = change.size ?? variantSize(current), finish = change.finish ?? variantFinish(current);
  return members.find((product) => variantColor(product) === color && variantSize(product) === size && variantFinish(product) === finish)
    ?? members.find((product) => variantColor(product) === color && variantSize(product) === size)
    ?? members.find((product) => variantColor(product) === color)
    ?? members.find((product) => variantSize(product) === size)
    ?? members[0];
}

export function getFamilyQualityIssues(products: TileProduct[]) {
  return getProductFamilies(products).flatMap((family) => {
    const seen = new Set<string>(), issues: string[] = [];
    for (const product of family.members) { const combo = `${variantColor(product)}|${variantSize(product)}|${variantFinish(product)}`; if (seen.has(combo)) issues.push(`${family.key}: duplicate ${combo}`); seen.add(combo); }
    const categories = unique(family.members.map((product) => product.category));
    if (categories.length > 1 && !categories.every((category) => category === "indoor" || category === "large-format")) issues.push(`${family.key}: mixed categories ${categories.join(", ")}`);
    return issues;
  });
}
