import { AdminLoginForm } from "./admin-login-form";

export const metadata = { title: "Admin sign in | TileCo", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return <main className="min-h-dvh bg-stone-100 px-5 py-10 text-stone-950 sm:grid sm:place-items-center sm:p-8"><section className="mx-auto w-full max-w-md border border-stone-200 bg-stone-50 p-7 shadow-sm sm:p-10"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">TileCo</p><h1 className="mt-4 font-serif text-4xl tracking-tight">Admin sign in</h1><p className="mt-3 text-sm leading-6 text-stone-600">Use an account that has been explicitly added to TileCo Admin.</p><AdminLoginForm /></section></main>;
}
