import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return { title: "Guide till ytbehandlingar för arkitektoniska projekt", description: "En praktisk guide till ytbehandlingar för arkitektoniska projekt, inklusive Matt, Silky Matt, Sugar Matt, Rough Matt och Nano Polish.", alternates: { canonical: "/sv/guider/ytbehandlingar", languages: { en: "/guides/tile-finishes", sv: "/sv/guider/ytbehandlingar", "x-default": "/guides/tile-finishes" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="finishes"/>; }
