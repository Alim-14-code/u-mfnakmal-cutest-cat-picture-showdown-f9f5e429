// Cutest Cat Picture Showdown — entry program.
//
// Writes the AI-generated cat picture (cat.png, shipped in this repo)
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.png (default /output).
// Node stdlib only; deterministic; no network access.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const asset = join(here, "cat.png");

// Gate check: fail loudly instead of writing a bad entry.
// The gate allows a whole PNG/JPEG of at most 1 MiB and 1024x1024 px.
const MAX_BYTES = 1_048_576;
if (!existsSync(asset)) {
  throw new Error(`asset missing: ${asset}`);
}
const buf = readFileSync(asset);
if (buf.length > MAX_BYTES) {
  throw new Error(`asset too large: ${buf.length} bytes > ${MAX_BYTES}`);
}
const isPng = buf.subarray(0, 8).equals(
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
);
const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error("asset is not a whole PNG or JPEG");
}
if (isPng) {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`asset too large: ${width}x${height} > 1024x1024`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.png");
copyFileSync(asset, outPath);
console.log(`wrote ${outPath} (${statSync(outPath).size} bytes)`);
