import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfessionalsLandingPage } from "../../../components/professional-pages";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/for-professionals" : "/for-professionals"; return { title: locale === "sv" ? "För yrkesverksamma | TileCo" : "For Professionals | TileCo", description: locale === "sv" ? "Stöd för professionella projekt, materialval och inköp." : "Support for professional projects, material selection and procurement.", alternates: { canonical, languages: { en: "/for-professionals", sv: "/sv/for-professionals", "x-default": "/for-professionals" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); return <ProfessionalsLandingPage locale={locale}/>; }
