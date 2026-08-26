import sharp from "sharp";

export type Point = { x: number; y: number };
export type TileCompositeConfig = {
  floorPolygon: [Point, Point, Point, Point];
  columns: number;
  rows: number;
  groutPx: number;
  materialOpacity: number;
  edgeFeatherPx?: number;
  lightingBlurPx?: number;
  tileVariation?: boolean;
};

type RgbaImage = { data: Buffer; width: number; height: number };

/** Deterministically maps actual material pixels into a documented floor plane. */
export async function composeTileMaterial(scenePath: string, materialPath: string, config: TileCompositeConfig) {
  const scene = await loadRgba(scenePath);
  const tile = await loadRgba(materialPath, 160, 160);
  const grid = buildTileGrid(tile, config.columns, config.rows, config.groutPx, config.tileVariation ?? false);
  const hardMask = polygonMask(scene.width, scene.height, config.floorPolygon);
  const mask = await featherMask(hardMask, scene.width, scene.height, config.edgeFeatherPx ?? 1.2);
  const lighting = await lightingMap(scene, config.lightingBlurPx ?? 28);
  const meanLighting = meanMasked(lighting.lowFrequency, hardMask);
  const composite = Buffer.from(scene.data);
  const homography = invert3x3(homographyForRectangle(grid.width, grid.height, config.floorPolygon));
  const bounds = polygonBounds(config.floorPolygon, scene.width, scene.height);

  for (let y = bounds.minY; y <= bounds.maxY; y += 1) for (let x = bounds.minX; x <= bounds.maxX; x += 1) {
    const maskIndex = y * scene.width + x;
    if (!mask[maskIndex]) continue;
    const source = project(homography, x, y);
    if (source.x < 0 || source.y < 0 || source.x >= grid.width || source.y >= grid.height) continue;
    const sourceIndex = (Math.floor(source.y) * grid.width + Math.floor(source.x)) * 4;
    const targetIndex = maskIndex * 4;
    const diffuse = Math.max(0.82, Math.min(1.1, lighting.lowFrequency[maskIndex] / meanLighting));
    const contact = Math.max(0.88, Math.min(1.04, lighting.original[maskIndex] / Math.max(1, lighting.lowFrequency[maskIndex])));
    const illumination = diffuse * contact;
    const alpha = config.materialOpacity * (mask[maskIndex] / 255);
    for (let channel = 0; channel < 3; channel += 1) {
      const material = Math.max(0, Math.min(255, grid.data[sourceIndex + channel] * illumination));
      composite[targetIndex + channel] = Math.round(scene.data[targetIndex + channel] * (1 - alpha) + material * alpha);
    }
    composite[targetIndex + 3] = 255;
  }

  return {
    scene: await sharp(scene.data, { raw: { width: scene.width, height: scene.height, channels: 4 } }).png().toBuffer(),
    grid: await sharp(grid.data, { raw: { width: grid.width, height: grid.height, channels: 4 } }).png().toBuffer(),
    mask: await sharp(mask, { raw: { width: scene.width, height: scene.height, channels: 1 } }).png().toBuffer(),
    lighting: await sharp(lighting.lowFrequency, { raw: { width: scene.width, height: scene.height, channels: 1 } }).png().toBuffer(),
    composite: await sharp(composite, { raw: { width: scene.width, height: scene.height, channels: 4 } }).png().toBuffer(),
  };
}

async function featherMask(mask: Buffer, width: number, height: number, radius: number) {
  return sharp(mask, { raw: { width, height, channels: 1 } }).blur(radius).raw().toBuffer();
}

async function lightingMap(scene: RgbaImage, blur: number) {
  const original = Buffer.alloc(scene.width * scene.height);
  for (let index = 0; index < original.length; index += 1) {
    const offset = index * 4;
    original[index] = Math.round(scene.data[offset] * 0.2126 + scene.data[offset + 1] * 0.7152 + scene.data[offset + 2] * 0.0722);
  }
  const lowFrequency = await sharp(original, { raw: { width: scene.width, height: scene.height, channels: 1 } }).blur(blur).raw().toBuffer();
  return { original, lowFrequency };
}

function meanMasked(values: Buffer, mask: Buffer) {
  let sum = 0; let count = 0;
  for (let index = 0; index < values.length; index += 1) if (mask[index]) { sum += values[index]; count += 1; }
  return count ? sum / count : 255;
}

async function loadRgba(path: string, width?: number, height?: number): Promise<RgbaImage> {
  const image = sharp(path).ensureAlpha();
  const raw = width && height ? await image.resize(width, height, { fit: "cover" }).raw().toBuffer({ resolveWithObject: true }) : await image.raw().toBuffer({ resolveWithObject: true });
  return { data: raw.data, width: raw.info.width, height: raw.info.height };
}

