import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidesHub } from "../../../components/guides";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "sv") return {}; return { title: "Guider", description: "Praktiska guider för val av granitkeramik, format och ytbehandlingar i arkitektoniska projekt.", alternates: { canonical: "/sv/guider", languages: { en: "/guides", sv: "/sv/guider", "x-default": "/guides" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidesHub locale="sv"/>; }
