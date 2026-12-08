// Numeric motion QA over every frame: penetration, reach at cup hand-offs, path clearance, loop closure.
import { rig } from '../src/scene/Character';
import { CABINET, CHAIR_IN, CUP_GRIP, CUP_HOME, CUP_TRAY, DESK, SEAT_TOP } from '../src/scene/layout';
import { cupAt, LOOP_FRAMES, poseAt, timeOf } from '../src/scene/timeline';
import { len, sub, type V3 } from '../src/scene/vec';

type Box = { name: string; min: V3; max: V3 };
const STATIC: Box[] = [
  { name: 'desk top', min: [DESK.x0 - 0.02, DESK.top - DESK.thickness, DESK.z0], max: [DESK.x1 + 0.02, DESK.top, DESK.z1] },
  { name: 'desk pedestal', min: [DESK.x0, 0, DESK.z1 - 0.49], max: [DESK.x1 - 0.01, DESK.top, DESK.z1] },
  { name: 'desk end panel', min: [DESK.x0, 0, DESK.z0 + 0.02], max: [DESK.x1 - 0.03, DESK.top, DESK.z0 + 0.08] },
  { name: 'pc+crt', min: [-1.75, DESK.top, -0.36], max: [-1.17, DESK.top + 0.64, 0.2] },
  { name: 'keyboard', min: [-1.095, DESK.top, -0.35], max: [-0.905, DESK.top + 0.035, 0.17] },
  { name: 'cabinet', min: [CABINET.x0 - 0.025, 0, CABINET.z0 - 0.025], max: [CABINET.x1 + 0.025, CABINET.top, CABINET.z1 + 0.025] },
  { name: 'books', min: [-1.53, DESK.top, 0.52], max: [-1.18, DESK.top + 0.28, 0.8] },
];
const chairBoxes = (c: { x: number; z: number; yaw: number }): { name: string; test: (p: V3) => V3 }[] => {
  // transform world point into chair space (chair yaw rotates about y)
  const toLocal = (p: V3): V3 => { const dx = p[0] - c.x, dz = p[2] - c.z, cs = Math.cos(-c.yaw), sn = Math.sin(-c.yaw); return [dx * cs + dz * sn, p[1], -dx * sn + dz * cs]; };
  return [
    { name: 'chair seat', test: p => toLocal(p) },
    { name: 'chair back', test: p => toLocal(p) },
  ];
};
const CHAIR_LOCAL: Box[] = [
  { name: 'chair seat', min: [-0.23, SEAT_TOP - 0.075, -0.23], max: [0.23, SEAT_TOP, 0.23] },
  { name: 'chair back', min: [0.2, SEAT_TOP + 0.12, -0.22], max: [0.3, SEAT_TOP + 0.54, 0.22] },
];
/** Signed penetration of a sphere into a box (>0 means overlap). */
const pen = (p: V3, r: number, b: { min: V3; max: V3 }) => {
  const q = [0, 1, 2].map(i => Math.max(b.min[i] - p[i], 0, p[i] - b.max[i]));
  const outside = Math.hypot(q[0], q[1], q[2]);
  if (outside > 0) return r - outside;
  const inside = Math.min(...[0, 1, 2].map(i => Math.min(p[i] - b.min[i], b.max[i] - p[i])));
  return r + inside;
};
const samples = (a: V3, b: V3, n = 6): V3[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]);

const issues = new Map<string, { frames: number[]; worst: number }>();
const note = (key: string, frame: number, depth: number) => { const e = issues.get(key) ?? { frames: [], worst: 0 }; if (e.frames.at(-1) !== frame) e.frames.push(frame); e.worst = Math.max(e.worst, depth); issues.set(key, e); };
const TOL = 0.012; // 1.2 cm of soft clay contact is allowed
let maxReachMiss = 0; const reachLog: string[] = [];
const minPathClear = { chair: Infinity, cabinet: Infinity, desk: Infinity };

