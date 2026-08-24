import type { MetadataRoute } from "next";
import { products } from "../data/products";
import { siteConfig } from "../config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticPaths = ["", "/products", "/collections", "/applications", "/buyers", "/about", "/contact", "/request-quote"];
  const locales = [
    { prefix: "", locale: "en" },
    { prefix: "/sv", locale: "sv" },
  ] as const;
  return locales.flatMap(({ prefix }) => [
    ...staticPaths.map((path) => ({ url: `${base}${prefix}${path}`, lastModified: new Date(), changeFrequency: path ? "monthly" as const : "weekly" as const, priority: path ? .7 : 1 })),
    ...products.map((product) => ({ url: `${base}${prefix}/products/${product.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
  ]);
}
