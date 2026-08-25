import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfessionalPage, professionalPages, type ProfessionalSlug } from "../../../../components/professional-pages";

type Props = { params: Promise<{ locale: string; audience: string }> };
const supported = Object.keys(professionalPages) as ProfessionalSlug[];

export function generateStaticParams() { return ["en", "sv"].flatMap((locale) => supported.map((audience) => ({ locale, audience }))); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale, audience } = await params; if ((locale !== "en" && locale !== "sv") || !supported.includes(audience as ProfessionalSlug)) return {}; const content = professionalPages[audience as ProfessionalSlug].copy[locale]; const canonical = locale === "sv" ? `/sv/professionals/${audience}` : `/professionals/${audience}`; return { title: content.title, description: content.intro, alternates: { canonical, languages: { en: `/professionals/${audience}`, sv: `/sv/professionals/${audience}`, "x-default": `/professionals/${audience}` } } }; }
export default async function Page({ params }: Props) { const { locale, audience } = await params; if ((locale !== "en" && locale !== "sv") || !supported.includes(audience as ProfessionalSlug)) notFound(); return <ProfessionalPage locale={locale} slug={audience as ProfessionalSlug}/>; }
