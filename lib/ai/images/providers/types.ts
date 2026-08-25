import type { ApplicationImagePlan } from "../prompt-builder";

export type GeneratedLocalImage = { sourcePath: string; provider: "comfyui" | "openai"; model: string };

export interface ApplicationImageProvider {
  id: "comfyui" | "openai";
  model: string;
  assertReady(): Promise<void>;
  generate(plan: ApplicationImagePlan): Promise<GeneratedLocalImage>;
}
