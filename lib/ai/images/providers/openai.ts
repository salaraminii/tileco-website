import { createReadStream } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import OpenAI from "openai";
import { getLocalImageConfig } from "../local-config";
import { APPLICATION_IMAGE_MODEL, APPLICATION_IMAGE_QUALITY, APPLICATION_IMAGE_SIZE } from "../prompt-builder";
import type { ApplicationImageProvider } from "./types";

export function createOpenAiProvider(): ApplicationImageProvider {
  const config = getLocalImageConfig();
  return {
    id: "openai",
    model: APPLICATION_IMAGE_MODEL,
    async assertReady() {
      if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured.");
    },
    async generate(plan) {
      if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured.");
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const response = await client.images.edit({ model: APPLICATION_IMAGE_MODEL, image: createReadStream(plan.referencePath), input_fidelity: "high", prompt: plan.prompt, n: 1, size: APPLICATION_IMAGE_SIZE, quality: APPLICATION_IMAGE_QUALITY, output_format: "webp", output_compression: 90, background: "opaque" });
      const encoded = response.data?.[0]?.b64_json;
      if (!encoded) throw new Error("The image API did not return image data.");
      const rawDirectory = path.join(config.outputDirectory, "raw");
      await mkdir(rawDirectory, { recursive: true });
      const sourcePath = path.join(rawDirectory, `${plan.sku}-application-0${plan.ordinal}.webp`);
      await writeFile(sourcePath, Buffer.from(encoded, "base64"));
      return { sourcePath, provider: "openai", model: APPLICATION_IMAGE_MODEL };
    },
  };
}
