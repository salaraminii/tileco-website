import { HomePage } from "../../components/home-page";
import type { Metadata } from "next";
import { localizedMetadata, siteConfig } from "../../config/site";

export function generateStaticParams() { return [{ locale: "en" }, { locale: "sv" }]; }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "sv" ? "sv" : "en", t = localizedMetadata[locale];
  return { title: t.title, description: t.description, alternates: { canonical: `/${locale}`, languages: { en: "/en", sv: "/sv" } }, openGraph: { title: t.title, description: t.description, url: `${siteConfig.url}/${locale}`, siteName: siteConfig.name, locale: t.ogLocale, alternateLocale: t.alternateLocale, type: "website", images: [{ url: "/images/tile-lobby-hero.webp", width: 1600, height: 1000, alt: "TileCo porcelain surface in an architectural hospitality interior" }] } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <main><HomePage locale={locale === "sv" ? "sv" : "en"} /></main>;
}
