import type { MetadataRoute } from "next";
import { products } from "../data/products";
import { siteConfig } from "../config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticPaths = ["", "/products", "/collections", "/applications", "/buyers", "/about", "/contact", "/request-quote"];
  return siteConfig.supportedLocales.flatMap((locale) => [
    ...staticPaths.map((path) => ({ url: `${base}/${locale}${path}`, lastModified: new Date(), changeFrequency: path ? "monthly" as const : "weekly" as const, priority: path ? .7 : 1 })),
    ...products.map((product) => ({ url: `${base}/${locale}/products/${product.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
  ]);
}
