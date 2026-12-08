// Abstract code editor shown on the monitor: pure state (no DOM), so checks can run it in Node.
// No glyphs or text: each "token" is a rounded block whose colour stands for its syntax class.
import { frameOf, LOOP_FRAMES, timeOf, typingWeight } from './timeline';

export type Kind = 'kw' | 'fn' | 'str' | 'var' | 'com' | 'num' | 'pun';
/** One line: indent (chars) and tokens [length in chars, kind]. Tokens are separated by one char. */
export type Line = { indent: number; tokens: [number, Kind][] };

/**
 * A small, periodic "file": the document is this block repeated forever. One block is typed per loop.
 * v6: 10 shorter lines (107 chars of typing, was 14 lines / 232): the time warp left ~4.3 s of typing per loop, and
 * the old block made the code race at ~54 chars/s and scroll a third of a row per frame (thin tokens flashed past
 * pixels in one frame). Only the lines above the cursor are drawn (≤ 10 rows), so the shorter period does not show.
 */
export const CODE: Line[] = [
  { indent: 0, tokens: [[3, 'kw'], [6, 'fn'], [2, 'pun']] },
  { indent: 2, tokens: [[5, 'kw'], [4, 'var'], [1, 'pun'], [2, 'num'], [1, 'pun']] },
  { indent: 2, tokens: [[2, 'kw'], [5, 'var'], [2, 'pun']] },
  { indent: 4, tokens: [[5, 'fn'], [1, 'pun'], [3, 'var'], [2, 'pun']] },
  { indent: 2, tokens: [[1, 'pun']] },
  { indent: 0, tokens: [] },
  { indent: 2, tokens: [[12, 'com']] },
  { indent: 2, tokens: [[6, 'kw'], [4, 'var'], [1, 'pun']] },
  { indent: 0, tokens: [[1, 'pun']] },
  { indent: 0, tokens: [] },
];
/** Typing cost of a line in chars (indent is automatic); a newline costs NEWLINE chars of time. */
const NEWLINE = 2.5;
export const lineChars = (l: Line) => l.tokens.reduce((s, [n]) => s + n, 0) + Math.max(0, l.tokens.length - 1);
const COST = CODE.map(l => lineChars(l) + NEWLINE);
export const PERIOD_CHARS = COST.reduce((a, b) => a + b, 0);

/**
 * v6: the editor runs on the video clock, not story time. The time warp plays the typing beats at half speed in
 * story terms, so typing and scrolling measured in story frames would run twice as fast on screen. `video(t)` maps
 * story time to video time for any t (whole loops added), and everything below is integrated in video frames.
 */
const video = (t: number) => { const k = Math.floor(t / LOOP_FRAMES); return k * LOOP_FRAMES + frameOf(t - k * LOOP_FRAMES); };
/** ∫₀ᵘ typingWeight over video frames u (trapezoids on a fine grid). */
const STEP = 0.25;
const weightAtVideo = (u: number) => typingWeight(timeOf(u));
const INTEGRAL: number[] = (() => {
  const out = [0];
  for (let i = 1; i <= LOOP_FRAMES / STEP; i++) out.push(out[i - 1] + (STEP * (weightAtVideo((i - 1) * STEP) + weightAtVideo(i * STEP))) / 2);
  return out;
})();
const typed = (t: number) => {
  const x = Math.min(Math.max(t, 0), LOOP_FRAMES) / STEP, i = Math.floor(x), k = x - i;
  return i >= INTEGRAL.length - 1 ? INTEGRAL[INTEGRAL.length - 1] : INTEGRAL[i] + (INTEGRAL[i + 1] - INTEGRAL[i]) * k;
};
const TOTAL = typed(LOOP_FRAMES);
/** Frame 0 starts part-way through line 2 of the block. */
const START = COST[0] + COST[1] + 7;

