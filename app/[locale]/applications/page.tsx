import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationsPage } from "../../../components/core-pages";
import { getPublicProducts } from "../../../lib/cms/products";
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ use?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/applications" : "/applications"; return { title: locale === "sv" ? "Användningsområden" : "Applications", description: locale === "sv" ? "Porslin och keramik för professionella projekt." : "Porcelain and ceramic surfaces for professional projects.", alternates: { canonical, languages: { en: "/applications", sv: "/sv/applications", "x-default": "/applications" } } }; }
export default async function Page({ params, searchParams }: Props) { const [{ locale }, query, products] = await Promise.all([params, searchParams, getPublicProducts()]); if (locale !== "en" && locale !== "sv") notFound(); return <ApplicationsPage locale={locale} products={products} selectedUse={query.use}/>; }
