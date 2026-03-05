#!/usr/bin/env node
/**
 * Generates the default Open Graph share image (1200×630)
 * using the Anglesite brand: warm off-white bg, teal + amber logo, site name.
 */
import sharp from "sharp";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, "../public/og-image.png");

// Brand colors from global.css
const bg = "#faf8f5";
const primary = "#0d9488"; // teal
const accent = "#d97706"; // amber
const text = "#1c1917";

const width = 1200;
const height = 630;

// SVG with logo mark, site name, and tagline
// Text is kept simple — system font rendering varies, so we keep it clean
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>

  <!-- Logo mark — scaled up from 32×32 -->
  <g transform="translate(475, 160) scale(5)">
    <path d="M12 6L4 16l8 10" fill="none" stroke="${primary}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="18" y1="6" x2="14" y2="26" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 6l8 10-8 10" fill="none" stroke="${primary}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Site name -->
  <text x="600" y="410" text-anchor="middle"
        font-family="system-ui, -apple-system, 'Segoe UI', sans-serif"
        font-size="72" font-weight="700" fill="${text}">
    Anglesite
  </text>

  <!-- Tagline -->
  <text x="600" y="470" text-anchor="middle"
        font-family="system-ui, -apple-system, 'Segoe UI', sans-serif"
        font-size="30" fill="#78716c">
    Your AI webmaster
  </text>

  <!-- Subtle bottom accent line -->
  <rect x="480" y="520" width="240" height="4" rx="2" fill="${primary}" opacity="0.6"/>
</svg>`;

const image = await sharp(Buffer.from(svg)).png().toFile(outPath);
console.log(`✓ OG image generated: ${outPath} (${image.width}×${image.height})`);
