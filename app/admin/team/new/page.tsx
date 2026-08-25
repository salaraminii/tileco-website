import Link from "next/link";
import { AdminShell } from "../../../../components/admin/admin-shell";
import { TeamMemberEditor } from "../../../../components/admin/team-member-editor";
import { requireAdmin } from "../../../../lib/admin/auth";
import { createTeamMember } from "../actions";

export const dynamic = "force-dynamic";
export default async function NewTeamMemberPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) { const [admin, query] = await Promise.all([requireAdmin(), searchParams]); return <AdminShell admin={admin}><Link href="/admin/team" className="text-sm underline underline-offset-4">← Team</Link><h1 className="mt-5 font-serif text-4xl tracking-tight">Create team member</h1>{query.error && <p role="alert" className="mt-5 border-l-2 border-red-700 bg-red-50 p-3 text-sm text-red-800">{query.error}</p>}<div className="mt-8 max-w-3xl"><TeamMemberEditor action={createTeamMember} submitLabel="Create member" /></div></AdminShell>; }
