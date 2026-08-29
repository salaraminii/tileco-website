import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidesHub } from "../../../components/guides";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en") return {};
  return { title: "Guides", description: "Practical guides for selecting porcelain surfaces, formats and finishes for architectural projects.", alternates: { canonical: "/guides", languages: { en: "/guides", sv: "/sv/guider", "x-default": "/guides" } } };
}

export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidesHub locale="en"/>; }
