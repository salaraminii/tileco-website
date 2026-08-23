export async function submitInquiry(payload: Record<string, unknown>) {
  const response = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  try { await response.json(); } catch { /* A 2xx response is still an accepted inquiry. */ }
  if (!response.ok) throw new Error("Inquiry failed");
  return { ok: true };
}
