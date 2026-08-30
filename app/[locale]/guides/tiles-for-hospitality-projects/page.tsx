import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Tiles for Hospitality and Hotel Projects", description: "A practical guide to selecting porcelain and ceramic tiles for hotel and hospitality projects, from guest areas and bathrooms to samples, specifications and pricing enquiries.", alternates: { canonical: "/guides/tiles-for-hospitality-projects", languages: { en: "/guides/tiles-for-hospitality-projects", sv: "/sv/guider/plattor-for-hotellprojekt", "x-default": "/guides/tiles-for-hospitality-projects" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="hospitality"/>; }
