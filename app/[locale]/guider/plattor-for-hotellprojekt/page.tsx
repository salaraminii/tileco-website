import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return { title: "Plattor för hotell- och hospitalityprojekt", description: "En praktisk guide till val av granitkeramik och keramiska plattor för hotell- och hospitalityprojekt, från gästyrtor och badrum till prover, specifikation och prisförfrågningar.", alternates: { canonical: "/sv/guider/plattor-for-hotellprojekt", languages: { en: "/guides/tiles-for-hospitality-projects", sv: "/sv/guider/plattor-for-hotellprojekt", "x-default": "/guides/tiles-for-hospitality-projects" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="hospitality"/>; }
