import Link from "next/link";
import { AdminShell } from "../../../components/admin/admin-shell";
import { requireAdmin } from "../../../lib/admin/auth";
import { contentGroups, getAdminContentBlocks } from "../../../lib/admin/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Content | TileCo Admin", robots: { index: false, follow: false } };

const title = (key: string) => key.split(".").map((part) => part.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())).join(" — ");

export default async function ContentPage() {
  const [admin, blocks] = await Promise.all([requireAdmin(), getAdminContentBlocks()]);
  const configured = new Set(blocks.map((block) => `${block.key}:${block.locale}`));
  return <AdminShell admin={admin}><header><p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Public copy</p><h1 className="mt-2 font-serif text-4xl tracking-tight">Content</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">Edit the selected public copy blocks. Blank fields retain the existing public fallback; this is intentionally not a page builder.</p></header><div className="mt-9 space-y-10">{contentGroups.map((group) => <section key={group.label}><h2 className="border-b border-stone-300 pb-3 font-serif text-2xl">{group.label}</h2><div className="divide-y divide-stone-300">{group.keys.map((key) => <article className="flex flex-wrap items-center justify-between gap-4 py-5" key={key}><div><h3 className="font-medium">{title(key)}</h3><p className="mt-1 text-xs text-stone-500">{configured.has(`${key}:en`) ? "English configured" : "English fallback"} · {configured.has(`${key}:sv`) ? "Swedish configured" : "Swedish fallback"}</p></div><div className="flex flex-wrap gap-2"><Link className="min-h-11 border border-stone-400 px-3 text-sm content-center hover:border-emerald-900" href={`/admin/content/${key}?locale=en`}>Edit English</Link><Link className="min-h-11 border border-stone-400 px-3 text-sm content-center hover:border-emerald-900" href={`/admin/content/${key}?locale=sv`}>Edit Swedish</Link></div></article>)}</div></section>)}</div></AdminShell>;
}
