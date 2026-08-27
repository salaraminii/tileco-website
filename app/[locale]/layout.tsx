import { Footer } from "../../components/footer";
import { Header } from "../../components/header";
import { BackToTop } from "../../components/ui/back-to-top";
import { FloatingContact } from "../../components/floating-contact";
import { type ReactNode } from "react";
import { getPublicWebsiteSettings } from "../../lib/cms/public";

export default async function LocaleLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const [{ locale }, settings] = await Promise.all([params, getPublicWebsiteSettings()]);
  const selectedLocale = locale === "sv" ? "sv" : "en";
  return <><Header locale={selectedLocale} />{children}<Footer locale={selectedLocale} settings={settings} /><BackToTop /><FloatingContact locale={selectedLocale} /></>;
}
