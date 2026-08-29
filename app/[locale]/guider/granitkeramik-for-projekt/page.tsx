import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "sv") return {}; return { title: "Granitkeramik för arkitektoniska projekt", description: "En praktisk guide till val av granitkeramik, format och ytbehandlingar för arkitektoniska och kommersiella projekt.", alternates: { canonical: "/sv/guider/granitkeramik-for-projekt", languages: { en: "/guides/porcelain-tiles-for-projects", sv: "/sv/guider/granitkeramik-for-projekt", "x-default": "/guides/porcelain-tiles-for-projects" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv"/>; }
