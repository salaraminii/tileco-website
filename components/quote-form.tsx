"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { type Locale } from "../data/products";
import { tileProductBySlug } from "../data/tile-products";
import { submitInquiry } from "../lib/inquiry-client";
import { trackEvent } from "../lib/analytics";
import { SurfaceImage } from "./surface-image";

type Errors = Record<string, string>;
type SubmissionState = "idle" | "validating" | "submitting" | "success" | "error";
type SelectedProduct = { sku: string; name: string; collection: string; variant: string; image: string; category: string; sizes: string[]; finish: string | null };

function selectedProductBySlug(slug: string): SelectedProduct | undefined {
  const product = tileProductBySlug(slug);
  if (!product) return undefined;
  const finish = product.finish === "Not confirmed" ? null : product.finish;
  return { sku: product.slug, name: `${product.collection}${product.variant ? ` ${product.variant}` : ""}`, collection: product.collection, variant: product.variant ?? "", image: product.images.primary, category: `${product.category}${finish ? ` · ${finish}` : ""}`, sizes: product.marketingSize === "Not confirmed" ? [] : [product.marketingSize], finish };
}

const content = {
  en: {
    label: "Request pricing", title: "Tell us what you’re sourcing.", intro: "Share your product requirements, quantities and destination. We’ll use the information to prepare a focused commercial proposal.",
    company: "Company", requirements: "Product requirements", logistics: "Quantity & logistics", additional: "Additional requirements",
    companyName: "Company name", contact: "Contact person", email: "Business email", phone: "Phone", country: "Country", companyType: "Company type",
    interest: "Product / collection interest", productType: "Product type", application: "Application", size: "Preferred size", finish: "Preferred finish", colour: "Color / surface preference",
    quantity: "Estimated quantity", unit: "Unit", destinationCountry: "Destination country", destination: "Destination city / port", timeframe: "Requested delivery period",
    samples: "Samples required", documentation: "Technical documentation required", privateLabel: "Private label / OEM interest", details: "Project / purchasing details", consent: "I consent to TileCo using these details to respond to this request.",
    send: "Send quote request", selected: "Selected product", remove: "Remove selected product", selectedSizes: "Available sizes", helperTitle: "What helps us quote accurately?", helperItems: ["Product or collection", "Required size / finish", "Approximate quantity", "Destination", "Required timeframe", "Sample requirements"], helperNote: "Large or mixed orders can be discussed based on product selection and destination.",
    trustTitle: "Professional sourcing, clearly structured.", trustText: "This RFQ gives us a clear starting point to evaluate product selection, technical requirements, commercial quantity, destination and sample requirements.",
    unavailable: "We couldn’t send your inquiry. Please try again shortly.", sent: "Inquiry sent.", success: "Thank you. We’ll review your request and get back to you.", required: "Please complete this field.", invalidEmail: "Enter a valid business email address.",
    types: ["Wholesaler", "Distributor", "Tile retailer", "Architect / Designer", "Contractor", "Developer", "Hospitality / Procurement", "Other"], porcelain: "Porcelain", ceramic: "Ceramic", notSure: "Not sure", applications: ["Floor", "Wall", "Indoor", "Outdoor", "Bathroom", "Kitchen", "Commercial", "Hospitality", "Other"], finishes: ["Matt", "Polished", "Satin", "Structured", "Not sure"], yes: "Yes", no: "No", units: ["m²", "Pallets", "Containers", "Not sure"],
  },
  sv: {
    label: "Begär pris", title: "Berätta vad ni söker.", intro: "Dela era produktkrav, kvantiteter och destination. Vi använder informationen för att ta fram ett fokuserat kommersiellt förslag.",
    company: "Företag", requirements: "Produktkrav", logistics: "Kvantitet & logistik", additional: "Ytterligare krav",
    companyName: "Företagsnamn", contact: "Kontaktperson", email: "E-post", phone: "Telefon", country: "Land", companyType: "Företagstyp",
    interest: "Produkt- / kollektionsintresse", productType: "Produkttyp", application: "Användningsområde", size: "Önskat format", finish: "Önskad ytbehandling", colour: "Färg- / ytpreferens",
    quantity: "Uppskattad kvantitet", unit: "Enhet", destinationCountry: "Destinationsland", destination: "Destinationsstad / hamn", timeframe: "Önskad leveransperiod",
    samples: "Önskas prover?", documentation: "Behövs teknisk dokumentation?", privateLabel: "Intresse för private label / OEM", details: "Projekt- / inköpsdetaljer", consent: "Jag samtycker till att TileCo använder uppgifterna för att besvara förfrågan.",
    send: "Skicka offertförfrågan", selected: "Vald produkt", remove: "Ta bort vald produkt", selectedSizes: "Tillgängliga format", helperTitle: "Vad hjälper oss att offerera träffsäkert?", helperItems: ["Produkt eller kollektion", "Önskat format / ytbehandling", "Ungefärlig kvantitet", "Destination", "Önskad tidsram", "Provbehov"], helperNote: "Stora eller blandade beställningar kan diskuteras utifrån produktval och destination.",
    trustTitle: "Professionell sourcing, tydligt strukturerad.", trustText: "Den här offertförfrågan ger oss ett tydligt underlag för att bedöma produktval, tekniska krav, kommersiell kvantitet, destination och provbehov.",
    unavailable: "Det gick inte att skicka förfrågan. Försök igen om en stund.", sent: "Förfrågan skickad.", success: "Tack. Vi går igenom er förfrågan och återkommer.", required: "Fyll i det här fältet.", invalidEmail: "Ange en giltig e-postadress för företaget.",
    types: ["Grossist", "Distributör", "Kakel- och klinkeråterförsäljare", "Arkitekt / Designer", "Entreprenör", "Byggherre", "Hotell / Inköp", "Annat"], porcelain: "Porslin", ceramic: "Keramik", notSure: "Osäker", applications: ["Golv", "Vägg", "Inomhus", "Utomhus", "Badrum", "Kök", "Kommersiellt", "Hotell", "Annat"], finishes: ["Matt", "Polerad", "Satin", "Strukturerad", "Osäker"], yes: "Ja", no: "Nej", units: ["m²", "Pallar", "Containrar", "Osäker"],
  },
};

