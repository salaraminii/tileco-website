import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuyersPage } from "../../../components/core-pages";
import { getRequestContentBlock } from "../../../lib/cms/content";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/buyers" : "/buyers"; return { title: locale === "sv" ? "För inköpare" : "For Buyers", description: locale === "sv" ? "B2B-leverans av kakel för professionella inköp." : "B2B tile supply for professional procurement.", alternates: { canonical, languages: { en: "/buyers", sv: "/sv/buyers", "x-default": "/buyers" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); return <BuyersPage contentBlock={await getRequestContentBlock("buyers.intro", locale)} locale={locale}/>; }
