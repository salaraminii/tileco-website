import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return { title: "Projektsourcing av plattor i Sverige och norra Europa", description: "En praktisk guide till sourcing av granitkeramik och keramiska plattor för arkitektoniska projekt i Sverige och norra Europa, från produktval till prover och prisförfrågningar.", alternates: { canonical: "/sv/guider/projektsourcing-av-plattor", languages: { en: "/guides/project-tile-sourcing-sweden", sv: "/sv/guider/projektsourcing-av-plattor", "x-default": "/guides/project-tile-sourcing-sweden" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="sourcing"/>; }