function Field({ children, error, id, label, required }: { children: ReactNode; error?: string; id: string; label: string; required?: boolean }) {
  return <div className="grid gap-2"><label className="eyebrow text-[#5f625c]" htmlFor={id}>{label}{required ? " *" : ""}</label>{children}{error && <p className="text-sm text-[#8b3028]" id={`${id}-error`} role="alert">{error}</p>}</div>;
}

const inputClass = "min-h-12 w-full border-b border-[#202420]/35 bg-transparent px-0 py-3 text-base outline-none transition-colors placeholder:text-[#777a73] focus:border-[#526152] focus:ring-0";
const selectClass = `${inputClass} appearance-none`;

export function QuoteForm({ initialInquiry = "quote", locale }: { initialInquiry?: "quote" | "sample"; locale: Locale }) {
  const t = content[locale];
  const searchParams = useSearchParams();
  useEffect(() => {
    const placeholder = document.querySelector<HTMLOptionElement>('select[name="companyType"] option[value=""]');
    if (placeholder) placeholder.textContent = locale === "sv" ? "Välj företagstyp" : "Select company type";
    const unitPlaceholder = document.querySelector<HTMLOptionElement>('select[name="unit"] option[value=""]');
    if (unitPlaceholder) unitPlaceholder.textContent = locale === "sv" ? "Välj enhet" : "Select unit";
  }, [locale]);
  const isSampleInquiry = initialInquiry === "sample" || searchParams.get("inquiry") === "sample";
  const initialProduct = useMemo(() => selectedProductBySlug(searchParams.get("product") || ""), [searchParams]);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [errors, setErrors] = useState<Errors>({});
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [hasStarted, setHasStarted] = useState(false);

  const validate = (form: HTMLFormElement) => {
    const values = new FormData(form);
    const next: Errors = {};
    ["companyName", "contactPerson", "email", "country", "companyType", "destinationCountry"].forEach((name) => { if (!String(values.get(name) || "").trim()) next[name] = t.required; });
    const email = String(values.get("email") || "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t.invalidEmail;
    if (!values.get("consent")) next.consent = t.required;
    return next;
  };

  const focusFirstInvalidField = (form: HTMLFormElement, nextErrors: Errors) => {
    const firstInvalid = Object.keys(nextErrors)[0];
    if (!firstInvalid) return;
    window.requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus());
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmissionState("validating");
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setSubmissionState("idle"); focusFirstInvalidField(form, nextErrors); return; }
    setSubmissionState("submitting");
    trackEvent("quote_submitted", { locale, page: window.location.pathname, product: selectedProduct?.name, form_type: "quote" });
    const values = new FormData(form); const detailLines = [`Product: ${selectedProduct?.name ?? String(values.get("interest") || "").trim()}`, `SKU: ${selectedProduct?.sku ?? ""}`, `Collection: ${selectedProduct?.collection ?? ""}`, `Variant: ${selectedProduct?.variant ?? ""}`, `Size: ${selectedProduct?.sizes.join(" · ") ?? String(values.get("size") || "").trim()}`, `Product type: ${String(values.get("productType") || "").trim()}`, `Application: ${values.getAll("application[]").join(", ")}`, `Finish: ${String(values.get("finish") || "").trim()}`, `Colour / surface: ${String(values.get("colour") || "").trim()}`, `Quantity: ${String(values.get("quantity") || "").trim()} ${String(values.get("unit") || "").trim()}`, `Project type: ${String(values.get("companyType") || "").trim()}`, `Delivery location: ${String(values.get("destinationCountry") || "").trim()} ${String(values.get("destination") || "").trim()}`, `Timeframe: ${String(values.get("timeframe") || "").trim()}`, `Samples: ${String(values.get("samples") || "").trim()}`, `Documentation: ${String(values.get("documentation") || "").trim()}`, `Private label / OEM: ${String(values.get("privateLabel") || "").trim()}`, `Details: ${String(values.get("details") || "").trim()}`].filter(line => !line.endsWith(": ")).join("\n"); const productContext = selectedProduct ? `${selectedProduct.name}${selectedProduct.sizes[0] ? ` — ${selectedProduct.sizes[0]}` : ""}${selectedProduct.finish ? ` · ${selectedProduct.finish}` : ""}` : ""; const subject = productContext ? `${isSampleInquiry ? "Sample request" : "Quote request"} — ${productContext}` : isSampleInquiry ? "Project sample request" : "Wholesale / project inquiry"; try { await submitInquiry({ companyName: values.get("companyName"), contactPerson: values.get("contactPerson"), email: values.get("email"), phone: values.get("phone"), country: values.get("country"), projectType: values.get("companyType"), quantity: values.get("quantity"), unit: values.get("unit"), deliveryLocation: `${String(values.get("destinationCountry") || "").trim()} ${String(values.get("destination") || "").trim()}`.trim(), timeframe: values.get("timeframe"), sku: selectedProduct?.sku, collection: selectedProduct?.collection, variant: selectedProduct?.variant, size: selectedProduct?.sizes.join(" · ") || values.get("size"), subject, message: detailLines || subject, inquiryType: isSampleInquiry ? "sample" : "wholesale", selectedCollection: selectedProduct?.collection ?? "", currentPage: window.location.pathname + window.location.search, locale }); form.reset(); setSelectedProduct(undefined); trackEvent("quote_success", { locale, page: window.location.pathname, product: selectedProduct?.name, form_type: isSampleInquiry ? "sample" : "quote" }); setSubmissionState("success"); } catch { trackEvent("quote_error", { locale, page: window.location.pathname, product: selectedProduct?.name, form_type: isSampleInquiry ? "sample" : "quote" }); setSubmissionState("error"); }
  };

  const describedBy = (id: string) => errors[id] ? `${id}-error` : undefined;
  const pageTitle = isSampleInquiry ? (locale === "en" ? "Request a project sample." : "Begär ett projektprov.") : t.title;
  const pageLabel = isSampleInquiry ? (locale === "en" ? "Request a project sample" : "Begär projektprov") : t.label;
  const pageIntro = isSampleInquiry ? (locale === "en" ? "Tell us which surface you are evaluating and where it will be used. We will help arrange the right material sample for your project." : "Berätta vilken yta ni utvärderar och var den ska användas. Vi hjälper er att ordna rätt materialprov för projektet.") : t.intro;
  return <main className="pt-24"><section className="surface-light py-20 md:py-28"><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[#76776f]">{pageLabel}</p><div><h1 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl lg:text-7xl">{pageTitle}</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{pageIntro}</p></div></div></section>
    <section className="container py-16 md:py-24">{selectedProduct && <div className="mb-16 grid overflow-hidden border-y border-[#202420]/20 sm:grid-cols-[10rem_1fr_auto]"><div className="relative aspect-[1.4] sm:aspect-auto"><SurfaceImage alt={selectedProduct.name} className="object-cover" sizes="(max-width: 640px) 100vw, 160px" src={selectedProduct.image} /></div><div className="px-5 py-6"><p className="eyebrow text-[#76776f]">{t.selected}</p><h2 className="display mt-3 text-3xl">{selectedProduct.name}</h2><p className="mt-2 text-sm text-[#585b55]">{selectedProduct.category} · {t.selectedSizes}: {selectedProduct.sizes.join(" · ")}</p></div><button className="self-start px-5 py-6 text-left text-[.7rem] font-bold uppercase tracking-[.11em] underline underline-offset-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" onClick={() => setSelectedProduct(undefined)} type="button">{t.remove}</button></div>}
      <div className="grid gap-14 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-20"><form className="min-w-0" noValidate onFocus={() => { if (!hasStarted) { setHasStarted(true); trackEvent("quote_started", { locale, page: window.location.pathname, product: selectedProduct?.name, cta_location: "quote_form", form_type: "quote" }); } }} onSubmit={onSubmit}>
        <fieldset className="border-t border-[#202420]/25 py-10"><legend className="display pt-9 text-4xl">01 — {t.company}</legend><div className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2"><Field error={errors.companyName} id="companyName" label={t.companyName} required><input aria-describedby={describedBy("companyName")} aria-invalid={Boolean(errors.companyName)} autoComplete="organization" className={inputClass} id="companyName" name="companyName" type="text" /></Field><Field error={errors.contactPerson} id="contactPerson" label={t.contact} required><input aria-describedby={describedBy("contactPerson")} aria-invalid={Boolean(errors.contactPerson)} autoComplete="name" className={inputClass} id="contactPerson" name="contactPerson" type="text" /></Field><Field error={errors.email} id="email" label={t.email} required><input aria-describedby={describedBy("email")} aria-invalid={Boolean(errors.email)} autoComplete="email" className={inputClass} id="email" name="email" type="email" /></Field><Field id="phone" label={t.phone}><input autoComplete="tel" className={inputClass} id="phone" name="phone" type="tel" /></Field><Field error={errors.country} id="country" label={t.country} required><input aria-describedby={describedBy("country")} aria-invalid={Boolean(errors.country)} autoComplete="country-name" className={inputClass} id="country" name="country" type="text" /></Field><Field error={errors.companyType} id="companyType" label={t.companyType} required><select aria-describedby={describedBy("companyType")} aria-invalid={Boolean(errors.companyType)} className={selectClass} defaultValue="" id="companyType" name="companyType"><option disabled value="">—</option>{t.types.map((item) => <option key={item}>{item}</option>)}</select></Field></div></fieldset>
        <fieldset className="border-t border-[#202420]/25 py-10"><legend className="display pt-9 text-4xl">02 — {t.requirements}</legend><div className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2"><Field id="interest" label={t.interest}><input className={inputClass} defaultValue={selectedProduct?.name ?? ""} id="interest" name="interest" type="text" /></Field><ChoiceGroup label={t.productType} name="productType" options={[t.porcelain, t.ceramic, t.notSure]} type="radio" /><ChoiceGroup label={t.application} multiple name="application" options={t.applications} type="checkbox" /><Field id="size" label={t.size}><input className={inputClass} id="size" name="size" type="text" /></Field><ChoiceGroup label={t.finish} name="finish" options={t.finishes} type="radio" /><Field id="colour" label={t.colour}><input className={inputClass} id="colour" name="colour" type="text" /></Field></div></fieldset>
        <fieldset className="border-t border-[#202420]/25 py-10"><legend className="display pt-9 text-4xl">03 — {t.logistics}</legend><div className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2"><Field id="quantity" label={t.quantity}><input className={inputClass} id="quantity" name="quantity" type="text" /></Field><Field id="unit" label={t.unit}><select className={selectClass} defaultValue="" id="unit" name="unit"><option disabled value="">—</option>{t.units.map((item) => <option key={item}>{item}</option>)}</select></Field><Field error={errors.destinationCountry} id="destinationCountry" label={t.destinationCountry} required><input aria-describedby={describedBy("destinationCountry")} aria-invalid={Boolean(errors.destinationCountry)} className={inputClass} id="destinationCountry" name="destinationCountry" type="text" /></Field><Field id="destination" label={t.destination}><input className={inputClass} id="destination" name="destination" type="text" /></Field><Field id="timeframe" label={t.timeframe}><input className={inputClass} id="timeframe" name="timeframe" type="text" /></Field></div></fieldset>
        <fieldset className="border-y border-[#202420]/25 py-10"><legend className="display pt-9 text-4xl">04 — {t.additional}</legend><div className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2"><ChoiceGroup label={t.samples} name="samples" options={[t.yes, t.no, t.notSure]} type="radio" /><ChoiceGroup label={t.documentation} name="documentation" options={[t.yes, t.no]} type="radio" /><ChoiceGroup label={t.privateLabel} name="privateLabel" options={[t.yes, t.no, t.notSure]} type="radio" /><Field id="details" label={t.details}><textarea className="min-h-36 w-full border border-[#202420]/25 bg-transparent p-4 text-base outline-none transition-colors focus:border-[#526152]" id="details" name="details" /></Field></div><div className="mt-10"><label className="flex max-w-2xl gap-3 text-sm leading-6" htmlFor="consent"><input aria-describedby={describedBy("consent")} aria-invalid={Boolean(errors.consent)} className="mt-1 size-4 accent-[#526152]" id="consent" name="consent" type="checkbox" /><span>{t.consent} *</span></label>{errors.consent && <p className="mt-2 text-sm text-[#8b3028]" id="consent-error" role="alert">{errors.consent}</p>}</div></fieldset>
        <div className="mt-10"><button className="button button-dark disabled:cursor-wait disabled:opacity-60" disabled={submissionState === "submitting"} type="submit">{submissionState === "submitting" ? "…" : t.send}</button>{submissionState === "success" && <p aria-live="polite" className="mt-5 max-w-xl text-sm leading-6 text-[#314438]" role="status"><strong>{t.sent}</strong><br/>{t.success}</p>}{submissionState === "error" && <p className="mt-5 max-w-xl text-sm leading-6 text-[#8b3028]" role="alert">{t.unavailable}</p>}</div>
      </form><aside className="h-fit border-t border-[#202420]/25 pt-7 xl:sticky xl:top-32"><h2 className="display text-3xl leading-[.98]">{t.helperTitle}</h2><ol className="mt-8 space-y-4 border-t border-[#202420]/20 pt-6 text-sm leading-6 text-[#585b55]">{t.helperItems.map((item, index) => <li className="flex gap-4" key={item}><span className="eyebrow text-[#76776f]">{String(index + 1).padStart(2, "0")}</span><span>{item}</span></li>)}</ol><p className="mt-9 border-t border-[#202420]/20 pt-6 text-sm leading-6 text-[#585b55]">{t.helperNote}</p></aside></div>
    </section><section className="surface-dark py-16 text-[#f3f2ed] md:py-20"><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-white/55">B2B</p><div><h2 className="display text-4xl leading-[.98] sm:text-5xl">{t.trustTitle}</h2><p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">{t.trustText}</p></div></div></section>
  </main>;
}

function ChoiceGroup({ label, multiple, name, options, type }: { label: string; multiple?: boolean; name: string; options: string[]; type: "checkbox" | "radio" }) {
  return <fieldset className={multiple ? "sm:col-span-2" : ""}><legend className="eyebrow text-[#5f625c]">{label}</legend><div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">{options.map((option) => <label className="inline-flex min-h-8 items-center gap-2 text-sm" key={option}><input className="size-4 accent-[#526152]" name={multiple ? `${name}[]` : name} type={type} value={option} /><span>{option}</span></label>)}</div></fieldset>;
}
