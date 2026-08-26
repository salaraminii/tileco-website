import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { composeTileMaterial, type TileCompositeConfig } from "../lib/ai/images/tile-material-compositor";

async function main() {
  const output = "C:/Users/salar/TileCoLocalAI/outputs";
  const source = "public/images/application-outdoor.webp";
  const reference = "docs/image-generation/priority-a/raphael/raphael-cream-reference.webp";
  const config = JSON.parse(await readFile("tools/local-ai/compositions/raphael-cream-terrace-existing.json", "utf8")) as TileCompositeConfig;
  const raw = path.join(output, "raw");
  await mkdir(raw, { recursive: true });
  const basePath = path.join(raw, "raphael-cream-base-terrace-existing.png");
  await sharp(source).png().toFile(basePath);
  const result = await composeTileMaterial(basePath, reference, config);
  await writeFile(path.join(raw, "raphael-cream-floor-mask-existing.png"), result.mask);
  await writeFile(path.join(raw, "raphael-cream-lighting-map-existing.png"), result.lighting);
  await writeFile(path.join(raw, "raphael-cream-tile-grid-existing.png"), result.grid);
  await writeFile(path.join(raw, "raphael-cream-composite-existing.png"), result.composite);
  await sharp(result.composite).resize(1536, 1024, { fit: "cover", kernel: sharp.kernel.lanczos3 }).webp({ quality: 84, effort: 5 }).toFile(path.join(output, "raphael-cream-application-01-existing.webp"));
  console.log("LOCAL_EXISTING_SCENE_COMPOSITE_CREATED");
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Existing-scene compositing failed."); process.exitCode = 1; });
