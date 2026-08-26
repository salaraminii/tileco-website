import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { composeTileMaterial, type TileCompositeConfig } from "../lib/ai/images/tile-material-compositor";

async function main() {
  const output = "C:/Users/salar/TileCoLocalAI/outputs";
  const source = "public/images/collections/norr-travertine/primary.webp";
  const reference = "docs/image-generation/priority-a/raphael/raphael-cream-reference.webp";
  const config = JSON.parse(await readFile("tools/local-ai/compositions/raphael-cream-walkway-existing.json", "utf8")) as TileCompositeConfig;
  const raw = path.join(output, "raw");
  await mkdir(raw, { recursive: true });
  const basePath = path.join(raw, "raphael-cream-base-walkway-existing.png");
  await sharp(source).png().toFile(basePath);
  const result = await composeTileMaterial(basePath, reference, config);
  await writeFile(path.join(raw, "raphael-cream-floor-mask-walkway-existing.png"), result.mask);
  await writeFile(path.join(raw, "raphael-cream-lighting-map-walkway-existing.png"), result.lighting);
  await writeFile(path.join(raw, "raphael-cream-tile-grid-walkway-existing.png"), result.grid);
  await writeFile(path.join(raw, "raphael-cream-composite-walkway-existing.png"), result.composite);
  await sharp(result.composite).resize(1536, 1024, { fit: "cover", kernel: sharp.kernel.lanczos3 }).webp({ quality: 84, effort: 5 }).toFile(path.join(output, "raphael-cream-application-02-existing.webp"));
  console.log("LOCAL_EXISTING_WALKWAY_COMPOSITE_CREATED");
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Existing-walkway compositing failed."); process.exitCode = 1; });
