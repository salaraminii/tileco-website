"use client";

export function DeleteImageForm({ action, legacy }: { action: () => void | Promise<void>; legacy: boolean }) {
  return <form action={action} onSubmit={(event) => { if (!window.confirm(legacy ? "Remove this legacy image record? The local repository file will not be deleted." : "Delete this uploaded image? This permanently removes its database record and Storage file.")) event.preventDefault(); }} className="mt-3">
    <button className="min-h-11 text-sm text-red-800 underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-red-800">Delete image</button>
  </form>;
}