function buildTileGrid(tile: RgbaImage, columns: number, rows: number, grout: number, varyTiles: boolean): RgbaImage {
  const width = columns * tile.width + (columns - 1) * grout;
  const height = rows * tile.height + (rows - 1) * grout;
  const data = Buffer.alloc(width * height * 4);
  data.fill(255);
  const groutColor = [168, 162, 148, 255];
  for (let index = 0; index < width * height; index += 1) groutColor.forEach((value, channel) => { data[index * 4 + channel] = value; });
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) {
    const variation = varyTiles ? (row * columns + column) % 4 : 0;
    const brightness = varyTiles ? [0.97, 1, 1.02, 0.99][variation] : 1;
    const xOffset = column * (tile.width + grout);
    const yOffset = row * (tile.height + grout);
    for (let y = 0; y < tile.height; y += 1) for (let x = 0; x < tile.width; x += 1) {
      const materialPoint = tileVariationPoint(x, y, tile.width, tile.height, variation);
      const source = (materialPoint.y * tile.width + materialPoint.x) * 4;
      const target = ((yOffset + y) * width + xOffset + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) data[target + channel] = Math.max(0, Math.min(255, Math.round(tile.data[source + channel] * brightness)));
      data[target + 3] = 255;
    }
  }
  return { data, width, height };
}

/** Keeps each module square while introducing restrained, deterministic material variation. */
function tileVariationPoint(x: number, y: number, width: number, height: number, variation: number) {
  const insetX = Math.max(1, Math.round(width * 0.045));
  const insetY = Math.max(1, Math.round(height * 0.045));
  if (variation === 1) return { x: (x + insetX) % width, y: (y + insetY) % height };
  if (variation === 2) return { x: Math.min(width - 1, y), y: width - 1 - x };
  if (variation === 3) return { x: width - 1 - ((x + insetX) % width), y: height - 1 - ((y + insetY) % height) };
  return { x, y };
}

function polygonMask(width: number, height: number, polygon: Point[]) {
  const mask = Buffer.alloc(width * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) if (insidePolygon({ x: x + 0.5, y: y + 0.5 }, polygon)) mask[y * width + x] = 255;
  return mask;
}

function insidePolygon(point: Point, polygon: Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]; const b = polygon[j];
    if ((a.y > point.y) !== (b.y > point.y) && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function polygonBounds(points: Point[], width: number, height: number) {
  return { minX: Math.max(0, Math.floor(Math.min(...points.map((point) => point.x)))), maxX: Math.min(width - 1, Math.ceil(Math.max(...points.map((point) => point.x)))), minY: Math.max(0, Math.floor(Math.min(...points.map((point) => point.y)))), maxY: Math.min(height - 1, Math.ceil(Math.max(...points.map((point) => point.y)))) };
}

function homographyForRectangle(width: number, height: number, target: [Point, Point, Point, Point]) {
  const source = [{ x: 0, y: 0 }, { x: width - 1, y: 0 }, { x: width - 1, y: height - 1 }, { x: 0, y: height - 1 }];
  const matrix: number[][] = []; const values: number[] = [];
  source.forEach((point, index) => {
    const destination = target[index];
    matrix.push([point.x, point.y, 1, 0, 0, 0, -point.x * destination.x, -point.y * destination.x]); values.push(destination.x);
    matrix.push([0, 0, 0, point.x, point.y, 1, -point.x * destination.y, -point.y * destination.y]); values.push(destination.y);
  });
  const solution = solve(matrix, values);
  return [[solution[0], solution[1], solution[2]], [solution[3], solution[4], solution[5]], [solution[6], solution[7], 1]];
}

function solve(matrix: number[][], values: number[]) {
  const augmented = matrix.map((row, index) => [...row, values[index]]);
  for (let column = 0; column < 8; column += 1) {
    const pivot = augmented.slice(column).reduce((best, row, offset) => Math.abs(row[column]) > Math.abs(augmented[best][column]) ? column + offset : best, column);
    [augmented[column], augmented[pivot]] = [augmented[pivot], augmented[column]];
    const factor = augmented[column][column];
    for (let index = column; index <= 8; index += 1) augmented[column][index] /= factor;
    for (let row = 0; row < 8; row += 1) if (row !== column) { const scale = augmented[row][column]; for (let index = column; index <= 8; index += 1) augmented[row][index] -= scale * augmented[column][index]; }
  }
  return augmented.map((row) => row[8]);
}

function invert3x3(matrix: number[][]) {
  const [a, b, c] = matrix[0]; const [d, e, f] = matrix[1]; const [g, h, i] = matrix[2];
  const determinant = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(determinant) < 0.000001) throw new Error("Floor polygon cannot be projected.");
  return [[(e * i - f * h) / determinant, (c * h - b * i) / determinant, (b * f - c * e) / determinant], [(f * g - d * i) / determinant, (a * i - c * g) / determinant, (c * d - a * f) / determinant], [(d * h - e * g) / determinant, (b * g - a * h) / determinant, (a * e - b * d) / determinant]];
}

function project(matrix: number[][], x: number, y: number) {
  const denominator = matrix[2][0] * x + matrix[2][1] * y + matrix[2][2];
  return { x: (matrix[0][0] * x + matrix[0][1] * y + matrix[0][2]) / denominator, y: (matrix[1][0] * x + matrix[1][1] * y + matrix[1][2]) / denominator };
}
