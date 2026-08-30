import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return { title: "Samordning av plattor för arkitektoniska projekt", description: "En praktisk guide för entreprenörer om samordning av plattor, prover, materialscheman, mängder och tekniska frågor i arkitektoniska projekt.", alternates: { canonical: "/sv/guider/samordning-av-plattor", languages: { en: "/guides/contractor-tile-coordination", sv: "/sv/guider/samordning-av-plattor", "x-default": "/guides/contractor-tile-coordination" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="contractor"/>; }