for (let frame = 0; frame < LOOP_FRAMES; frame++) {
  const t = timeOf(frame); const p = poseAt(t); const j = rig(p);
  const parts: [string, V3, V3, number][] = [
    ['upper arm L', j.shoulderL, j.armL.mid, 0.064], ['forearm L', j.armL.mid, j.armL.end, 0.056], ['upper arm R', j.shoulderR, j.armR.mid, 0.064], ['forearm R', j.armR.mid, j.armR.end, 0.056],
    ['thigh L', j.hipL, j.legL.mid, 0.085], ['shin L', j.legL.mid, j.legL.end, 0.072], ['thigh R', j.hipR, j.legR.mid, 0.085], ['shin R', j.legR.mid, j.legR.end, 0.072],
    ['torso', p.pelvis, j.chest, 0.16], ['head', j.head, j.head, 0.135],
  ];
  const seated = p.pelvis[1] < 0.66; // thighs rest on the cushion while sitting down / getting up
  for (const [name, a, b, r] of parts) for (const s of samples(a, b)) {
    // hands resting on the keyboard / desk are expected contact: only the forearm shaft is tested against the desk top
    for (const box of STATIC) { const d = pen(s, r, box); if (d > TOL && !(name.startsWith('forearm') && box.name === 'keyboard')) note(`${name} × ${box.name}`, frame, d); }
    const c = p.chair; const toLocal = (q: V3): V3 => { const dx = q[0] - c.x, dz = q[2] - c.z, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); return [dx * cs - dz * sn, q[1], dx * sn + dz * cs]; };
    for (const box of CHAIR_LOCAL) {
      if (seated && (name === 'torso' || name.startsWith('thigh')) && box.name === 'chair seat') continue; // sitting on it
      const d = pen(toLocal(s), r, box); if (d > TOL) note(`${name} × ${box.name}`, frame, d);
    }
  }
  // feet must not sink into the floor
  for (const [n, a] of [['foot L', j.legL.end], ['foot R', j.legR.end]] as const) if (a[1] < 0.06) note(`${n} below floor`, frame, 0.06 - a[1]);
  // reach accuracy where the cup changes hands
  const cup = cupAt(t), prev = cupAt(timeOf(Math.max(frame - 1, 0)));
  if (cup.held !== prev.held) {
    const target = (cup.held ? prev.bottom : cup.bottom)!;
    const miss = len(sub(j.armL.end, [target[0], target[1] + CUP_GRIP, target[2]]));
    maxReachMiss = Math.max(maxReachMiss, miss); reachLog.push(`frame ${frame}: ${cup.held ? 'pick up' : 'put down'} at ${cup.held ? 'home/tray' : ''} miss ${(miss * 100).toFixed(2)} cm`);
  }
  // walking corridor clearance (pelvis disc r = 0.2 vs chair centre r = 0.3, cabinet front, desk edge)
  const walking = (t > 360 && t < 450) || (t > 540 && t < 616);
  if (walking) {
    minPathClear.chair = Math.min(minPathClear.chair, Math.hypot(p.pelvis[0] - p.chair.x, p.pelvis[2] - p.chair.z) - 0.5);
    minPathClear.cabinet = Math.min(minPathClear.cabinet, CABINET.z1 + 0.025 - (p.pelvis[2] - 0.16) < 0 ? Infinity : (p.pelvis[2] - 0.16) - (CABINET.z1 + 0.025));
  }
}
const a = poseAt(timeOf(0)), b = poseAt(timeOf(LOOP_FRAMES - 1));
const diff = JSON.stringify(a) === JSON.stringify(b) ? 0 : Math.max(...Object.values(a).flatMap((v, i) => { const w = Object.values(b)[i]; return Array.isArray(v) ? v.map((x, k) => Math.abs(x - (w as number[])[k])) : typeof v === 'number' ? [Math.abs(v - (w as number))] : Object.values(v as object).map((x, k) => Math.abs((x as number) - (Object.values(w as object)[k] as number))); }));
console.log('Penetrations (> 1.2 cm):', issues.size ? '' : 'none');
for (const [k, e] of issues) console.log(`  ${k}: ${e.frames.length} frames (${e.frames[0]}–${e.frames.at(-1)}), worst ${(e.worst * 100).toFixed(1)} cm`);
console.log('Cup hand-offs:'); reachLog.forEach(l => console.log('  ' + l));
console.log(`Max reach miss: ${(maxReachMiss * 100).toFixed(2)} cm`);
console.log(`Walking clearance to chair footprint (pelvis r .2 + chair r .3): ${(minPathClear.chair * 100).toFixed(1)} cm; pelvis-to-cabinet front: ${(minPathClear.cabinet * 100).toFixed(1)} cm`);
console.log(`Pose difference frame 0 vs frame ${LOOP_FRAMES - 1}: ${diff}`);
void chairBoxes; void CHAIR_IN; void CUP_HOME; void CUP_TRAY;
