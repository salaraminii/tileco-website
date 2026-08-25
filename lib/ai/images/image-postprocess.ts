import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/** Lightweight display upscaling only; no second AI model is required. */
export async function postprocessApplicationImage(inputPath: string, outputDirectory: string, filename: string) {
  await mkdir(outputDirectory, { recursive: true });
  const outputPath = path.join(outputDirectory, filename);
  await sharp(inputPath)
    .resize({ width: 1536, height: 1024, fit: "cover", kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84, effort: 5 })
    .toFile(outputPath);
  const metadata = await sharp(outputPath).metadata();
  return { outputPath, width: metadata.width ?? null, height: metadata.height ?? null };
}
