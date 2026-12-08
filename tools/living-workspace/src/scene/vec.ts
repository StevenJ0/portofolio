export type V3 = readonly [number, number, number];

export const v = (x: number, y: number, z: number): V3 => [x, y, z];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => { const l = len(a) || 1; return scale(a, 1 / l); };
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const UP: V3 = [0, 1, 0];

/** Character heading: yaw θ means facing (cos θ, 0, sin θ). */
export const forward = (yaw: number): V3 => [Math.cos(yaw), 0, Math.sin(yaw)];
/** Character's right-hand side for a given yaw. */
export const right = (yaw: number): V3 => [-Math.sin(yaw), 0, Math.cos(yaw)];
/** Three.js Y rotation that maps local +Z onto forward(yaw). */
export const groupYaw = (yaw: number): number => Math.PI / 2 - yaw;

/** Point in character space: f forward, u up (from P), r to the right. */
export const local = (p: V3, yaw: number, f: number, u: number, r: number): V3 =>
  add(add(add(p, scale(forward(yaw), f)), scale(UP, u)), scale(right(yaw), r));

/**
 * Two-bone IK: returns the middle joint and the reached end point.
 * `fallback` (optional) is a second pole, used as the main one turns parallel to the root→target line: there the
 * perpendicular part of a single pole shrinks to nothing and changes sign, and the middle joint flips to the other
 * side in one frame (v5: the right elbow jumped 37 cm when the hand left the chin). The two are blended by how
 * well-defined the main pole still is, so the joint moves continuously.
 */
export function twoBone(root: V3, target: V3, l1: number, l2: number, pole: V3, fallback?: V3): { mid: V3; end: V3 } {
  const toT = sub(target, root);
  const d = Math.min(Math.max(len(toT), Math.abs(l1 - l2) + 1e-4), (l1 + l2) * 0.999);
  const dir = norm(toT);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const perp = (p: V3) => sub(p, scale(dir, dot(p, dir)));
  let pp = perp(pole);
  if (fallback) {
    const s = len(pp) / Math.max(len(pole), 1e-9); // 1 = pole perpendicular to the limb, 0 = parallel
    const w = clamp01((s - 0.2) / 0.35);
    const k = w * w * (3 - 2 * w);
    pp = add(scale(norm(pp), k), scale(norm(perp(fallback)), 1 - k));
  }
  const pPerp = norm(pp);
  return { mid: add(add(root, scale(dir, a)), scale(pPerp, h)), end: add(root, scale(dir, d)) };
}
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const clamp01 = (x: number): number => Math.min(Math.max(x, 0), 1);
/** Shortest signed angle from a to b. */
export const angleDelta = (a: number, b: number): number => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
