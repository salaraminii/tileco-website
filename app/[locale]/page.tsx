import { HomePage } from "../../components/home-page";
import type { Metadata } from "next";
import { localizedMetadata, siteConfig } from "../../config/site";
import { getPublicTeamMembers } from "../../lib/cms/public";
import { getPublicProducts } from "../../lib/cms/products";
import { getRequestContentBlocks } from "../../lib/cms/content";

export function generateStaticParams() { return [{ locale: "en" }, { locale: "sv" }]; }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "sv" ? "sv" : "en", t = localizedMetadata[locale];
  const path = locale === "sv" ? "/sv" : "/";
  return { title: t.title, description: t.description, alternates: { canonical: path, languages: { en: "/", sv: "/sv", "x-default": "/" } }, openGraph: { title: t.title, description: t.description, url: `${siteConfig.url}${path}`, siteName: siteConfig.name, locale: t.ogLocale, alternateLocale: t.alternateLocale, type: "website", images: [{ url: "/images/tile-lobby-hero.webp", width: 1600, height: 1000, alt: "TileCo porcelain surface in an architectural hospitality interior" }] } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "sv" ? "sv" : "en";
  const [members, products, content] = await Promise.all([getPublicTeamMembers(), getPublicProducts(), getRequestContentBlocks(["homepage.hero", "homepage.professional-buyers", "homepage.architectural-inspiration", "homepage.purchasing-process", "homepage.final-cta"], locale)]);
  return <main><HomePage locale={locale} members={members} products={products} content={content} /></main>;
}
