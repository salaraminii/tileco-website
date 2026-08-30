import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return {
    title: "Large-Format Tiles for Architectural Projects",
    description: "A practical guide to selecting large-format porcelain tiles for architectural projects, including format, finish, application and specification considerations.",
    alternates: { canonical: "/guides/large-format-tiles", languages: { en: "/guides/large-format-tiles", sv: "/sv/guider/storformatsplattor", "x-default": "/guides/large-format-tiles" } },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <GuidePage locale="en" variant="large-format" />;
}
