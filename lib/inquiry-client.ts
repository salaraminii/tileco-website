export async function submitInquiry(payload: Record<string, unknown>) {
  const response = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  let result: { success?: boolean };
  try { result = await response.json() as { success?: boolean }; } catch { throw new Error("Invalid API response"); }
  if (!response.ok || result?.success !== true) throw new Error("Inquiry failed");
  return result;
}
