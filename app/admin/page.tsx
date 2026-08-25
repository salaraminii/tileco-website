import Link from "next/link";
import { AdminShell } from "../../components/admin/admin-shell";
import { requireAdmin } from "../../lib/admin/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "TileCo Admin", robots: { index: false, follow: false } };

const placeholders: string[] = [];

export default async function AdminPage() {
  const admin = await requireAdmin();
  return <AdminShell admin={admin}><header><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Private workspace</p><h1 className="mt-3 font-serif text-4xl tracking-tight">TileCo Admin</h1><p className="mt-3 max-w-xl text-sm leading-6 text-stone-600">Manage approved CMS records without changing the current public website.</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="Admin areas"><Link href="/admin/products" className="min-h-32 border border-stone-300 bg-stone-50 p-5 text-lg font-medium transition hover:border-emerald-900">Products<span className="mt-2 block text-sm font-normal text-stone-600">Create, edit, publish, archive, and manage assets.</span></Link><Link href="/admin/team" className="min-h-32 border border-stone-300 bg-stone-50 p-5 text-lg font-medium transition hover:border-emerald-900">Team<span className="mt-2 block text-sm font-normal text-stone-600">Manage contact profiles and display order.</span></Link><Link href="/admin/settings" className="min-h-32 border border-stone-300 bg-stone-50 p-5 text-lg font-medium transition hover:border-emerald-900">Website settings<span className="mt-2 block text-sm font-normal text-stone-600">Prepare company, social, and default SEO settings.</span></Link>{placeholders.map((item) => <button key={item} type="button" disabled className="min-h-32 border border-stone-300 bg-stone-50 p-5 text-left text-lg font-medium text-stone-500 disabled:cursor-not-allowed disabled:opacity-80">{item}<span className="mt-2 block text-sm font-normal">Available in a later admin phase</span></button>)}</section></AdminShell>;
}
