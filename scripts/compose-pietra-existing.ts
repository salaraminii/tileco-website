import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { composeTileMaterial, type TileCompositeConfig } from "../lib/ai/images/tile-material-compositor";

type Variant = "a1" | "a2" | "a4";
type Application = "terrace" | "walkway";
type SceneConfig = TileCompositeConfig & { sourcePath: string; dimensions: { width: number; height: number } };
const applications: Record<Application, { scene: string; index: "01" | "02" }> = {
  terrace: { scene: "tools/local-ai/scenes/application-outdoor.json", index: "01" },
  walkway: { scene: "tools/local-ai/scenes/norr-travertine-walkway.json", index: "02" },
};

async function main() {
  const [variant, application] = process.argv.slice(2) as [Variant, Application];
  if (!(["a1", "a2", "a4"] as string[]).includes(variant) || !(["terrace", "walkway"] as string[]).includes(application)) throw new Error("Usage: tsx scripts/compose-pietra-existing.ts <a1|a2|a4> <terrace|walkway>.");
  const selected = applications[application]; const prefix = `pietra-${variant}`; const suffix = `${application}-existing`;
  const skuConfig = JSON.parse(await readFile(`tools/local-ai/compositions/${prefix}-${suffix}.json`, "utf8")) as TileCompositeConfig;
  const sceneConfig = JSON.parse(await readFile(selected.scene, "utf8")) as SceneConfig;
  const config: TileCompositeConfig = { ...skuConfig, ...sceneConfig };
  const renderScale = config.renderScale ?? 1; const metadata = await sharp(sceneConfig.sourcePath).metadata();
  if (!metadata.width || !metadata.height) throw new Error("The source image dimensions could not be read.");
  const workingConfig: TileCompositeConfig = renderScale === 1 ? config : { ...config, floorPolygon: config.floorPolygon.map((point) => ({ x: point.x * renderScale, y: point.y * renderScale })) as TileCompositeConfig["floorPolygon"] };
  const output = "C:/Users/salar/TileCoLocalAI/outputs"; const raw = path.join(output, "raw"); await mkdir(raw, { recursive: true });
  const basePath = path.join(raw, `${prefix}-base-${suffix}.png`);
  await sharp(sceneConfig.sourcePath).resize(metadata.width * renderScale, metadata.height * renderScale, { kernel: sharp.kernel.lanczos3 }).png().toFile(basePath);
  const result = await composeTileMaterial(basePath, `docs/image-generation/priority-a/pietra/${prefix}-reference.webp`, workingConfig);
  await writeFile(path.join(raw, `${prefix}-floor-mask-${suffix}.png`), result.mask); await writeFile(path.join(raw, `${prefix}-lighting-map-${suffix}.png`), result.lighting); await writeFile(path.join(raw, `${prefix}-tile-grid-${suffix}.png`), result.grid); await writeFile(path.join(raw, `${prefix}-composite-${suffix}.png`), result.composite);
  await sharp(result.composite).resize(1536, 1024, { fit: "cover", kernel: sharp.kernel.lanczos3 }).webp({ quality: 84, effort: 5 }).toFile(path.join(output, `${prefix}-application-${selected.index}-existing.webp`));
  console.log(`LOCAL_PIETRA_${variant.toUpperCase()}_${application.toUpperCase()}_CREATED`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Pietra compositing failed."); process.exitCode = 1; });
