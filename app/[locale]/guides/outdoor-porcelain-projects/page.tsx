import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Outdoor Porcelain for Architectural Projects", description: "A practical guide to selecting porcelain surfaces for architectural outdoor projects, including format, finish, samples, technical review and project coordination.", alternates: { canonical: "/guides/outdoor-porcelain-projects", languages: { en: "/guides/outdoor-porcelain-projects", sv: "/sv/guider/granitkeramik-for-utomhusprojekt", "x-default": "/guides/outdoor-porcelain-projects" } } };
}
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="outdoor"/>; }
