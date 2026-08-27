export async function submitInquiry(payload: Record<string, unknown>) {
  const response = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  let result: { success?: boolean; error?: string } = {};
  try { result = await response.json(); } catch { /* Invalid JSON is a failed API response. */ }
  if (!response.ok || result.success !== true) throw new Error(result.error || "Inquiry failed");
  return result;
}
