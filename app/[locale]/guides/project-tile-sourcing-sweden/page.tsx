import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Project Tile Sourcing in Sweden and Northern Europe", description: "A practical guide to sourcing porcelain and ceramic tiles for architectural projects in Sweden and Northern Europe, from product selection to samples and pricing enquiries.", alternates: { canonical: "/guides/project-tile-sourcing-sweden", languages: { en: "/guides/project-tile-sourcing-sweden", sv: "/sv/guider/projektsourcing-av-plattor", "x-default": "/guides/project-tile-sourcing-sweden" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="sourcing"/>; }
