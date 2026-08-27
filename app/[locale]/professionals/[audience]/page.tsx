import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfessionalPage, professionalPages, type ProfessionalSlug } from "../../../../components/professional-pages";
import { JsonLd } from "../../../../components/json-ld";
import { breadcrumbSchema } from "../../../../lib/seo/structured-data";

type Props = { params: Promise<{ locale: string; audience: string }> };
const supported = Object.keys(professionalPages) as ProfessionalSlug[];

export function generateStaticParams() { return ["en", "sv"].flatMap((locale) => supported.map((audience) => ({ locale, audience }))); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale, audience } = await params; if ((locale !== "en" && locale !== "sv") || !supported.includes(audience as ProfessionalSlug)) return {}; const content = professionalPages[audience as ProfessionalSlug].copy[locale]; const canonical = locale === "sv" ? `/sv/professionals/${audience}` : `/professionals/${audience}`; return { title: content.title, description: content.intro, alternates: { canonical, languages: { en: `/professionals/${audience}`, sv: `/sv/professionals/${audience}`, "x-default": `/professionals/${audience}` } } }; }
export default async function Page({ params }: Props) { const { locale, audience } = await params; if ((locale !== "en" && locale !== "sv") || !supported.includes(audience as ProfessionalSlug)) notFound(); const content = professionalPages[audience as ProfessionalSlug].copy[locale]; const base = locale === "sv" ? "/sv" : ""; return <><JsonLd data={breadcrumbSchema([{ name: locale === "sv" ? "Hem" : "Home", path: locale === "sv" ? "/sv" : "/" }, { name: locale === "sv" ? "För yrkesverksamma" : "For professionals", path: `${base}/buyers` }, { name: content.title, path: `${base}/professionals/${audience}` }])} /><ProfessionalPage locale={locale} slug={audience as ProfessionalSlug}/></>; }
