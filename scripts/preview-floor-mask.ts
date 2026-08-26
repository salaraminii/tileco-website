import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createFloorMaskPreview, type TileCompositeConfig } from "../lib/ai/images/tile-material-compositor";

type SceneConfig = TileCompositeConfig & { sourcePath: string; dimensions: { width: number; height: number } };

async function main() {
  const name = process.argv[2];
  const configPath = name === "terrace" ? "tools/local-ai/scenes/application-outdoor.json" : name === "walkway" ? "tools/local-ai/scenes/norr-travertine-walkway.json" : undefined;
  if (!configPath) throw new Error("Usage: tsx scripts/preview-floor-mask.ts <terrace|walkway>.");
  const scene = JSON.parse(await readFile(configPath, "utf8")) as SceneConfig;
  const output = "C:/Users/salar/TileCoLocalAI/outputs/raw";
  await mkdir(output, { recursive: true });
  const preview = await createFloorMaskPreview(scene.sourcePath, scene);
  const prefix = name === "terrace" ? "terrace" : "walkway";
  await writeFile(path.join(output, `${prefix}-floor-mask-v2.png`), preview.mask);
  await writeFile(path.join(output, `${prefix}-floor-mask-overlay-v2.png`), preview.overlay);
  console.log(`LOCAL_${prefix.toUpperCase()}_MASK_V2_CREATED`);
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Floor mask preview failed."); process.exitCode = 1; });
