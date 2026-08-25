import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ApplicationImagePlan } from "../prompt-builder";
import type { LocalImageConfig } from "../local-config";

type ComfyHistoryImage = { filename: string; subfolder?: string; type?: string };

const request = async (url: string, init?: RequestInit) => {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`ComfyUI request failed (${response.status}).`);
  return response;
};

export async function checkComfyUiConnection(baseUrl: string) {
  await request(`${baseUrl}/system_stats`);
}

export async function generateWithComfyUi(config: LocalImageConfig, plan: ApplicationImagePlan) {
  try {
    return await generateOnce(config, plan);
  } catch (error) {
    if (!(error instanceof Error) || !/out of memory|cuda error|allocation/i.test(error.message)) throw error;
    return generateOnce(config, plan, true);
  }
}

async function generateOnce(config: LocalImageConfig, plan: ApplicationImagePlan, conservativeFallback = false) {
  await checkComfyUiConnection(config.comfyUiBaseUrl);
  const referenceName = await uploadReference(config.comfyUiBaseUrl, plan);
  const workflow = await configuredWorkflow(config, plan, referenceName, conservativeFallback);
  const clientId = randomUUID();
  const promptResponse = await request(`${config.comfyUiBaseUrl}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow, client_id: clientId }),
  });
  const promptPayload = await promptResponse.json() as { prompt_id?: string; error?: unknown };
  if (!promptPayload.prompt_id) throw new Error("ComfyUI did not accept the workflow prompt.");
  const image = await waitForImage(config.comfyUiBaseUrl, promptPayload.prompt_id);
  const parameters = new URLSearchParams({ filename: image.filename, subfolder: image.subfolder ?? "", type: image.type ?? "output" });
  const bytes = Buffer.from(await (await request(`${config.comfyUiBaseUrl}/view?${parameters}`)).arrayBuffer());
  const rawDirectory = path.join(config.outputDirectory, "raw");
  await mkdir(rawDirectory, { recursive: true });
  const rawPath = path.join(rawDirectory, `${plan.sku}-application-0${plan.ordinal}${conservativeFallback ? "-fallback" : ""}.png`);
  await writeFile(rawPath, bytes);
  return rawPath;
}

async function uploadReference(baseUrl: string, plan: ApplicationImagePlan) {
  const referenceBytes = await readFile(plan.referencePath);
  const filename = `tileco-reference-${plan.sku}.webp`;
  const form = new FormData();
  form.set("image", new Blob([referenceBytes], { type: "image/webp" }), filename);
  form.set("overwrite", "true");
  const response = await request(`${baseUrl}/upload/image`, { method: "POST", body: form });
  const payload = await response.json() as { name?: string };
  if (!payload.name) throw new Error("ComfyUI did not return the uploaded reference filename.");
  return payload.name;
}

async function configuredWorkflow(config: LocalImageConfig, plan: ApplicationImagePlan, referenceName: string, conservativeFallback: boolean) {
  let workflow: Record<string, { inputs?: Record<string, unknown> }>;
  try {
    workflow = JSON.parse(await readFile(config.workflowPath, "utf8")) as Record<string, { inputs?: Record<string, unknown> }>;
  } catch {
    throw new Error("The configured ComfyUI workflow file is unavailable or invalid.");
  }
  const set = (id: string, input: string, value: unknown) => {
    if (!workflow[id]?.inputs) throw new Error(`The ComfyUI workflow is missing expected node ${id}.`);
    workflow[id].inputs![input] = value;
  };
  set("1", "ckpt_name", config.checkpointName);
  set("3", "image", referenceName);
  set("6", "text", plan.prompt);
  set("8", "seed", Math.floor(Math.random() * 2_147_483_647));
  if (conservativeFallback) {
    set("4", "width", 640);
    set("4", "height", 416);
    set("8", "steps", 16);
    set("8", "cfg", 5);
  }
  set("10", "filename_prefix", `tileco/${plan.family}/${plan.sku}/application-0${plan.ordinal}`);
  return workflow;
}

async function waitForImage(baseUrl: string, promptId: string): Promise<ComfyHistoryImage> {
  const deadline = Date.now() + 10 * 60_000;
  while (Date.now() < deadline) {
    const response = await request(`${baseUrl}/history/${encodeURIComponent(promptId)}`);
    const history = await response.json() as Record<string, { status?: { status_str?: string; messages?: unknown[] }; outputs?: Record<string, { images?: ComfyHistoryImage[] }> }>;
    const item = history[promptId];
    if (item?.status?.status_str === "error") throw new Error(`ComfyUI reported a workflow error: ${JSON.stringify(item.status.messages ?? [])}`);
    const image = item?.outputs?.["10"]?.images?.[0];
    if (image) return image;
    await new Promise((resolve) => setTimeout(resolve, 1_500));
  }
  throw new Error("ComfyUI did not finish within ten minutes.");
}
