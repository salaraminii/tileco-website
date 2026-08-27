import { NextResponse } from "next/server";
import { Resend } from "resend";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const limits = { companyName: 120, contactPerson: 120, email: 254, phone: 50, country: 120, projectType: 120, quantity: 80, unit: 40, deliveryLocation: 180, timeframe: 100, sku: 160, collection: 160, variant: 160, size: 80, subject: 200, message: 5000, selectedCollection: 200, selectedApplication: 200, currentPage: 500, locale: 10, inquiryType: 30 } as const;
type Field = keyof typeof limits;
const text = (value: unknown, field: Field) => typeof value === "string" ? value.trim().slice(0, limits[field]) : "";
const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" })[character] ?? character);
const row = (label: string, value: string) => `<tr><td style="padding:8px 14px 8px 0;color:#556159;font:600 11px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;vertical-align:top">${label}</td><td style="padding:8px 0;color:#202f27;font:14px/1.55 Arial,sans-serif">${escapeHtml(value || "—")}</td></tr>`;

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try { payload = await request.json() as Record<string, unknown>; } catch { return NextResponse.json({ success: false, error: "Invalid inquiry data." }, { status: 400 }); }
  if (typeof payload.website === "string" && payload.website.trim()) return NextResponse.json({ success: true });
  const companyName = text(payload.companyName, "companyName"), contactPerson = text(payload.contactPerson, "contactPerson"), email = text(payload.email, "email"), phone = text(payload.phone, "phone"), country = text(payload.country, "country"), projectType = text(payload.projectType, "projectType"), quantity = text(payload.quantity, "quantity"), unit = text(payload.unit, "unit"), deliveryLocation = text(payload.deliveryLocation, "deliveryLocation"), timeframe = text(payload.timeframe, "timeframe"), sku = text(payload.sku, "sku"), collection = text(payload.collection, "collection"), variant = text(payload.variant, "variant"), size = text(payload.size, "size"), subject = text(payload.subject, "subject"), message = text(payload.message, "message"), inquiryType = text(payload.inquiryType, "inquiryType") || "general", selectedCollection = text(payload.selectedCollection, "selectedCollection"), selectedApplication = text(payload.selectedApplication, "selectedApplication"), currentPage = text(payload.currentPage, "currentPage"), locale = text(payload.locale, "locale");
  if (!companyName || !contactPerson || !email || !message || !emailPattern.test(email)) return NextResponse.json({ success: false, error: "Invalid inquiry data." }, { status: 400 });
  const apiKey = process.env.RESEND_API_KEY, to = process.env.INQUIRY_TO_EMAIL, from = process.env.INQUIRY_FROM_EMAIL;
  if (!apiKey || !to || !from) return NextResponse.json({ success: false, error: "Inquiry service is unavailable." }, { status: 500 });
  const typeLabel = inquiryType.charAt(0).toUpperCase() + inquiryType.slice(1);
  const emailSubject = `[TileCo Inquiry] ${subject || `${typeLabel} inquiry`}${selectedCollection && !subject.includes(selectedCollection) ? ` — ${selectedCollection}` : ""} — ${companyName}`;
  const html = `<main style="max-width:680px;margin:0 auto;padding:28px;background:#f6f2e9;color:#202f27"><h1 style="margin:0 0 22px;font:600 22px/1.2 Georgia,serif">TILECO — NEW B2B INQUIRY</h1><table style="border-collapse:collapse;width:100%;background:#fffdf8"><tbody>${row("Inquiry type", inquiryType)}${row("Product", collection || selectedCollection)}${row("SKU", sku)}${row("Collection", collection || selectedCollection)}${row("Variant", variant)}${row("Size", size)}${row("Quantity", `${quantity} ${unit}`.trim())}${row("Project type", projectType)}${row("Delivery location", deliveryLocation)}${row("Timeframe", timeframe)}${row("Company", companyName)}${row("Contact person", contactPerson)}${row("Business email", email)}${row("Phone", phone)}${row("Country", country)}${row("Subject", subject)}${row("Selected application", selectedApplication)}${row("Page / source", currentPage)}${row("Language", locale)}${row("Submitted", new Date().toISOString())}</tbody></table><section style="margin-top:22px;padding:18px;background:#e9eee6"><p style="margin:0 0 8px;color:#556159;font:600 11px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase">Message</p><p style="margin:0;white-space:pre-wrap;font:14px/1.6 Arial,sans-serif">${escapeHtml(message)}</p></section></main>`;
  try {
    const { data, error } = await new Resend(apiKey).emails.send({ from, to: [to], replyTo: email, subject: emailSubject, html });
    if (error) { console.error("[Inquiry] Resend error:", error); return NextResponse.json({ success: false, error: "Inquiry service is unavailable." }, { status: 502 }); }
    console.log("[Inquiry] Email accepted:", data?.id);
    return NextResponse.json({ success: true, id: data?.id ?? null }, { status: 200 });
  } catch (error) { console.error("Inquiry email send failed", error instanceof Error ? error.message : "Unknown error"); return NextResponse.json({ success: false, error: "Inquiry service is unavailable." }, { status: 502 }); }
}
