import { access, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { getLocalImageConfig, requiredExecutionVariables } from "../../../lib/ai/images/local-config";
import { loadLocalImageEnvironment } from "../../../lib/ai/images/environment";
import { checkComfyUiConnection } from "../../../lib/ai/images/providers/comfyui-client";
import { readGenerationManifest, referencePathFor } from "../../../lib/ai/images/manifest";

async function main() {
  await loadLocalImageEnvironment();
  const config = getLocalImageConfig();
  const localOnly = process.argv.includes("--local-only");
  let failed = false;
  const check = async (name: string, action: () => Promise<void>) => {
    try { await action(); console.log(`PASS  ${name}`); } catch (error) { failed = true; console.log(`FAIL  ${name} — ${error instanceof Error ? error.message : "Unavailable"}`); }
  };

  console.log(`TileCo local image healthcheck${localOnly ? " (LOCAL ONLY)" : ""} — provider: ${config.provider}`);
  if (localOnly && config.provider !== "comfyui") {
    console.log("FAIL  local-only provider — IMAGE_PROVIDER must be comfyui.");
    failed = true;
  }
  for (const name of requiredExecutionVariables(config.provider, localOnly)) {
    const present = Boolean(process.env[name]);
    console.log(`${present ? "PASS" : "FAIL"}  environment: ${name}${present ? "" : " is not configured"}`);
    if (!present) failed = true;
  }
  if (localOnly) for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"]) {
    console.log(`${process.env[name] ? "PASS" : "WARN"}  Supabase: ${name}${process.env[name] ? "" : " is not configured (not needed for local-only generation)"}`);
  }
  let manifest: Awaited<ReturnType<typeof readGenerationManifest>> = [];
  await check("internal reference manifest", async () => { manifest = await readGenerationManifest(); });
  await check("Raphael Cream exact reference", async () => {
    const entry = manifest.find((candidate) => candidate.sku === "raphael-cream");
    if (!entry) throw new Error("Raphael Cream is absent from the generation manifest.");
    await access(referencePathFor(entry));
  });
  await check("ComfyUI workflow", async () => { await access(config.workflowPath); });
  await check("ComfyUI portable installation", async () => {
    await access(path.join(config.comfyUiInstallDirectory, "ComfyUI", "main.py"));
    await access(path.join(config.comfyUiInstallDirectory, "python_embeded", "python.exe"));
  });
  await check(`selected checkpoint: ${config.checkpointName}`, async () => {
    const checkpointPath = path.join(config.modelDirectory, "checkpoints", config.checkpointName);
    await access(checkpointPath);
    const checkpoint = await stat(checkpointPath);
    if (config.checkpointName === "v1-5-pruned-emaonly.safetensors" && checkpoint.size < 4_000_000_000) {
      throw new Error("The official SD 1.5 checkpoint is incomplete; wait for its download to finish.");
    }
  });
  await check("local output directory", async () => { await mkdir(config.outputDirectory, { recursive: true }); });
  if (config.provider === "comfyui") await check("ComfyUI at " + config.comfyUiBaseUrl, async () => { await checkComfyUiConnection(config.comfyUiBaseUrl); });
  if (failed) process.exitCode = 1;
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Local AI healthcheck failed."); process.exitCode = 1; });
