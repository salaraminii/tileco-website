import Link from "next/link";
import { signOutAdmin } from "../../app/admin/actions";
import type { AdminIdentity } from "../../lib/admin/auth";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/media", label: "Media" },
];

export function AdminShell({ admin, children }: { admin: AdminIdentity; children: React.ReactNode }) {
  return <main className="min-h-dvh bg-stone-100 text-stone-950"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:px-8 lg:py-8"><aside className="border-b border-stone-300 pb-5 lg:min-h-[calc(100dvh-4rem)] lg:border-b-0 lg:border-r lg:pr-6"><Link href="/admin" className="font-serif text-3xl tracking-tight">TileCo <span className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Admin</span></Link><nav className="mt-6 flex flex-wrap gap-x-5 gap-y-3 lg:flex-col lg:gap-1" aria-label="Admin navigation">{items.map((item) => <Link key={item.href} href={item.href} className="min-h-11 content-center text-sm font-medium text-stone-700 transition hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-800">{item.label}</Link>)}{["Team", "Website settings"].map((item) => <span key={item} aria-disabled="true" className="min-h-11 content-center text-sm text-stone-400">{item}<small className="ml-1 text-[10px] uppercase tracking-wide">Soon</small></span>)}</nav><div className="mt-6 border-t border-stone-300 pt-4 text-xs text-stone-500 lg:mt-auto"><p>{admin.email ?? "Signed-in TileCo user"}</p><form action={signOutAdmin} className="mt-3"><button className="min-h-11 text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-800">Sign out</button></form></div></aside><section className="min-w-0">{children}</section></div></main>;
}
