import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "sv") return {};
  return { title: "Granitkeramik för arkitektoniska utomhusprojekt", description: "En praktisk guide till val av granitkeramik för arkitektoniska utomhusprojekt, med fokus på format, ytbehandling, prover, teknisk granskning och projektsamordning.", alternates: { canonical: "/sv/guider/granitkeramik-for-utomhusprojekt", languages: { en: "/guides/outdoor-porcelain-projects", sv: "/sv/guider/granitkeramik-for-utomhusprojekt", "x-default": "/guides/outdoor-porcelain-projects" } } };
}
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="outdoor"/>; }
