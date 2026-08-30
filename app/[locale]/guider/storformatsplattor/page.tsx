import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return {
    title: "Storformatsplattor för arkitektoniska projekt",
    description: "En praktisk guide till val av storformatsplattor i granitkeramik för arkitektoniska projekt, med fokus på format, ytbehandling, användning och specifikation.",
    alternates: { canonical: "/sv/guider/storformatsplattor", languages: { en: "/guides/large-format-tiles", sv: "/sv/guider/storformatsplattor", "x-default": "/guides/large-format-tiles" } },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "sv") notFound();
  return <GuidePage locale="sv" variant="large-format" />;
}
