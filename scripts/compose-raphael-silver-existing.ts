import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { composeTileMaterial, type TileCompositeConfig } from "../lib/ai/images/tile-material-compositor";

const applications = {
  terrace: {
    source: "public/images/application-outdoor.webp",
    config: "tools/local-ai/compositions/raphael-silver-terrace-existing.json",
    base: "raphael-silver-base-terrace-existing.png",
    mask: "raphael-silver-floor-mask-terrace-existing.png",
    lighting: "raphael-silver-lighting-map-terrace-existing.png",
    grid: "raphael-silver-tile-grid-terrace-existing.png",
    composite: "raphael-silver-composite-terrace-existing.png",
    final: "raphael-silver-application-01-existing.webp",
  },
  walkway: {
    source: "public/images/collections/norr-travertine/primary.webp",
    config: "tools/local-ai/compositions/raphael-silver-walkway-existing.json",
    base: "raphael-silver-base-walkway-existing.png",
    mask: "raphael-silver-floor-mask-walkway-existing.png",
    lighting: "raphael-silver-lighting-map-walkway-existing.png",
    grid: "raphael-silver-tile-grid-walkway-existing.png",
    composite: "raphael-silver-composite-walkway-existing.png",
    final: "raphael-silver-application-02-existing.webp",
  },
} as const;

async function main() {
  const application = process.argv[2] as keyof typeof applications;
  const selected = applications[application];
  if (!selected) throw new Error("Choose one local Raphael Silver application: terrace or walkway.");

  const output = "C:/Users/salar/TileCoLocalAI/outputs";
  const raw = path.join(output, "raw");
  const reference = "docs/image-generation/priority-a/raphael/raphael-silver-reference.webp";
  const config = JSON.parse(await readFile(selected.config, "utf8")) as TileCompositeConfig;
  await mkdir(raw, { recursive: true });
  const basePath = path.join(raw, selected.base);
  await sharp(selected.source).png().toFile(basePath);
  const result = await composeTileMaterial(basePath, reference, config);
  await writeFile(path.join(raw, selected.mask), result.mask);
  await writeFile(path.join(raw, selected.lighting), result.lighting);
  await writeFile(path.join(raw, selected.grid), result.grid);
  await writeFile(path.join(raw, selected.composite), result.composite);
  await sharp(result.composite).resize(1536, 1024, { fit: "cover", kernel: sharp.kernel.lanczos3 }).webp({ quality: 84, effort: 5 }).toFile(path.join(output, selected.final));
  console.log(`LOCAL_RAPHAEL_SILVER_${application.toUpperCase()}_CREATED`);
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Raphael Silver compositing failed."); process.exitCode = 1; });
