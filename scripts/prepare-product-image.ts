import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

type Args = { sku: string; reference: string; scene?: string };

function args(argv: string[]): Args {
  const value = (name: string) => { const index = argv.indexOf(name); return index >= 0 ? argv[index + 1] : undefined; };
  const sku = value("--sku"); const reference = value("--reference"); const scene = value("--scene");
  if (!sku || !reference) throw new Error("Usage: prepare-product-image --sku <slug> --reference <image> [--scene <image>]");
  return { sku, reference, scene };
}

async function main() {
  const { sku, reference, scene } = args(process.argv.slice(2));
  const root = path.resolve("staging/product-images", sku);
  await mkdir(root, { recursive: true });

  const product = await sharp(reference).rotate().resize({ width: 560, height: 1000, fit: "inside", kernel: sharp.kernel.lanczos3 }).sharpen({ sigma: 0.45 }).png().toBuffer();
  const productMeta = await sharp(product).metadata();
  const canvas = await sharp({ create: { width: 1536, height: 1024, channels: 4, background: { r: 248, g: 247, b: 242, alpha: 1 } } })
    .composite([{ input: product, left: Math.round((1536 - (productMeta.width ?? 1)) / 2), top: Math.round((1024 - (productMeta.height ?? 1)) / 2) }])
    .webp({ quality: 88, effort: 6 }).toFile(path.join(root, "primary.webp"));

  console.log(`PRODUCT_CANDIDATE ${path.join(root, "primary.webp")}`);
  console.log(`PRODUCT_DIMENSIONS ${canvas.width}x${canvas.height}`);
}

main().catch((error) => { console.error(error instanceof Error ? error.message : "Product preparation failed."); process.exitCode = 1; });
