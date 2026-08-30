import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Contractor Tile Coordination for Architectural Projects", description: "A practical contractor guide to coordinating tile products, samples, schedules, quantities and technical questions for architectural projects.", alternates: { canonical: "/guides/contractor-tile-coordination", languages: { en: "/guides/contractor-tile-coordination", sv: "/sv/guider/samordning-av-plattor", "x-default": "/guides/contractor-tile-coordination" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="contractor"/>; }
