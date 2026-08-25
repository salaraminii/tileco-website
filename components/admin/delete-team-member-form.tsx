"use client";

export function DeleteTeamMemberForm({ action }: { action: () => void | Promise<void> }) {
  return <form action={action} onSubmit={(event) => { if (!window.confirm("Delete this team member? This cannot be undone.")) event.preventDefault(); }}><button className="min-h-11 text-sm text-red-800 underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-red-800">Delete member</button></form>;
}
