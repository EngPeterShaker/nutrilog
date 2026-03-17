/**
 * Generate PWA icons from SVG.
 * Run: node scripts/generate-icons.js
 * Requires: npm install sharp --save-dev
 */
import sharp from "sharp";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const svgPath = resolve(__dirname, "../public/icons/icon-192.svg");
const svg = readFileSync(svgPath);

const sizes = [192, 512];

for (const size of sizes) {
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(resolve(__dirname, `../public/icons/icon-${size}.png`));
  console.log(`✓ Generated icon-${size}.png`);
}

// OG Image
const ogSvg = readFileSync(resolve(__dirname, "../public/og-image.svg"));
await sharp(ogSvg)
  .resize(1200, 630)
  .png()
  .toFile(resolve(__dirname, "../public/og-image.png"));
console.log("✓ Generated og-image.png");

console.log("Done! PWA icons and OG image ready.");
