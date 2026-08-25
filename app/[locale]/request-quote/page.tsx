import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuoteForm } from "../../../components/quote-form";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/request-quote" : "/request-quote"; return { title: locale === "sv" ? "Begär offert" : "Request a Quote", description: locale === "sv" ? "Skicka en B2B-förfrågan för porslin och keramik." : "Send a B2B inquiry for porcelain and ceramic surfaces.", alternates: { canonical, languages: { en: "/request-quote", sv: "/sv/request-quote", "x-default": "/request-quote" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); return <Suspense><QuoteForm locale={locale}/></Suspense>; }
