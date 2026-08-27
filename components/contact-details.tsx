import { siteConfig } from "../config/site";

type Locale = "en" | "sv";

const copy = {
  en: { title: "Contact TileCo", intro: "For project enquiries, product information, pricing, samples, or supply discussions, contact us directly.", whatsapp: "WhatsApp", email: "Email", phone: "Phone", address: "Address" },
  sv: { title: "Kontakta TileCo", intro: "För projektförfrågningar, produktinformation, prisförfrågningar, prover eller leveransfrågor är du välkommen att kontakta oss direkt.", whatsapp: "WhatsApp", email: "E-post", phone: "Telefon", address: "Adress" },
} as const;

function Icon({ type }: { type: "whatsapp" | "email" | "phone" | "address" }) {
  const common = { "aria-hidden": true, className: "size-5", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.5, viewBox: "0 0 24 24" };
  if (type === "email") return <svg {...common}><path d="M3 5.5h18v13H3z"/><path d="m3 6 9 7 9-7"/></svg>;
  if (type === "phone") return <svg {...common}><path d="M6.7 3.5 9.6 3l1.5 4-2 1.5a15 15 0 0 0 6.4 6.4l1.5-2 4 1.5-.5 2.9a2 2 0 0 1-2.2 1.6C10.4 18 6 13.6 5.1 5.7a2 2 0 0 1 1.6-2.2Z"/></svg>;
  if (type === "address") return <svg {...common}><path d="M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Z"/><circle cx="12" cy="10" r="2"/></svg>;
  return <svg {...common}><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.2 1.8 1.7 3.3 3.5 3.5l1.2-1.2 2.2.8-.2 1.5c-.1.6-.7 1-1.3.9a8.5 8.5 0 0 1-6.9-6.9c-.1-.6.3-1.2.9-1.3l1.5-.2.8 2.2Z"/></svg>;
}

export function ContactDetails({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const phoneHref = `tel:${siteConfig.business.phoneRaw}`;
  return <section className="container py-16 md:py-24"><div className="grid gap-8 border-b border-[#202420]/16 pb-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[#69796b]">TileCo</p><div><h2 className="display text-4xl sm:text-5xl">{t.title}</h2><p className="mt-5 max-w-2xl text-lg leading-8 text-[#585b55]">{t.intro}</p></div></div><div className="mt-10 grid gap-0 border-y border-[#202420]/16 sm:grid-cols-2">{[["whatsapp", t.whatsapp, siteConfig.business.phoneDisplay, siteConfig.business.whatsappUrl], ["email", t.email, siteConfig.business.email, `mailto:${siteConfig.business.email}`], ["phone", t.phone, siteConfig.business.phoneDisplay, phoneHref], ["address", t.address, siteConfig.business.location, "https://www.google.com/maps/search/?api=1&query=Örebro%2C%20Sweden"]].map(([type, label, value, href], index) => <a className={`flex min-h-28 items-center gap-4 border-b border-[#202420]/16 py-6 transition-colors hover:text-[#69796b] sm:px-6 ${index % 2 === 0 ? "sm:border-r" : ""} ${index > 1 ? "sm:border-b-0" : ""}`} href={href} key={type} rel={type === "address" || type === "whatsapp" ? "noreferrer" : undefined} target={type === "address" || type === "whatsapp" ? "_blank" : undefined}><span className="grid size-10 shrink-0 place-items-center border border-[#202420]/16 text-[#69796b]"><Icon type={type as "whatsapp" | "email" | "phone" | "address"}/></span><span><span className="eyebrow block text-[#69796b]">{label}</span><span className="mt-2 block text-sm text-[#303a31]">{value}</span></span></a>)}</div></section>;
}
