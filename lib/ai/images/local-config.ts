import path from "node:path";
import { homedir } from "node:os";

export type ImageProviderId = "comfyui" | "openai";

export type LocalImageConfig = {
  provider: ImageProviderId;
  comfyUiBaseUrl: string;
  workflowPath: string;
  outputDirectory: string;
  checkpointName: string;
  comfyUiInstallDirectory: string;
  modelDirectory: string;
};

const resolvePath = (value: string) => path.isAbsolute(value) ? value : path.resolve(process.cwd(), value);
const localAiRoot = path.join(homedir(), "TileCoLocalAI");

export function getLocalImageConfig(): LocalImageConfig {
  const provider = (process.env.IMAGE_PROVIDER ?? "comfyui").toLowerCase();
  if (provider !== "comfyui" && provider !== "openai") throw new Error("IMAGE_PROVIDER must be either comfyui or openai.");
  return {
    provider,
    comfyUiBaseUrl: (process.env.COMFYUI_BASE_URL ?? "http://127.0.0.1:8188").replace(/\/$/, ""),
    workflowPath: resolvePath(process.env.COMFYUI_WORKFLOW_PATH ?? "tools/local-ai/workflows/tileco-application-sd15.json"),
    outputDirectory: resolvePath(process.env.COMFYUI_OUTPUT_DIR ?? path.join(localAiRoot, "outputs")),
    checkpointName: process.env.COMFYUI_CHECKPOINT_NAME ?? "v1-5-pruned-emaonly.safetensors",
    comfyUiInstallDirectory: resolvePath(process.env.COMFYUI_INSTALL_PATH ?? path.join(localAiRoot, "ComfyUI")),
    modelDirectory: resolvePath(process.env.COMFYUI_MODEL_DIRECTORY ?? path.join(localAiRoot, "models")),
  };
}

export function requiredExecutionVariables(provider = getLocalImageConfig().provider, localOnly = false) {
  const shared = localOnly ? [] : ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"];
  return provider === "openai" ? ["OPENAI_API_KEY", ...shared] : ["COMFYUI_BASE_URL", ...shared];
}
