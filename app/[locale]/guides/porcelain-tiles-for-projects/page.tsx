import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Porcelain Tiles for Architectural Projects", description: "A practical guide to selecting porcelain surfaces, formats and finishes for architectural and commercial projects.", alternates: { canonical: "/guides/porcelain-tiles-for-projects", languages: { en: "/guides/porcelain-tiles-for-projects", sv: "/sv/guider/granitkeramik-for-projekt", "x-default": "/guides/porcelain-tiles-for-projects" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en"/>; }
