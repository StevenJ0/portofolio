// Prints the close-up shot list for one version as JSON (consumed by scripts/compare.sh).
// Zoom shots look along the main camera direction (nearly orthographic: far eye, narrow fov),
// so before/after framing matches what the video shows. Targets come from each version's own rig.
// usage: tsx scripts/compare-shots.ts v1|v2
import { rig as rig1 } from '../baseline/v1/src/scene/Character';
import { poseAt as pose1, timeOf as time1 } from '../baseline/v1/src/scene/timeline';
import { MACHINE as M1 } from '../baseline/v1/src/scene/layout';
import { rig as rig2 } from '../src/scene/rig';
import { poseAt as pose2, timeOf as time2 } from '../src/scene/timeline';
import { MACHINE as M2 } from '../src/scene/layout';

type V3 = [number, number, number];
const version = process.argv[2] as 'v1' | 'v2';
const D: V3 = (() => { const d = [10.1, 7.05, 10.1]; const l = Math.hypot(...d); return d.map(x => x / l) as V3; })();
const DIST = 8;
/** Main-direction zoom: `half` is half the visible height in metres. */
const zoom = (frame: number, target: V3, half: number) => ({ frame, target, eye: target.map((x, i) => x + D[i] * DIST) as V3, fov: (2 * Math.atan(half / DIST) * 180) / Math.PI });
const head = (f: number): V3 => { if (version === 'v1') { const p = pose1(time1(f)); return [...rig1(p).head] as V3; } const p = pose2(time2(f)); return [...rig2(p).head] as V3; };
const pelvis = (f: number): V3 => [...(version === 'v1' ? pose1(time1(f)) : pose2(time2(f))).pelvis] as V3;
const chair = (f: number) => (version === 'v1' ? pose1(time1(f)) : pose2(time2(f))).chair;
const avg = (ps: V3[]): V3 => [0, 1, 2].map(i => ps.reduce((s, p) => s + p[i], 0) / ps.length) as V3;
const down = (p: V3, dy: number): V3 => [p[0], p[1] - dy, p[2]];

const F = version === 'v1'
  ? { head: [0, 150, 540], feet: [360, 364, 368, 372], chair: [340, 348, 356], stand: [356, 622], coffee: 470 }
  : { head: [0, 150, 536], feet: [354, 359, 364, 369], chair: [314, 324, 640], stand: [352, 606], coffee: 460 };
const feetCentre = (() => { const c = avg(F.feet.map(pelvis)); return [c[0], 0.05, c[2]] as V3; })();
/** Near top-down view for the feet (the chair hides them from the main direction). */
const TOP: V3 = (() => { const d = [0.3, 1, 0.3]; const l = Math.hypot(...d); return d.map(x => x / l) as V3; })();
const top = (frame: number, target: V3, half: number) => ({ frame, target, eye: target.map((x, i) => x + TOP[i] * DIST) as V3, fov: (2 * Math.atan(half / DIST) * 180) / Math.PI });
const shots = [
  ...F.head.map(f => zoom(f, down(head(f), 0.12), 0.28)),                                    // 01 karakter (0–2)
  ...F.feet.map(f => top(f, feetCentre, 0.5)),                                             // 02 kaki (3–6)
  ...F.chair.map(f => { const c = chair(f); return zoom(f, [c.x - 0.2, 0.5, c.z], 0.62); }), // 03 kursi (7–9)
  ...F.stand.map(f => zoom(f, [-0.9, 0.95, -0.2], 0.62)),                                    // 04 berdiri (10–11)
  { frame: 60, eye: [-1.0, 0.92, -0.95] as V3, target: [-0.97, 0.8, -0.12] as V3, fov: 24 }, // 05 mengetik, side view (12)
  zoom(F.coffee, version === 'v1' ? [M1.x - 0.02, 0.95, M1.z + 0.12] : [M2.x - 0.02, 0.95, M2.z + 0.12], 0.26), // 06 kopi (13)
  zoom(0, [-1.15, 0.85, -0.1], 0.55),                                                        // 07 material: desk, CRT, figure (14)
  zoom(0, [-1.21, 1.14, -0.08], 0.2),                                                        // 07 material: CRT face (15)
];
console.log(JSON.stringify({ version, shots }));
