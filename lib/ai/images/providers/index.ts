import { getLocalImageConfig } from "../local-config";
import { createComfyUiProvider } from "./comfyui";
import { createOpenAiProvider } from "./openai";

export function getApplicationImageProvider() {
  return getLocalImageConfig().provider === "openai" ? createOpenAiProvider() : createComfyUiProvider();
}
