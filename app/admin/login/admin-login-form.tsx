"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const { error: signInError } = await createClient().auth.signInWithPassword({ email, password });

    if (signInError) {
      setError("We couldn't sign you in. Check your credentials or ask an administrator to verify access.");
      setIsSubmitting(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
      <div><label className="mb-2 block text-sm font-medium text-stone-800" htmlFor="admin-email">Email</label><input id="admin-email" name="email" type="email" autoComplete="email" required disabled={isSubmitting} className="min-h-11 w-full border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/20 disabled:cursor-wait disabled:opacity-70" /></div>
      <div><label className="mb-2 block text-sm font-medium text-stone-800" htmlFor="admin-password">Password</label><input id="admin-password" name="password" type="password" autoComplete="current-password" required disabled={isSubmitting} className="min-h-11 w-full border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/20 disabled:cursor-wait disabled:opacity-70" /></div>
      <p aria-live="polite" className={error ? "text-sm text-red-700" : "sr-only"}>{error}</p>
      <button type="submit" disabled={isSubmitting} className="min-h-11 w-full bg-emerald-950 px-4 text-sm font-medium text-amber-50 transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70">{isSubmitting ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