export type EditorState = {
  /** Absolute index of the line being typed (the document repeats CODE). */
  line: number;
  /** Chars typed on that line (0 … lineChars). */
  col: number;
  /** Scroll position in lines: the cursor line sits at a fixed row once the view has glided up. */
  scroll: number;
  /** Cursor opacity: solid while typing, a slow soft blink when idle. */
  cursor: number;
};

/**
 * Editor state at animation time t (0…720). Exactly one block of CODE is typed per loop, so the state at t = 720
 * equals the state at t = 0 shifted by CODE.length lines — the screen shows the same picture. Defined for any t.
 */
/** Chars typed since the document start at video time u, for any u (each loop adds exactly one block). */
const charsAt = (u: number) => {
  const k = Math.floor(u / LOOP_FRAMES);
  return START + PERIOD_CHARS * (k + typed(u - k * LOOP_FRAMES) / TOTAL);
};
/** Line being typed and chars into it. */
const caret = (chars: number) => {
  const cycle = Math.floor(chars / PERIOD_CHARS);
  let rest = chars - cycle * PERIOD_CHARS, i = 0;
  while (i < CODE.length - 1 && rest >= COST[i]) { rest -= COST[i]; i++; }
  return { line: cycle * CODE.length + i, i, rest };
};
/**
 * v5: the view follows the cursor line at a limited speed — at most one row per 7 frames, with a short ease in
 * (full speed after ~3 frames) and an ease out as it arrives — instead of jumping a row in 2–3 frames.
 * Periodic by construction: the follower is simulated for one loop starting at story t = 300 (Think beat: nothing is
 * typed, so the view has caught up exactly), and earlier times read the same table one loop later, shifted back one
 * block. v6: simulated in video frames (`from` is the video frame of story 300), so the speed limit holds on screen.
 */
const SCROLL = { maxSpeed: 1 / 7, accel: 1 / 21, gain: 0.35, dt: 0.25, from: Math.round(frameOf(300)) };
const SCROLL_TABLE: number[] = (() => {
  const n = Math.round(LOOP_FRAMES / SCROLL.dt), out: number[] = [];
  let s = caret(charsAt(SCROLL.from)).line, v = 0;
  for (let k = 0; k <= n; k++) {
    const target = caret(charsAt(SCROLL.from + k * SCROLL.dt)).line;
    if (k > 0) {
      const want = Math.min(SCROLL.maxSpeed, Math.max(0, SCROLL.gain * (target - s)));
      v += Math.max(-SCROLL.accel * SCROLL.dt, Math.min(SCROLL.accel * SCROLL.dt, want - v));
      s += v * SCROLL.dt;
      if (target - s < 1e-3 && v < 0.01) { s = target; v = 0; } // arrived: snap (0.03 canvas px)
    }
    out.push(s);
  }
  return out;
})();
/** Largest distance (rows) the view trails the cursor line, for checks. */
export const SCROLL_MAX_LAG = Math.max(...SCROLL_TABLE.map((s, k) => caret(charsAt(SCROLL.from + k * SCROLL.dt)).line - s));
const scrollAt = (v: number) => {
  const k = Math.floor((v - SCROLL.from) / LOOP_FRAMES), u = v - k * LOOP_FRAMES; // u in [from, from + 720)
  const x = (u - SCROLL.from) / SCROLL.dt, i = Math.min(Math.floor(x), SCROLL_TABLE.length - 2), f = x - i;
  return SCROLL_TABLE[i] + (SCROLL_TABLE[i + 1] - SCROLL_TABLE[i]) * f + k * CODE.length;
};

/** Editor state at story time t (any t). */
export function editorAt(t: number): EditorState {
  const v = video(t);
  const { line, i, rest } = caret(charsAt(v));
  const col = Math.min(rest, lineChars(CODE[i]));
  const scroll = scrollAt(v);
  const idle = 1 - typingWeight(t);
  const blink = 0.55 + 0.45 * Math.cos((2 * Math.PI * v) / 48); // 48 divides 720
  return { line, col, scroll, cursor: 1 - idle * (1 - blink) };
}
export const lineAt = (abs: number): Line => CODE[((abs % CODE.length) + CODE.length) % CODE.length];
