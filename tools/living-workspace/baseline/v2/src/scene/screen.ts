import { DataTexture, RGBAFormat, SRGBColorSpace, LinearFilter } from 'three';

const hex = (h: string): [number, number, number] => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
const mix = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * k);
const smooth = (a: number, b: number, x: number) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Procedural CRT face (no image assets): dark grey-green with a soft vignette, faint scanlines,
 * a soft diagonal reflection in the upper left and fine grain. Rounded corners are transparent.
 * `aspect` = width / height of the face.
 */
export function crtTexture(aspect: number, w = 240): DataTexture {
  const h = Math.round(w / aspect);
  const data = new Uint8Array(w * h * 4);
  const centre = hex('#58645c'), edge = hex('#2e3631'), glint = hex('#c9d2c8');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5) / w, v = (y + 0.5) / h; // v = 0 at the bottom
    // rounded-rect mask (corner radius ~13% of the height)
    const px = Math.abs(u - 0.5) * aspect, py = Math.abs(v - 0.5), rx = 0.5 * aspect - 0.13, ry = 0.5 - 0.13;
    const dist = Math.hypot(Math.max(px - rx, 0), Math.max(py - ry, 0)) - 0.13;
    const alpha = 1 - smooth(-0.006, 0.004, dist);
    const d = Math.hypot((u - 0.5) * aspect * 0.9, v - 0.5);
    let c = mix(centre, edge, smooth(0.08, 0.72, d));
    c = mix(c, edge, 0.55 * smooth(-0.05, 0.0, dist)); // inner shade along the bezel
    if (y % 3 === 0) c = c.map(k => k * 0.93);
    // soft reflection: tilted ellipse, upper left
    const ex = (u - 0.33) * aspect, ey = v - 0.7, ca = Math.cos(-0.45), sa = Math.sin(-0.45);
    const e = Math.hypot((ex * ca - ey * sa) / 0.32, (ex * sa + ey * ca) / 0.11);
    c = mix(c, glint, 0.16 * (1 - smooth(0.2, 1.0, e)));
    const g = (hash(x, y) - 0.5) * 0.03;
    const i = (y * w + x) * 4;
    data[i] = Math.round(Math.min(1, Math.max(0, c[0] + g)) * 255);
    data[i + 1] = Math.round(Math.min(1, Math.max(0, c[1] + g)) * 255);
    data[i + 2] = Math.round(Math.min(1, Math.max(0, c[2] + g)) * 255);
    data[i + 3] = Math.round(alpha * 255);
  }
  const t = new DataTexture(data, w, h, RGBAFormat);
  t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearFilter; t.needsUpdate = true;
  return t;
}
