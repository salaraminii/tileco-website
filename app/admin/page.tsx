import { requireAdmin } from "../../lib/admin/auth";
import { signOutAdmin } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "TileCo Admin", robots: { index: false, follow: false } };

const placeholders = ["Products", "Media", "Team", "Website settings"];

export default async function AdminPage() {
  const admin = await requireAdmin();
  return <main className="min-h-dvh bg-stone-100 px-5 py-8 text-stone-950 sm:px-8 sm:py-12"><div className="mx-auto max-w-5xl"><header className="flex flex-col gap-5 border-b border-stone-300 pb-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Private workspace</p><h1 className="mt-3 font-serif text-4xl tracking-tight">TileCo Admin</h1></div><div className="text-sm text-stone-600 sm:text-right"><p>{admin.email ?? "Signed-in TileCo user"}</p><p className="mt-1 capitalize">{admin.role}</p><form action={signOutAdmin} className="mt-3"><button className="min-h-11 border border-stone-400 px-4 text-sm font-medium text-stone-800 transition hover:border-emerald-900 hover:text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:ring-offset-2">Sign out</button></form></div></header><section className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="Admin areas under development">{placeholders.map((item) => <button key={item} type="button" disabled className="min-h-32 border border-stone-300 bg-stone-50 p-5 text-left text-lg font-medium text-stone-500 disabled:cursor-not-allowed disabled:opacity-80">{item}<span className="mt-2 block text-sm font-normal">Available in a later admin phase</span></button>)}</section></div></main>;
}
