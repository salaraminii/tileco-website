import { Footer } from "../../components/footer";
import { Header } from "../../components/header";
import { BackToTop } from "../../components/ui/back-to-top";
import { type ReactNode } from "react";

export default async function LocaleLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  const selectedLocale = locale === "sv" ? "sv" : "en";
  return <><Header locale={selectedLocale} />{children}<Footer locale={selectedLocale} /><BackToTop /></>;
}
