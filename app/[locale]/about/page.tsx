import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPage } from "../../../components/core-pages";
import { getRequestContentBlock } from "../../../lib/cms/content";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/about" : "/about"; return { title: locale === "sv" ? "Om TileCo" : "About TileCo", description: locale === "sv" ? "B2B sourcingpartner för porslin och keramik." : "A B2B sourcing partner for porcelain and ceramic surfaces.", alternates: { canonical, languages: { en: "/about", sv: "/sv/about", "x-default": "/about" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); return <AboutPage contentBlock={await getRequestContentBlock("about.intro", locale)} locale={locale}/>; }
