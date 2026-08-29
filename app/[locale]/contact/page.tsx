import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactPageRefined } from "../../../components/contact-page-refined";
import { getRequestContentBlock } from "../../../lib/cms/content";
import { getPublicTeamMembers } from "../../../lib/cms/public";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en" && locale !== "sv") return {}; const canonical = locale === "sv" ? "/sv/contact" : "/contact"; return { title: locale === "sv" ? "Kontakt" : "Contact", description: locale === "sv" ? "Kontakta TileCo om projektförfrågningar, kakelinköp och leveranssamordning." : "Contact TileCo about project enquiries, tile procurement and supply coordination.", alternates: { canonical, languages: { en: "/contact", sv: "/sv/contact", "x-default": "/contact" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en" && locale !== "sv") notFound(); const [contentBlock, members] = await Promise.all([getRequestContentBlock("contact.intro", locale), getPublicTeamMembers()]); return <ContactPageRefined contentBlock={contentBlock} locale={locale} members={members}/>; }
