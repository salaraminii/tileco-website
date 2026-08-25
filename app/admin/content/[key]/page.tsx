import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "../../../../components/admin/admin-shell";
import { requireAdmin } from "../../../../lib/admin/auth";
import { getAdminContentBlock, isContentKey } from "../../../../lib/admin/content";
import { saveContentBlock } from "../actions";

const previewPath: Record<string, Record<"en" | "sv", string>> = { "homepage.hero": { en: "/", sv: "/sv" }, "homepage.professional-buyers": { en: "/", sv: "/sv" }, "homepage.architectural-inspiration": { en: "/", sv: "/sv" }, "homepage.purchasing-process": { en: "/", sv: "/sv" }, "homepage.final-cta": { en: "/", sv: "/sv" }, "about.intro": { en: "/about", sv: "/sv/about" }, "buyers.intro": { en: "/buyers", sv: "/sv/buyers" }, "contact.intro": { en: "/contact", sv: "/sv/contact" } };

export const dynamic = "force-dynamic";
export default async function ContentEditorPage({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ locale?: string; error?: string; saved?: string }> }) {
  const [{ key }, query, admin] = await Promise.all([params, searchParams, requireAdmin()]);
  if (!isContentKey(key)) notFound();
  const locale = query.locale === "sv" ? "sv" : "en";
  const block = await getAdminContentBlock(key, locale);
  const action = saveContentBlock.bind(null, key, locale);
  const preview = `/api/admin/preview?redirect=${encodeURIComponent(previewPath[key][locale])}`;
  return <AdminShell admin={admin}><Link href="/admin/content" className="text-sm underline underline-offset-4">← Content</Link><header className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">{locale === "en" ? "English" : "Swedish"}</p><h1 className="mt-2 font-serif text-4xl tracking-tight">{key}</h1></div><a className="min-h-11 border border-stone-400 px-4 text-sm font-medium content-center hover:border-emerald-900" href={preview} target="_blank" rel="noreferrer">Preview {locale === "en" ? "English" : "Swedish"}</a></header>{query.error && <p className="mt-5 border-l-2 border-red-700 bg-red-50 p-3 text-sm text-red-800" role="alert">{query.error}</p>}{query.saved && <p className="mt-5 border-l-2 border-emerald-800 bg-emerald-50 p-3 text-sm text-emerald-900" role="status">Content saved and public cache refreshed.</p>}<form action={action} className="mt-8 max-w-4xl space-y-6"><Field label="Eyebrow" name="eyebrow" value={block?.eyebrow}/><Field label="Heading" name="heading" value={block?.heading}/><label className="grid gap-2 text-sm font-medium">Body<textarea className="min-h-36 border border-stone-300 bg-white p-3 font-normal" defaultValue={block?.body ?? ""} name="body" /></label><Field label="CTA label" name="cta_label" value={block?.cta_label}/><Field label="CTA URL" name="cta_url" value={block?.cta_url}/><Field label="Image URL" name="image_url" value={block?.image_url}/><p className="text-xs leading-5 text-stone-500">Leave any field blank to keep the approved static public copy or image.</p><button className="min-h-11 bg-emerald-950 px-5 text-sm font-medium text-amber-50 hover:bg-emerald-900" type="submit">Save</button></form></AdminShell>;
}
function Field({ label, name, value }: { label: string; name: string; value?: string | null }) { return <label className="grid gap-2 text-sm font-medium">{label}<input className="min-h-11 border border-stone-300 bg-white px-3 font-normal" defaultValue={value ?? ""} name={name} type="text" /></label>; }
