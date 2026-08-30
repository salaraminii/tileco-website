import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return {
    title: "Checklista för kakelspecifikation i projekt",
    description: "En praktisk checklista för kakelspecifikation, prover, teknisk granskning och prisförfrågningar i arkitektoniska projekt.",
    alternates: { canonical: "/sv/guider/checklista-for-kakelspecifikation", languages: { en: "/guides/tile-specification-checklist", sv: "/sv/guider/checklista-for-kakelspecifikation", "x-default": "/guides/tile-specification-checklist" } },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "sv") notFound();
  return <GuidePage locale="sv" variant="checklist" />;
}
