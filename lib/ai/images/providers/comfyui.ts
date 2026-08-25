import { access } from "node:fs/promises";
import { getLocalImageConfig } from "../local-config";
import type { ApplicationImageProvider } from "./types";
import { checkComfyUiConnection, generateWithComfyUi } from "./comfyui-client";

export function createComfyUiProvider(): ApplicationImageProvider {
  const config = getLocalImageConfig();
  return {
    id: "comfyui",
    model: `SD 1.5 checkpoint: ${config.checkpointName}`,
    async assertReady() {
      await access(config.workflowPath);
      await checkComfyUiConnection(config.comfyUiBaseUrl);
    },
    async generate(plan) {
      const sourcePath = await generateWithComfyUi(config, plan);
      return { sourcePath, provider: "comfyui", model: config.checkpointName };
    },
  };
}
