import { siteConfig } from "../../config/site";
import type { TileProduct } from "../../data/tile-products";
import { productMetadata } from "./product-metadata";

export type Locale = "en" | "sv";

const absoluteUrl = (path: string) => new URL(path, `${siteConfig.url}/`).toString();

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.business.companyName,
    url: siteConfig.url,
    email: siteConfig.business.email,
    telephone: siteConfig.business.phoneRaw,
    address: { "@type": "PostalAddress", addressLocality: "Örebro", addressCountry: "SE" },
  };
}

export function websiteSchema(locale: Locale) {
  return { "@context": "https://schema.org", "@type": "WebSite", name: siteConfig.name, url: siteConfig.url, inLanguage: locale === "sv" ? "sv-SE" : "en-SE" };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })) };
}

export function productSchema(product: TileProduct, locale: Locale) {
  const metadata = productMetadata(product, locale);
  const description = metadata.customDescriptionIsUsable ? (locale === "sv" ? product.seo?.descriptionSv : product.seo?.descriptionEn) : metadata.description;
  const properties = [
    ["Size", product.marketingSize], ["Finish", product.finish], ["Thickness", product.thicknessMm ? `${product.thicknessMm} mm` : null],
    ["Body", product.body], ["Collection", product.collection],
  ].filter((entry): entry is [string, string] => Boolean(entry[1] && entry[1] !== "Not confirmed"));
  return {
    "@context": "https://schema.org", "@type": "Product", name: `${product.collection}${product.variant ? ` ${product.variant}` : ""}`,
    image: absoluteUrl(product.images.primary), ...(description ? { description } : {}), category: product.category,
    material: product.brand === "TileCo" ? (product.body === "Ceramic" ? "Ceramic" : product.body === "Porcelain" ? "Porcelain" : undefined) : undefined,
    ...(product.variant ? { color: product.variant } : {}), brand: { "@type": "Brand", name: "TileCo" },
    additionalProperty: properties.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
  };
}

// Offers, pricing, reviews, ratings and manufacturer identity are intentionally
// omitted: TileCo does not publish those verified public facts.
