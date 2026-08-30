import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Tile Finishes Guide for Architectural Projects", description: "A practical guide to tile finishes for architectural projects, including Matt, Silky Matt, Sugar Matt, Rough Matt and Nano Polish surfaces.", alternates: { canonical: "/guides/tile-finishes", languages: { en: "/guides/tile-finishes", sv: "/sv/guider/ytbehandlingar", "x-default": "/guides/tile-finishes" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="finishes"/>; }
