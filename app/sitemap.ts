import type { MetadataRoute } from "next";
import { siteConfig } from "../config/site";
import { getPublicProducts } from "../lib/cms/products";
import { localizedGuideRoutes } from "../lib/locale-routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const legacyRedirectSlugs = new Set(["falcon-silver-80-160-cm", "falcon-gray-80-160-cm"]);
  const products = (await getPublicProducts()).filter((product) => !legacyRedirectSlugs.has(product.slug));
  const staticPaths = ["", "/products", "/collections", "/surfaces", "/collections/indoor-porcelain", "/collections/marble-surfaces", "/collections/outdoor-porcelain", "/collections/large-format", "/applications", "/for-professionals", "/professionals/architects-designers", "/professionals/contractors", "/professionals/distributors", "/technical", "/buyers", "/about", "/contact", "/request-quote", "/request-sample"];
  const locales = [
    { prefix: "", locale: "en" },
    { prefix: "/sv", locale: "sv" },
  ] as const;
  return locales.flatMap(({ prefix }) => [
    ...staticPaths.map((path) => ({ url: `${base}${prefix}${path}`, lastModified: new Date(), changeFrequency: path ? "monthly" as const : "weekly" as const, priority: path ? .7 : 1 })),
    ...((prefix === "/sv" ? Object.values(localizedGuideRoutes) : Object.keys(localizedGuideRoutes)).map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .7 }))),
    ...products.map((product) => ({ url: `${base}${prefix}/products/${product.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
  ]);
}
