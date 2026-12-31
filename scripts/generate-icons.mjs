import { deflateSync } from 'zlib';
import { mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = resolve(__dirname, '..', 'public', 'icons');
mkdirSync(iconsDir, { recursive: true });

// CRC32 table for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / len2);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function roundedRectSdf(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function blendOver(dst, idx, r, g, b, a) {
  const srcA = clamp(a);
  const dstA = dst[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  dst[idx] = Math.round((r * srcA + dst[idx] * dstA * (1 - srcA)) / outA);
  dst[idx + 1] = Math.round((g * srcA + dst[idx + 1] * dstA * (1 - srcA)) / outA);
  dst[idx + 2] = Math.round((b * srcA + dst[idx + 2] * dstA * (1 - srcA)) / outA);
  dst[idx + 3] = Math.round(outA * 255);
}

function generateIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.5 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;
      const idx = (y * size + x) * 4;

      // Outer rounded square mask
      const sdf = roundedRectSdf(nx, ny, 0.5, 0.5, 0.45, 0.45, 0.22);
      const bgAlpha = 1 - smoothstep(-aa, aa, sdf);
      if (bgAlpha <= 0) continue;

      // Indigo -> Violet -> Fuchsia diagonal gradient
      const g = clamp(nx * 0.65 + ny * 0.55 - 0.08);
      const r = lerp(79, 139, g) + Math.max(0, g - 0.55) * 70;
      const gr = lerp(70, 92, g);
      const b = lerp(229, 246, g);
      blendOver(rgba, idx, clamp(r, 0, 255), clamp(gr, 0, 255), clamp(b, 0, 255), bgAlpha);

      // Subtle inner sheen highlight at top-left
      const sheen = Math.max(0, 1 - Math.hypot(nx - 0.28, ny - 0.22) / 0.52);
      blendOver(rgba, idx, 255, 255, 255, bgAlpha * sheen * 0.22);

      // Three crisp stacked "step cards" + radiant click ring motif
      const dRing = Math.abs(Math.hypot(nx - 0.38, ny - 0.38) - 0.14) - 0.025;
      const ringAlpha = (1 - smoothstep(-aa, aa, dRing)) * 0.92;
      blendOver(rgba, idx, 255, 255, 255, bgAlpha * ringAlpha);

      // Outer subtle pulse arc
      const dOuter = Math.abs(Math.hypot(nx - 0.38, ny - 0.38) - 0.225) - 0.015;
      const outerAlpha = (1 - smoothstep(-aa, aa, dOuter)) * 0.42;
      blendOver(rgba, idx, 255, 255, 255, bgAlpha * outerAlpha);

      // Crisp cursor arrow pointing into (0.40, 0.40)
      const d1 = distToSegment(nx, ny, 0.40, 0.40, 0.51, 0.75);
      const d2 = distToSegment(nx, ny, 0.40, 0.40, 0.75, 0.52);
      const d3 = distToSegment(nx, ny, 0.51, 0.75, 0.60, 0.61);
      const d4 = distToSegment(nx, ny, 0.75, 0.52, 0.60, 0.61);
      const dStem = distToSegment(nx, ny, 0.60, 0.61, 0.74, 0.75);

      // Point-in-triangle check for filled cursor
      const triFill = (px, py, ax, ay, bx, by, cx2, cy2) => {
        const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
        const s2 = (px - cx2) * (by - cy2) - (bx - cx2) * (py - cy2);
        const s3 = (px - ax) * (cy2 - ay) - (cx2 - ax) * (py - ay);
        const neg = s1 < 0 || s2 < 0 || s3 < 0;
        const pos = s1 > 0 || s2 > 0 || s3 > 0;
        return !(neg && pos);
      };
      const insideCursor =
        triFill(nx, ny, 0.40, 0.40, 0.51, 0.75, 0.60, 0.61) ||
        triFill(nx, ny, 0.40, 0.40, 0.60, 0.61, 0.75, 0.52);
      const minEdge = Math.min(d1, d2, d3, d4, dStem - 0.036);
      const cursorAlpha = insideCursor ? 1 : 1 - smoothstep(-aa, aa, minEdge - 0.008);
      blendOver(rgba, idx, 255, 255, 255, bgAlpha * cursorAlpha);
    }
  }

  return encodePng(size, size, rgba);
}

for (const size of [16, 32, 48, 128]) {
  writeFileSync(resolve(iconsDir, `icon-${size}.png`), generateIcon(size));
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
  <defs>
    <linearGradient id="scGrad" x1="8" y1="8" x2="120" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="55%" stop-color="#7C3AED"/>
      <stop offset="100%" stop-color="#C026D3"/>
    </linearGradient>
    <radialGradient id="scSheen" cx="28%" cy="22%" r="55%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#scGrad)"/>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#scSheen)"/>
  <circle cx="49" cy="49" r="28" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="4"/>
  <circle cx="49" cy="49" r="18" stroke="#FFFFFF" stroke-opacity="0.92" stroke-width="5"/>
  <path d="M51 51L65 95L76 77L95 66L51 51Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
  <path d="M75 76L94 95" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>
</svg>
`;
writeFileSync(resolve(iconsDir, 'logo.svg'), svg);
console.log('✓ Generated StepCraft PNG icons (16/32/48/128) and logo.svg');
