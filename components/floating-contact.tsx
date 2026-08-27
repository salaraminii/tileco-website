"use client";

import { useEffect, useRef, useState } from "react";
import { localePath } from "../lib/locale-routes";
import { siteConfig } from "../config/site";

type Locale = "en" | "sv";
const copy = { en: { label: "Contact TileCo", whatsapp: "WhatsApp", email: "Email", phone: "Phone", contact: "Contact" }, sv: { label: "Kontakta TileCo", whatsapp: "WhatsApp", email: "E-post", phone: "Telefon", contact: "Kontakt" } } as const;

function ContactIcon({ type }: { type: "whatsapp" | "email" | "phone" | "contact" }) {
  const props = { "aria-hidden": true, className: "size-4", fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.6, viewBox: "0 0 24 24" };
  if (type === "email") return <svg {...props}><path d="M3 5.5h18v13H3z"/><path d="m3 6 9 7 9-7"/></svg>;
  if (type === "phone") return <svg {...props}><path d="M6.7 3.5 9.6 3l1.5 4-2 1.5a15 15 0 0 0 6.4 6.4l1.5-2 4 1.5-.5 2.9a2 2 0 0 1-2.2 1.6C10.4 18 6 13.6 5.1 5.7a2 2 0 0 1 1.6-2.2Z"/></svg>;
  if (type === "contact") return <svg {...props}><path d="M4 5.5h16v11H8l-4 3v-14Z"/><path d="M8 9.5h8M8 12.5h5"/></svg>;
  return <svg {...props}><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.2 1.8 1.7 3.3 3.5 3.5l1.2-1.2 2.2.8-.2 1.5c-.1.6-.7 1-1.3.9a8.5 8.5 0 0 1-6.9-6.9c-.1-.6.3-1.2.9-1.3l1.5-.2.8 2.2Z"/></svg>;
}

export function FloatingContact({ locale }: { locale: Locale }) {
  const t = copy[locale], [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; const onPointer = (event: PointerEvent) => { if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false); }; document.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onPointer); return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); }; }, [open]);
  const items = [["whatsapp", t.whatsapp, siteConfig.business.whatsappUrl], ["email", t.email, `mailto:${siteConfig.business.email}`], ["phone", t.phone, `tel:${siteConfig.business.phoneRaw}`], ["contact", t.contact, localePath(locale, "/contact")]] as const;
  return <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-[90] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:left-6" ref={ref}><div aria-hidden={!open} className={`mb-3 grid origin-bottom-left gap-1.5 rounded-md border border-[#16332B]/20 bg-[#F7F3EA] p-2 text-[#16332B] shadow-[0_10px_30px_rgba(0,0,0,.16)] transition duration-200 ${open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`} id="floating-contact-menu" role="menu">{items.map(([type, label, href]) => <a className="flex min-h-11 items-center gap-3 px-3 text-[.68rem] font-bold uppercase tracking-[.1em] transition-colors hover:bg-[#ebe6da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16332B]" href={href} key={type} onClick={() => setOpen(false)} role="menuitem" target={type === "whatsapp" ? "_blank" : undefined} rel={type === "whatsapp" ? "noreferrer" : undefined}><ContactIcon type={type}/>{label}</a>)}</div><button aria-controls="floating-contact-menu" aria-expanded={open} aria-label={t.label} className="grid size-10 place-items-center rounded-full border border-[#16332B]/35 bg-[#F2EBDD] text-[#16332B] shadow-[0_8px_28px_rgba(0,0,0,.18)] transition duration-200 hover:bg-[#16332B] hover:text-[#F7F3EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#16332B] sm:size-11" onClick={() => setOpen(value => !value)} title={t.label} type="button"><ContactIcon type="contact"/></button></div>;
}
