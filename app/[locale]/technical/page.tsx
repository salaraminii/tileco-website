import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TechnicalPage } from "../../../components/technical-page";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/technical" : "/technical"; return { title: locale === "en" ? "Technical Information" : "Teknisk information", description: locale === "en" ? "TileCo technical and documentation support for professional surface specification." : "TileCos stöd för teknisk information och dokumentation vid professionell ytspecifikation.", alternates: { canonical, languages: { en: "/technical", sv: "/sv/technical", "x-default": "/technical" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); return <TechnicalPage locale={locale}/>; }
