import Link from "next/link";
import { AdminShell } from "../../../../components/admin/admin-shell";
import { ProductEditor } from "../../../../components/admin/product-editor";
import { requireAdmin } from "../../../../lib/admin/auth";
import { createProduct } from "../actions";

export const dynamic = "force-dynamic";
export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) { const [admin, params] = await Promise.all([requireAdmin(), searchParams]); return <AdminShell admin={admin}><Link href="/admin/products" className="text-sm underline underline-offset-4">← Products</Link><h1 className="mt-5 font-serif text-4xl tracking-tight">Add product</h1>{params.error && <p role="alert" className="mt-4 border-l-2 border-red-700 bg-red-50 p-3 text-sm text-red-800">{params.error}</p>}<p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">New products start as drafts. Leave any unconfirmed technical value empty.</p><div className="mt-8"><ProductEditor action={createProduct} submitLabel="Create draft product" /></div></AdminShell>; }
