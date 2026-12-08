import { useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { CODE, editorAt, lineAt, lineChars, type EditorState, type Kind } from './editor';

/** Canvas size of the screen face (aspect matches the monitor's visible area). */
export const SCREEN_PX = { w: 640, h: 372 };

// Warm dark editor with a muted palette: olive, light forest, cream, clay, sand. No neon, no text.
const BG = '#1f2a25';
const SIDEBAR = '#1b2521';
const TOPBAR = '#19221e';
const LINE_HI = 'rgba(232, 222, 198, 0.045)';
const GUTTER_MARK = '#46544b';
const GUTTER_MARK_HI = '#7f8b80';
const TOKEN: Record<Kind, string> = {
  kw: '#b98a6c',  // clay
  fn: '#cdb68f',  // sand
  str: '#a2a36f', // olive
  var: '#d9cfb8', // cream
  com: '#5f7566', // dim forest
  num: '#8eae96', // light forest
  pun: '#8d907f', // muted grey-green
};
const ROW = 27, CHAR = 13, TOP = 28, SIDE = 92, GUTTER = 40, CODE_X = SIDE + GUTTER + 10, CURSOR_ROW = 8; // v5: one row higher, so the cursor line stays fully visible while the view trails it (≤ 2.23 rows). v6: CHAR 10.5 → 13, so the shorter v6 block still fills the editor's width

function rounded(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (w <= 0.25 || h <= 0.25) return;
  c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); c.fill();
}

/** Draws one frame of the abstract editor. Everything visible is a function of `s`, so equal states draw equal pictures. */
export function drawEditor(c: CanvasRenderingContext2D, s: EditorState) {
  const { w, h } = SCREEN_PX;
  c.clearRect(0, 0, w, h);
  // rounded face; outside the corners stays transparent so the bezel shows through
  c.save();
  c.beginPath(); c.roundRect(0, 0, w, h, 7); c.clip();
  c.fillStyle = BG; c.fillRect(0, 0, w, h);
  // chrome: tab strip, file tree, status strip (static)
  c.fillStyle = TOPBAR; c.fillRect(0, 0, w, TOP);
  c.fillStyle = '#25312b'; rounded(c, SIDE + 6, 6, 92, TOP - 6, 4);
  c.fillStyle = '#56645a'; rounded(c, SIDE + 18, 13, 50, 4, 2);
  c.fillStyle = '#3c4842'; rounded(c, SIDE + 112, 13, 44, 4, 2);
  c.fillStyle = SIDEBAR; c.fillRect(0, TOP, SIDE, h - TOP);
  const tree = [[0, 46], [10, 38], [10, 52], [20, 34], [20, 44], [10, 30], [0, 40], [10, 48], [10, 36], [0, 42]];
  tree.forEach(([ind, len], i) => {
    if (i === 3) { c.fillStyle = '#26322c'; c.fillRect(0, TOP + 12 + i * 20 - 7, SIDE, 18); }
    c.fillStyle = i === 3 ? '#8a9488' : '#4a5750'; rounded(c, 12 + ind, TOP + 12 + i * 20, len - ind * 0.4, 4, 2);
  });
  c.fillStyle = '#28362f'; c.fillRect(0, h - 12, w, 12);
  c.fillStyle = '#4f5f55'; rounded(c, 10, h - 8, 36, 4, 2); rounded(c, w - 70, h - 8, 54, 4, 2);

  // code area
  c.save();
  c.beginPath(); c.rect(SIDE, TOP, w - SIDE, h - TOP - 12); c.clip();
  const top = s.scroll - CURSOR_ROW; // first visible line (fractional)
  const first = Math.floor(top) - 1;
  for (let abs = first; abs <= s.line; abs++) {
    const y = TOP + 8 + (abs - top) * ROW;
    if (y < TOP - ROW || y > h) continue;
    const cy = y + ROW / 2;
    if (abs === s.line) { c.fillStyle = LINE_HI; c.fillRect(SIDE, y, w - SIDE, ROW); }
    // line-number mark: a thin bar whose width follows the line's place in the block (never the absolute number)
    const n = ((abs % CODE.length) + CODE.length) % CODE.length; // v6: period of the block (was a fixed 14)
    c.fillStyle = abs === s.line ? GUTTER_MARK_HI : GUTTER_MARK;
    const mw = 6 + (n % 3) * 4;
    rounded(c, SIDE + GUTTER - mw, cy - 1.5, mw, 3, 1.5);
    const line = lineAt(abs);
    const limit = abs === s.line ? s.col : lineChars(line);
    let x = line.indent, used = 0;
    for (const [len, kind] of line.tokens) {
      const shown = Math.min(len, limit - used);
      if (shown <= 0) break;
      c.fillStyle = TOKEN[kind];
      c.globalAlpha = kind === 'com' ? 0.9 : 0.88;
      rounded(c, CODE_X + x * CHAR, cy - 5.5, shown * CHAR - 2.5, 11, 3.5);
      c.globalAlpha = 1;
      x += len + 1; used += len + 1;
    }
    // indent guides
    if (line.indent >= 2) { c.fillStyle = 'rgba(232, 222, 198, 0.06)'; c.fillRect(CODE_X + 2, y, 1, ROW); }
    if (line.indent >= 4) { c.fillStyle = 'rgba(232, 222, 198, 0.06)'; c.fillRect(CODE_X + 2 + 2 * CHAR, y, 1, ROW); }
    if (abs === s.line) {
      c.globalAlpha = s.cursor;
      c.fillStyle = '#e6dcc4';
      rounded(c, CODE_X + (line.indent + s.col) * CHAR + 1, cy - 8.5, 3, 17, 1.2);
      c.globalAlpha = 1;
    }
  }
  c.restore();

  // soft reflection from the window side (upper left) and a gentle falloff to the edges — no glow
  const g = c.createLinearGradient(0, 0, w * 0.75, h);
  g.addColorStop(0, 'rgba(255, 246, 228, 0.075)'); g.addColorStop(0.35, 'rgba(255, 246, 228, 0.02)'); g.addColorStop(0.6, 'rgba(255, 246, 228, 0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const v = c.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10, 14, 12, 0.22)');
  c.fillStyle = v; c.fillRect(0, 0, w, h);
  c.restore();
}

/** Screen face for animation time t: a canvas texture redrawn for every frame. */
export function Screen({ t, width, height, position }: { t: number; width: number; height: number; position: [number, number, number] }) {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_PX.w; canvas.height = SCREEN_PX.h;
    const tx = new CanvasTexture(canvas);
    tx.colorSpace = SRGBColorSpace; tx.anisotropy = 8;
    return tx;
  }, []);
  const ctx = (tex.image as HTMLCanvasElement).getContext('2d')!;
  drawEditor(ctx, editorAt(t));
  tex.needsUpdate = true;
  return <mesh position={position} rotation={[0, Math.PI / 2, 0]}>
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial map={tex} transparent toneMapped={false} />
  </mesh>;
}
