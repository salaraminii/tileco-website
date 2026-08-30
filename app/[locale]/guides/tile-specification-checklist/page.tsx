import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return {
    title: "Tile Specification Checklist for Project Buyers",
    description: "A practical checklist for preparing tile specifications, samples, technical review and pricing enquiries for architectural projects.",
    alternates: { canonical: "/guides/tile-specification-checklist", languages: { en: "/guides/tile-specification-checklist", sv: "/sv/guider/checklista-for-kakelspecifikation", "x-default": "/guides/tile-specification-checklist" } },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <GuidePage locale="en" variant="checklist" />;
}
