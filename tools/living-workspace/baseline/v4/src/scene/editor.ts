// Abstract code editor shown on the monitor: pure state (no DOM), so checks can run it in Node.
// No glyphs or text: each "token" is a rounded block whose colour stands for its syntax class.
import { LOOP_FRAMES, typingWeight } from './timeline';

export type Kind = 'kw' | 'fn' | 'str' | 'var' | 'com' | 'num' | 'pun';
/** One line: indent (chars) and tokens [length in chars, kind]. Tokens are separated by one char. */
export type Line = { indent: number; tokens: [number, Kind][] };

/** A small, periodic "file": the document is this block repeated forever. */
export const CODE: Line[] = [
  { indent: 0, tokens: [[3, 'kw'], [7, 'fn'], [1, 'pun'], [4, 'var'], [2, 'pun']] },
  { indent: 2, tokens: [[5, 'kw'], [5, 'var'], [1, 'pun'], [6, 'fn'], [1, 'pun'], [8, 'str'], [2, 'pun']] },
  { indent: 2, tokens: [[2, 'kw'], [1, 'pun'], [5, 'var'], [1, 'pun'], [2, 'num'], [2, 'pun']] },
  { indent: 4, tokens: [[4, 'var'], [1, 'pun'], [5, 'fn'], [1, 'pun'], [4, 'var'], [2, 'pun']] },
  { indent: 2, tokens: [[1, 'pun']] },
  { indent: 0, tokens: [] },
  { indent: 2, tokens: [[16, 'com']] },
  { indent: 2, tokens: [[6, 'kw'], [4, 'var'], [1, 'pun'], [9, 'str'], [1, 'pun']] },
  { indent: 0, tokens: [[1, 'pun']] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [[6, 'kw'], [8, 'fn'], [2, 'pun'], [1, 'pun']] },
  { indent: 2, tokens: [[5, 'var'], [1, 'pun'], [3, 'num'], [1, 'pun'], [6, 'var'], [1, 'pun']] },
  { indent: 2, tokens: [[6, 'kw'], [5, 'fn'], [1, 'pun'], [5, 'var'], [2, 'pun']] },
  { indent: 0, tokens: [[1, 'pun']] },
];
/** Typing cost of a line in chars (indent is automatic); a newline costs NEWLINE chars of time. */
const NEWLINE = 2.5;
export const lineChars = (l: Line) => l.tokens.reduce((s, [n]) => s + n, 0) + Math.max(0, l.tokens.length - 1);
const COST = CODE.map(l => lineChars(l) + NEWLINE);
export const PERIOD_CHARS = COST.reduce((a, b) => a + b, 0);

/** ∫₀ᵗ typingWeight, exact for the piecewise-linear weight (integrated on a fine grid). */
const STEP = 0.25;
const INTEGRAL: number[] = (() => {
  const out = [0];
  for (let i = 1; i <= LOOP_FRAMES / STEP; i++) out.push(out[i - 1] + (STEP * (typingWeight((i - 1) * STEP) + typingWeight(i * STEP))) / 2);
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
const smooth = (x: number) => { const k = Math.min(Math.max(x, 0), 1); return k * k * (3 - 2 * k); };

/**
 * Editor state at animation time t (0…720). Exactly one block of CODE is typed per loop, so the state at t = 720
 * equals the state at t = 0 shifted by CODE.length lines — the screen shows the same picture.
 */
export function editorAt(t: number): EditorState {
  const chars = START + (PERIOD_CHARS * typed(t)) / TOTAL;
  const cycle = Math.floor(chars / PERIOD_CHARS);
  let rest = chars - cycle * PERIOD_CHARS, i = 0;
  while (i < CODE.length - 1 && rest >= COST[i]) { rest -= COST[i]; i++; }
  const col = Math.min(rest, lineChars(CODE[i]));
  const line = cycle * CODE.length + i;
  // the view glides up one row while the first two chars of a new line are typed
  const scroll = line - 1 + smooth(rest / 2);
  const idle = 1 - typingWeight(t);
  const blink = 0.55 + 0.45 * Math.cos((2 * Math.PI * t) / 48); // 48 divides 720
  return { line, col, scroll, cursor: 1 - idle * (1 - blink) };
}
export const lineAt = (abs: number): Line => CODE[((abs % CODE.length) + CODE.length) % CODE.length];
