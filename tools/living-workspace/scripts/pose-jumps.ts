// Pose continuity over the loop: for every frame, the largest displacement of any body point (capsule ends, hand
// digits, feet, cup pivot) from the previous frame. A one-frame jump is a frame whose displacement is far larger than
// both neighbours' (a step in position, which reads as a pop even when every later frame is smooth).
// usage: tsx scripts/pose-jumps.ts            (exit code 1 when a jump is found)
import { bodyCapsules, handCapsules, rig } from '../src/scene/rig';
import { cupFrame, LOOP_FRAMES, poseAt, timeOf } from '../src/scene/timeline';

type V3 = readonly [number, number, number];
const N = LOOP_FRAMES;
function points(frame: number): V3[] {
  const t = timeOf(frame), p = poseAt(t), j = rig(p);
  const caps = [...bodyCapsules(p, j), ...handCapsules(j)];
  return [...caps.flatMap(([, a, b]) => [a, b]), j.legL.end, j.legR.end, cupFrame(t, p, j.handL.palm).pivot];
}
const P = Array.from({ length: N + 1 }, (_, f) => points(f));
const d = Array.from({ length: N }, (_, f) => Math.max(...P[f + 1].map((q, i) => Math.hypot(q[0] - P[f][i][0], q[1] - P[f][i][1], q[2] - P[f][i][2]))));
// d[f] = motion from frame f to f+1 (d[N-1] crosses the seam 719 → 720 ≡ 0)
const RATIO = 2.5, MIN = 0.006; // a step must be ≥ 6 mm and 2.5× both neighbours
const jumps: string[] = [];
for (let f = 0; f < N; f++) {
  const a = d[(f - 1 + N) % N], b = d[(f + 1) % N];
  if (d[f] >= MIN && d[f] > RATIO * Math.max(a, b)) jumps.push(`${f}→${f + 1}: ${(d[f] * 1000).toFixed(1)} mm (neighbours ${(a * 1000).toFixed(1)} / ${(b * 1000).toFixed(1)})`);
}
// Speed and spin limits. A palm or the cup (which carries coffee) moving faster than 60 mm/frame (1.8 m/s), an elbow or
// the head faster than 70 mm/frame (2.1 m/s: they swing faster in natural moves such as standing up), or a hand turning
// faster than SPIN reads as a snap at 30 fps even when the motion is continuous.
const LIMIT: Record<string, number> = { palm: 0.06, cup: 0.06, elbow: 0.07, head: 0.07 }, SPIN = 25; // m/frame, degrees/frame
const limitOf = (name: string) => LIMIT[name.split(' ')[0]];
type Probe = { name: string; at: V3 };
function probes(frame: number): { pts: Probe[]; hands: { name: string; z: V3; y: V3 }[] } {
  const t = timeOf(frame), p = poseAt(t), j = rig(p);
  return {
    pts: [{ name: 'palm L', at: j.handL.palm }, { name: 'palm R', at: j.handR.palm }, { name: 'elbow L', at: j.armL.mid }, { name: 'elbow R', at: j.armR.mid },
      { name: 'head', at: j.head }, { name: 'cup', at: cupFrame(t, p, j.handL.palm).pivot }],
    hands: [{ name: 'hand L', z: j.handL.dir, y: j.handL.y }, { name: 'hand R', z: j.handR.dir, y: j.handR.y }],
  };
}
const Q = Array.from({ length: N + 1 }, (_, f) => probes(f));
const ang = (a: V3, b: V3) => (Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
const fast: string[] = []; let topSpeed = { v: 0, at: '' }, topSpin = { v: 0, at: '' };
for (let f = 0; f < N; f++) {
  for (let i = 0; i < Q[f].pts.length; i++) {
    const a = Q[f].pts[i].at, b = Q[f + 1].pts[i].at, v = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (v > topSpeed.v) topSpeed = { v, at: `${Q[f].pts[i].name} ${f}→${f + 1}` };
    if (v > limitOf(Q[f].pts[i].name)) fast.push(`${Q[f].pts[i].name} ${f}→${f + 1} (story ${timeOf(f).toFixed(0)}): ${(v * 1000).toFixed(0)} mm`);
  }
  for (let i = 0; i < Q[f].hands.length; i++) {
    const s = Math.max(ang(Q[f].hands[i].z, Q[f + 1].hands[i].z), ang(Q[f].hands[i].y, Q[f + 1].hands[i].y));
    if (s > topSpin.v) topSpin = { v: s, at: `${Q[f].hands[i].name} ${f}→${f + 1}` };
    if (s > SPIN) fast.push(`${Q[f].hands[i].name} ${f}→${f + 1} (story ${timeOf(f).toFixed(0)}): ${s.toFixed(0)}°`);
  }
}
console.log(`[speed] fastest point ${(topSpeed.v * 1000).toFixed(0)} mm/frame (${topSpeed.at}); fastest hand turn ${topSpin.v.toFixed(0)}°/frame (${topSpin.at})`);
console.log(`[speed] over the limit (palm/cup 60, elbow/head 70 mm/frame) or ${SPIN}°/frame: ${fast.length ? '' : 'none'}`);
for (const x of (process.env.ALL ? fast : fast.slice(0, 20))) console.log('  ' + x);
if (!process.env.ALL && fast.length > 20) console.log(`  … ${fast.length - 20} more`);
if (fast.length) process.exitCode = 1;

const sorted = [...d].sort((x, y) => x - y);
console.log(`[pose] per-frame max displacement: median ${(sorted[N >> 1] * 1000).toFixed(1)} mm, p95 ${(sorted[Math.floor(N * 0.95)] * 1000).toFixed(1)} mm, max ${(sorted[N - 1] * 1000).toFixed(1)} mm; seam 719→720 ${(d[N - 1] * 1000).toFixed(1)} mm`);
console.log(`[pose] one-frame jumps (≥ ${MIN * 1000} mm and > ${RATIO}× both neighbours): ${jumps.length ? '' : 'none'}`);
for (const j of jumps) console.log('  ' + j);
if (jumps.length) process.exitCode = 1;
