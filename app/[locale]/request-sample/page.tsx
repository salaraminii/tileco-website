import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuoteForm } from "../../../components/quote-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en" && locale !== "sv") return {};
  const canonical = locale === "sv" ? "/sv/request-sample" : "/request-sample";
  const title = locale === "en" ? "Request a Project Sample" : "Begär ett projektprov";
  const description = locale === "en" ? "Request a TileCo material sample for a professional project." : "Begär ett TileCo-materialprov för ett professionellt projekt.";
  return { title, description, alternates: { canonical, languages: { en: "/request-sample", sv: "/sv/request-sample", "x-default": "/request-sample" } } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "sv") notFound();
  return <Suspense><QuoteForm initialInquiry="sample" locale={locale}/></Suspense>;
}
