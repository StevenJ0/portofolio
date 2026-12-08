// Numeric motion QA over every frame, for the current scene (v3) or the archived v2 (baseline/v2).
// usage: tsx scripts/check.ts [v2|v3]
import * as v2Rig from '../baseline/v2/src/scene/rig';
import * as v2Layout from '../baseline/v2/src/scene/layout';
import * as v2Time from '../baseline/v2/src/scene/timeline';
import * as rigM from '../src/scene/rig';
import * as layout from '../src/scene/layout';
import * as time from '../src/scene/timeline';
import { CODE, editorAt, SCROLL_MAX_LAG } from '../src/scene/editor';

type V3 = readonly [number, number, number];
type Cap = [string, V3, V3, number];
type Box = { name: string; min: V3; max: V3 };
type Frame = {
  t: number; pelvis: V3; yaw: number; standing: boolean; seated: boolean;
  body: Cap[]; hands: Cap[]; palmL: V3; palmR: V3;
  feet: { ankle: V3; target: V3; yaw: number }[];
  /** Fingertips (v2: one per hand, v3: four per hand) with the hand they belong to. */
  tips: { hand: 'L' | 'R'; bottom: number; at: V3 }[]; typingFull: boolean;
  chair: { x: number; z: number; yaw: number };
  cupHeld: boolean; cupAtHome: boolean; cupHome: V3; handoffMiss: number | null;
  walking: boolean; fill: number; stream: [number, number] | null; pinMiss: number | null;
  head: V3; headR: number;
};

const version = (process.argv[2] ?? 'v3') as 'v2' | 'v3';
const N = 720;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const clamp = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
const fwd = (yaw: number): V3 => [Math.cos(yaw), 0, Math.sin(yaw)];

// ── adapters ────────────────────────────────────────────────────────────────
type TimeMod = typeof v2Time | typeof time;
const WALK = { v2: [[354, 418], [544, 606]], v3: [[360, 418], [544, 600]] }[version];
function handoffMiss(T: TimeMod, frame: number, palmL: V3) {
  const t = T.timeOf(frame), c = T.cupAt(t), prev = T.cupAt(T.timeOf(Math.max(frame - 1, 0)));
  if (frame === 0 || c.held === prev.held) return null;
  const rest = c.held ? prev : c;
  return len(sub(palmL, T.gripPalm(rest.rest, rest.restYaw)));
}
function common(T: TimeMod, frame: number, p: { pelvis: V3; yaw: number; chair: Frame['chair']; fill: number }, palmL: V3, palmR: V3) {
  const t = T.timeOf(frame), c = T.cupAt(t);
  let pinMiss: number | null = null;
  for (const pin of T.PINS) if (t >= pin.t0 && t <= pin.t1) pinMiss = Math.max(pinMiss ?? 0, len(sub(pin.hand === 'R' ? palmR : palmL, pin.at)));
  const home = version === 'v2' ? v2Layout.CUP_HOME : layout.CUP_HOME;
  return {
    t, pelvis: p.pelvis, yaw: p.yaw, standing: p.pelvis[1] > 0.75, seated: p.pelvis[1] < 0.7, palmL, palmR,
    typingFull: T.typingWeight(t) >= 0.999, chair: p.chair, cupHeld: c.held, cupAtHome: !c.held && c.rest === home, cupHome: home,
    handoffMiss: handoffMiss(T, frame, palmL), walking: WALK.some(([a, b]) => t > a && t < b), fill: p.fill, stream: T.streamAt(t), pinMiss,
  };
}
function frameV2(frame: number): Frame {
  const p = v2Time.poseAt(v2Time.timeOf(frame)), j = v2Rig.rig(p);
  return {
    ...common(v2Time, frame, p, j.handL.palm, j.handR.palm),
    body: v2Rig.bodyCapsules(p, j), hands: v2Rig.handCapsules(j),
    feet: [{ ankle: j.legL.end, target: j.ankleL, yaw: p.footYawL }, { ankle: j.legR.end, target: j.ankleR, yaw: p.footYawR }],
    tips: ([['L', j.handL], ['R', j.handR]] as const).map(([hand, h]) => ({ hand, bottom: h.tip[1] - v2Rig.BODY.fingerR, at: h.tip })),
    head: j.head, headR: v2Rig.BODY.headR,
  };
}
function frameV3(frame: number): Frame {
  const p = time.poseAt(time.timeOf(frame)), j = rigM.rig(p);
  return {
    ...common(time, frame, p, j.handL.palm, j.handR.palm),
    body: rigM.bodyCapsules(p, j), hands: rigM.handCapsules(j),
    feet: [{ ankle: j.legL.end, target: j.ankleL, yaw: p.footYawL }, { ankle: j.legR.end, target: j.ankleR, yaw: p.footYawR }],
    tips: ([['L', j.handL], ['R', j.handR]] as const).flatMap(([hand, h]) => h.fingers.map(q => ({ hand, bottom: q.t[1] - rigM.BODY.fingerR, at: q.t }))),
    head: j.head, headR: rigM.BODY.headR,
  };
}
const frames = Array.from({ length: N }, (_, f) => (version === 'v2' ? frameV2 : frameV3)(f));

// ── geometry ────────────────────────────────────────────────────────────────
const L = version === 'v2' ? v2Layout : layout;
const DESK = L.DESK, CAB = L.CABINET, SEAT_TOP = L.SEAT_TOP, machine = L.MACHINE;
const K = layout.KEYBOARD, M = layout.MONITOR, PR = layout.PROPS;
const KEY = version === 'v2'
  ? { top: DESK.top + 0.042, x0: -1.075, x1: -0.93, z0: -0.326, z1: 0.146, grid: (row: number, col: number): V3 => [-1.06 + row * 0.038, DESK.top + 0.042, -0.31 + col * 0.04], cap: [0.03, 0.032] as const }
  : { top: K.keyTop, x0: K.rowX0 - K.keyX / 2, x1: K.rowX0 + (K.rows - 1) * K.rowStep + K.keyX / 2, z0: K.colZ0 - K.keyZ / 2, z1: K.colZ0 + (K.cols - 1) * K.colStep + K.keyZ / 2,
      grid: (row: number, col: number): V3 => [K.rowX0 + row * K.rowStep, K.keyTop, K.colZ0 + col * K.colStep], cap: [K.keyX, K.keyZ] as const };
const STATIC: Box[] = [
  { name: 'desk top', min: [DESK.x0 - 0.02, DESK.top - DESK.thickness, DESK.z0], max: [DESK.x1 + 0.02, DESK.top, DESK.z1] },
  { name: 'desk pedestal', min: [DESK.x0, 0, DESK.z1 - 0.49], max: [DESK.x1 - 0.01, DESK.top, DESK.z1] },
  version === 'v2'
    ? { name: 'desk end panel', min: [DESK.x0, 0, DESK.z0 + 0.02], max: [DESK.x1 - 0.03, DESK.top, DESK.z0 + 0.08] }
    : { name: 'desk end panel', min: [DESK.x0, 0, DESK.z0], max: [DESK.x1 - 0.01, DESK.top, DESK.z0 + layout.DESK_END.thickness] },
  ...(version === 'v2'
    ? [{ name: 'pc+crt', min: [-1.75, DESK.top, -0.36], max: [-1.17, DESK.top + 0.64, 0.2] } as Box,
       { name: 'keyboard', min: [-1.095, DESK.top, -0.35], max: [-0.905, DESK.top + 0.035, 0.17] } as Box]
    : [{ name: 'monitor', min: [M.x - 0.035, M.bottom - 0.01, M.z - M.w / 2], max: [M.x + 0.025, M.bottom + M.h + 0.01, M.z + M.w / 2] } as Box,
       { name: 'monitor stand', min: [M.x - 0.12, DESK.top, M.z - 0.12], max: [M.x + 0.05, M.bottom, M.z + 0.12] } as Box,
       { name: 'keyboard', min: [K.cx - K.sx / 2, DESK.top, K.cz - K.sz / 2], max: [K.cx + K.sx / 2, K.keyTop, K.cz + K.sz / 2] } as Box,
       { name: 'mouse', min: [layout.MOUSE[0] - 0.048, DESK.top, layout.MOUSE[2] - 0.032], max: [layout.MOUSE[0] + 0.048, DESK.top + 0.032, layout.MOUSE[2] + 0.032] } as Box]),
  // v7: books follow the desk end (v5 moved them; this box had stayed at the v3 place)
  { name: 'books', min: [-1.55, DESK.top, layout.DESK.z1 - 0.29 - 0.16], max: [-1.17, DESK.top + 0.28, layout.DESK.z1 - 0.29 + 0.16] },
  // v7 props (layout.PROPS); generous boxes around each, leaves included
  { name: 'notebook', min: [PR.notebook.cx - 0.12, DESK.top, PR.notebook.cz - 0.16], max: [PR.notebook.cx + 0.12, DESK.top + 0.02, PR.notebook.cz + 0.16] },
  { name: 'lamp', min: [PR.lamp.x - 0.08, DESK.top, PR.lamp.z - 0.1], max: [PR.lamp.x + 0.36, DESK.top + 0.52, PR.lamp.z + 0.08] },
  { name: 'desk plant', min: [PR.deskPlant.x - 0.12, DESK.top, PR.deskPlant.z - 0.12], max: [PR.deskPlant.x + 0.12, DESK.top + 0.45, PR.deskPlant.z + 0.12] },
  { name: 'tray', min: [PR.tray.x - PR.tray.sx / 2, CAB.top, PR.tray.z - PR.tray.sz / 2], max: [PR.tray.x + PR.tray.sx / 2, CAB.top + 0.17, PR.tray.z + PR.tray.sz / 2] },
  { name: 'floor plant', min: [PR.floorPlant.x - 0.27, 0, PR.floorPlant.z - 0.27], max: [PR.floorPlant.x + 0.27, 0.65, PR.floorPlant.z + 0.27] }, // leaf top 0.624, reach 0.256 (Props.tsx)
  { name: 'cabinet', min: [CAB.x0 - 0.025, 0, CAB.z0 - 0.025], max: [CAB.x1 + 0.025, CAB.top, CAB.z1 + 0.025] },
  { name: 'machine tray', min: [machine.x - 0.16, CAB.top, machine.z - 0.13], max: [machine.x + 0.16, CAB.top + 0.04, machine.z + 0.19] },
  { name: 'machine column', min: [machine.x - 0.16, CAB.top, machine.z - 0.135], max: [machine.x + 0.16, CAB.top + 0.44, machine.z + 0.015] },
  { name: 'machine head', min: [machine.x - 0.16, CAB.top + 0.32, machine.z - 0.13], max: [machine.x + 0.16, CAB.top + 0.45, machine.z + 0.17] },
];
const box = (name: string) => STATIC.find(b => b.name === name)!;
/** Signed penetration of a sphere into a box (>0 means overlap; <0 is the clearance). */
const pen = (p: V3, r: number, b: { min: V3; max: V3 }) => {
  const q = [0, 1, 2].map(i => Math.max(b.min[i] - p[i], 0, p[i] - b.max[i]));
  const outside = Math.hypot(q[0], q[1], q[2]);
  if (outside > 0) return r - outside;
  return r + Math.min(...[0, 1, 2].map(i => Math.min(p[i] - b.min[i], b.max[i] - p[i])));
};
const ptSeg = (p: V3, a: V3, b: V3) => { const ab = sub(b, a); const k = clamp(dot(sub(p, a), ab) / Math.max(dot(ab, ab), 1e-12), 0, 1); return len(sub(p, add(a, scale(ab, k)))); };
// Chair in its own frame (+x towards the backrest); the backrest top is tilted back (−0.12) in v2 and v3.
const BACK_TILT = -0.12;
const BACK_C: V3 = [0.25, SEAT_TOP + 0.33, 0];
type Solid = { name: string; pen: (p: V3, r: number) => number };
const spokes = [0, 1, 2, 3, 4].map(i => (i / 5) * Math.PI * 2 + 0.3);
const CHAIR_LOCAL: Solid[] = [
  { name: 'chair seat', pen: (p, r) => pen(p, r, { min: [-0.23, SEAT_TOP - 0.075, -0.23], max: [0.23, SEAT_TOP, 0.23] }) },
  { name: 'chair back', pen: (p, r) => { const d = sub(p, BACK_C), c = Math.cos(-BACK_TILT), sn = Math.sin(-BACK_TILT); const q: V3 = [d[0] * c - d[1] * sn, d[0] * sn + d[1] * c, d[2]]; return pen(q, r, { min: [-0.035, -0.2, -0.22], max: [0.035, 0.2, 0.22] }); } },
  { name: 'chair base', pen: (p, r) => Math.max(r + 0.035 - ptSeg(p, [0, 0.09, 0], [0, 0.39, 0]), ...spokes.map(a => r + 0.02 - ptSeg(p, [0, 0.075, 0], [0.25 * Math.cos(a), 0.075, -0.25 * Math.sin(a)])), ...spokes.map(a => r + 0.03 - len(sub(p, [0.25 * Math.cos(a), 0.03, -0.25 * Math.sin(a)])))) },
];
const toChair = (c: Frame['chair'], q: V3): V3 => { const dx = q[0] - c.x, dz = q[2] - c.z, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); return [dx * cs - dz * sn, q[1], dx * sn + dz * cs]; };
const samples = (a: V3, b: V3, n = 8): V3[] => Array.from({ length: n + 1 }, (_, i) => add(a, scale(sub(b, a), i / n)));
/** Closest distance between segments p1q1 and p2q2. */
function segDist(p1: V3, q1: V3, p2: V3, q2: V3) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2);
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s: number, t: number;
  if (a < 1e-9 && e < 1e-9) return len(r);
  if (a < 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
  else { const c = dot(d1, r); if (e < 1e-9) { t = 0; s = clamp(-c / a, 0, 1); } else { const b = dot(d1, d2), den = a * e - b * b; s = den > 1e-12 ? clamp((b * f - c * e) / den, 0, 1) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); } } }
  return len(sub(add(p1, scale(d1, s)), add(p2, scale(d2, t))));
}

// ── 1. penetration ──────────────────────────────────────────────────────────
const TOL = 0.012;
const issues = new Map<string, { frames: Set<number>; worst: number }>();
const note = (k: string, f: number, d: number) => { const e = issues.get(k) ?? { frames: new Set(), worst: 0 }; e.frames.add(f); e.worst = Math.max(e.worst, d); issues.set(k, e); };
const handPart = (n: string) => ['palm', 'finger', 'thumb', 'forearm'].some(k => n.startsWith(k));
frames.forEach((F, f) => {
  for (const [name, a, b, r] of [...F.body, ...F.hands]) for (const s of samples(a, b)) {
    for (const bx of STATIC) {
      if (handPart(name) && bx.name === 'keyboard') continue; // typing contact
      const d = pen(s, r, bx); if (d > TOL) note(`${name.replace(/^finger \d/, 'finger')} × ${bx.name}`, f, d);
    }
    for (const bx of CHAIR_LOCAL) {
      if (F.seated && ['torso', 'pelvis'].includes(name) && bx.name === 'chair seat') continue;
      if (F.seated && name.startsWith('thigh') && bx.name === 'chair seat') continue;
      const d = bx.pen(toChair(F.chair, s), r); if (d > TOL) note(`${name.replace(/^finger \d/, 'finger')} × ${bx.name}`, f, d);
    }
  }
});

// v7: the chair (footprint r 0.31 m: wheels, seat and backrest, up to 1.0 m) and the cup must not reach any prop
const PROP_NAMES = ['notebook', 'lamp', 'desk plant', 'tray', 'floor plant', 'books'];
const propClear = { chair: Infinity, cup: Infinity, chairAt: '', cupAt: '' };
if (version !== 'v2') for (let f = 0; f < N; f++) {
  const F = frames[f], t = time.timeOf(f), p = time.poseAt(t), cupP = time.cupFrame(t, p, rigM.rig(p).handL.palm).pivot;
  for (const n of PROP_NAMES) {
    const b = box(n);
    const dChair = -pen([F.chair.x, Math.min(Math.max(0.5, b.min[1]), b.max[1]), F.chair.z], 0.31, { min: [b.min[0], 0, b.min[2]], max: [b.max[0], b.min[1] < 1.0 ? b.max[1] : -1, b.max[2]] });
    if (b.min[1] < 1.0 && dChair < propClear.chair) { propClear.chair = dChair; propClear.chairAt = `${n} f${f}`; }
    const dCup = -pen(cupP, 0.07, b);
    if (dCup < propClear.cup) { propClear.cup = dCup; propClear.cupAt = `${n} f${f}`; }
  }
}

// ── 2. feet: planted feet must not slide; legs must reach their targets ─────
const GROUND_ANKLE = 0.075, GROUND_TOL = 0.005;
let maxSlide = 0, slideFrames = 0, slideTotal = 0, maxShort = 0, shortFrames = 0, maxLiftAcc = 0;
const slideAt: number[] = [];
for (let f = 0; f < N; f++) {
  const A = frames[f], Bn = frames[(f + 1) % N], Cn = frames[(f + 2) % N];
  for (let i = 0; i < 2; i++) {
    const a = A.feet[i], b = Bn.feet[i], c = Cn.feet[i];
    const short = len(sub(a.target, a.ankle)); maxShort = Math.max(maxShort, short); if (short > 0.003) shortFrames++;
    // vertical acceleration of the ankle (m/frame²): large values = abrupt lift-off or landing
    maxLiftAcc = Math.max(maxLiftAcc, Math.abs(c.ankle[1] - 2 * b.ankle[1] + a.ankle[1]));
    if (a.ankle[1] <= GROUND_ANKLE + GROUND_TOL && b.ankle[1] <= GROUND_ANKLE + GROUND_TOL) {
      const toeA = add(a.ankle, scale(fwd(a.yaw), 0.15)), toeB = add(b.ankle, scale(fwd(b.yaw), 0.15));
      const d = Math.max(Math.hypot(b.ankle[0] - a.ankle[0], b.ankle[2] - a.ankle[2]), Math.hypot(toeB[0] - toeA[0], toeB[2] - toeA[2]));
      maxSlide = Math.max(maxSlide, d); slideTotal += d; if (d > 0.001) { slideFrames++; slideAt.push(f); }
    }
  }
}
// largest foot rotation within one step (turns should be split into small steps)
const plan = version === 'v2' ? v2Time.STEP_PLAN : time.STEP_PLAN;
// v7: step times are story time; since the v6 time warp the frame index is frameOf(story time)
const stepTurns = plan.map(s => { const f0 = Math.max(0, Math.floor(version === 'v2' ? (s.t0 * 719) / 720 : time.frameOf(((s.t0 % N) + N) % N)) % N); return Math.abs(Math.atan2(Math.sin(s.to.yaw - frames[f0].feet[s.side === 'L' ? 0 : 1].yaw), Math.cos(s.to.yaw - frames[f0].feet[s.side === 'L' ? 0 : 1].yaw))); });

// ── 3. fingertips on the keys while typing ──────────────────────────────────
const tipD: number[] = []; let tipsOffKeys = 0, tipsOnCap = 0, tipCount = 0;
const typingFrames = frames.filter(F => F.typingFull).length;
for (const F of frames) if (F.typingFull) for (const tp of F.tips) {
  tipD.push(tp.bottom - KEY.top); tipCount++;
  if (tp.at[0] < KEY.x0 || tp.at[0] > KEY.x1 || tp.at[2] < KEY.z0 || tp.at[2] > KEY.z1) tipsOffKeys++;
  let onCap = false;
  for (let row = 0; row < 4 && !onCap; row++) for (let col = 0; col < 12 && !onCap; col++) { const g = KEY.grid(row, col); if (Math.abs(tp.at[0] - g[0]) <= KEY.cap[0] / 2 && Math.abs(tp.at[2] - g[2]) <= KEY.cap[1] / 2) onCap = true; }
  if (onCap) tipsOnCap++;
}
const mm = (x: number) => (x * 1000).toFixed(1);

// ── 4. occlusion seen from the camera ───────────────────────────────────────
const CAM = (() => { const d: V3 = [10.1, 7.05, 10.1]; return scale(d, 1 / len(d)); })();
const keySamples: V3[] = []; for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) keySamples.push(KEY.grid(row, col));
const cupSamples = (home: V3): V3[] => { const out: V3[] = []; for (const h of [0.015, 0.05, 0.09]) for (const a of [-1.2, -0.4, 0.4, 1.2]) { const az = Math.PI / 4 + a; out.push([home[0] + 0.056 * Math.cos(az), home[1] + h, home[2] + 0.056 * Math.sin(az)]); } out.push([home[0], home[1] + 0.105, home[2]]); return out; };
const OCCLUDERS = new Set(['torso', 'pelvis', 'neck', 'head', 'upper arm L', 'upper arm R', 'thigh L', 'thigh R', 'shin L', 'shin R']);
const ray = (p: V3): [V3, V3] => [add(p, scale(CAM, 0.02)), add(p, scale(CAM, 6))];
/** Is p hidden from the camera by a body capsule? `use` selects the capsules that may hide it. */
const hiddenBy = (F: Frame, p: V3, use: (n: string) => boolean) => { const [a0, a1] = ray(p); return F.body.some(([n, a, b, r]) => use(n) && segDist(a0, a1, a, b) < r); };
const hiddenFrac = (F: Frame, pts: V3[]) => pts.filter(p => hiddenBy(F, p, n => OCCLUDERS.has(n))).length / pts.length;
const occ = { kbStand: 0, kbSeat: 0, cupStand: 0, cupSeat: 0, kbStandRun: 0, cupStandRun: 0 };
let run = 0, runC = 0; const kbStandFrames: number[] = [];
frames.forEach((F, f) => {
  const kb = hiddenFrac(F, keySamples) >= 0.5;
  const cup = F.cupAtHome && hiddenFrac(F, cupSamples(F.cupHome)) >= 0.5;
  if (kb) { if (F.standing) { occ.kbStand++; kbStandFrames.push(f); } else occ.kbSeat++; }
  if (cup) { if (F.standing) occ.cupStand++; else occ.cupSeat++; }
  run = kb && F.standing ? run + 1 : 0; occ.kbStandRun = Math.max(occ.kbStandRun, run);
  runC = cup && F.standing ? runC + 1 : 0; occ.cupStandRun = Math.max(occ.cupStandRun, runC);
});
// fingertips visible from the camera while typing: any body capsule may hide them (except the same forearm, whose
// proxy radius is too big at the wrist), and so may the back of the same hand (palm proxy, 2.8 cm)
const tipVis = { L: [0, 0], R: [0, 0] };
for (const F of frames) if (F.typingFull) for (const tp of F.tips) {
  tipVis[tp.hand][1]++;
  const p: V3 = [tp.at[0], tp.at[1] + 0.006, tp.at[2]];
  const palm = tp.hand === 'L' ? F.palmL : F.palmR;
  const [a0, a1] = ray(p);
  if (!hiddenBy(F, p, n => n !== `forearm ${tp.hand}`) && segDist(a0, a1, palm, palm) >= 0.028) tipVis[tp.hand][0]++;
}

// ── 5. chair moves only when pushed or pulled; is the pushing hand visible? ──
let chairMoves = 0, chairNoContact = 0, pushHandFrames = 0, pushHandVisible = 0; const noContactAt: number[] = [];
const deskTop = box('desk top');
for (let f = 0; f < N; f++) {
  const A = frames[f], Bn = frames[(f + 1) % N];
  const moved = Math.hypot(Bn.chair.x - A.chair.x, Bn.chair.z - A.chair.z) > 0.0005 || Math.abs(Bn.chair.yaw - A.chair.yaw) > 0.002;
  if (!moved) continue;
  chairMoves++;
  const sat = A.seated && Math.hypot(A.pelvis[0] - A.chair.x, A.pelvis[2] - A.chair.z) < 0.15;
  const handTouch = [A.palmL, A.palmR].some(h => CHAIR_LOCAL.some(b => b.pen(toChair(A.chair, h), 0.048) > -0.03));
  if (!sat && !handTouch) { chairNoContact++; noContactAt.push(f); }
  // a hand holding the desk edge, and whether the camera sees it (body capsules other than its own forearm)
  for (const [side, h] of [['L', A.palmL], ['R', A.palmR]] as const) if (pen(h, 0.06, deskTop) > 0) {
    pushHandFrames++;
    if (!hiddenBy(A, h, n => n !== `forearm ${side}`)) pushHandVisible++;
  }
}

// ── 6. walking path clearance ───────────────────────────────────────────────
const clear = { pelvisChair: Infinity, chairSurface: Infinity, cabinet: Infinity, desk: Infinity };
const where = { chairSurface: '', cabinet: '', desk: '' };
const upd = (k: 'chairSurface' | 'cabinet' | 'desk', d: number, label: string) => { if (d < clear[k]) { clear[k] = d; where[k] = label; } };
frames.forEach((F, f) => { if (!F.walking) return;
  clear.pelvisChair = Math.min(clear.pelvisChair, Math.hypot(F.pelvis[0] - F.chair.x, F.pelvis[2] - F.chair.z) - 0.5);
  for (const [name, a, b, r] of F.body) for (const s of samples(a, b, 6)) {
    if (name.startsWith('forearm')) continue;
    for (const bx of CHAIR_LOCAL) upd('chairSurface', -bx.pen(toChair(F.chair, s), r), `${name} f${f}`);
    upd('cabinet', -pen(s, r, box('cabinet')), `${name} f${f}`);
    upd('desk', Math.min(-pen(s, r, box('desk top')), -pen(s, r, box('desk end panel'))), `${name} f${f}`);
  }
});

// ── 7. cup hand-offs, pins, stream ──────────────────────────────────────────
const handoffs = frames.map((F, f) => [f, F.handoffMiss] as const).filter(([, m]) => m !== null);
const pinMiss = Math.max(0, ...frames.map(F => F.pinMiss ?? 0));
let fillWithoutStream = 0; const streamFrames = frames.map((F, f) => [f, F.stream] as const).filter(([, s]) => s);
for (let f = 0; f < N - 1; f++) if (frames[f + 1].fill > frames[f].fill + 1e-6 && !(frames[f].stream || frames[f + 1].stream)) fillWithoutStream++;

// ── 8. standing proportions (a still standing frame at the coffee machine) ──
const SF = version === 'v2' ? 420 : 422;
const S = frames[SF];
const sj = version === 'v2' ? v2Rig.rig(v2Time.poseAt(v2Time.timeOf(SF))) : rigM.rig(time.poseAt(time.timeOf(SF)));
const B = version === 'v2' ? v2Rig.BODY : rigM.BODY;
const height = S.head[1] + S.headR * 1.05 + 0.03; // head top incl. hair volume
const armLen = B.upperArm + B.foreArm, legLen = B.thigh + B.shin;

// ── 9. loop closure (pose) ──────────────────────────────────────────────────
const T = version === 'v2' ? v2Time : time;
// v2 mapped the last frame onto t = 720 (frame N−1 ≡ frame 0); since v5 Tahap B, t = frame and frame N ≡ frame 0
const LOOP_END = version === 'v2' ? N - 1 : N;
const a0 = T.poseAt(T.timeOf(0)), a1 = T.poseAt(T.timeOf(LOOP_END));
const flat = (o: unknown): number[] => typeof o === 'number' ? [o] : Array.isArray(o) ? o.flatMap(flat) : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : [];
const loopDiff = Math.max(...flat(a0).map((x, i) => Math.abs(x - flat(a1)[i])));

// ── report ──────────────────────────────────────────────────────────────────
const cm = (x: number) => (x * 100).toFixed(1);
const pct = (a: number, b: number) => (b ? (100 * a) / b : 0).toFixed(0);
console.log(`== ${version} ==`);
console.log(`[penetration > ${TOL * 100} cm] ${issues.size ? '' : 'none'}`);
if (version !== 'v2') console.log(`[props] clearance to the props: chair ${cm(propClear.chair)} cm (${propClear.chairAt}), cup ${cm(propClear.cup)} cm (${propClear.cupAt})`);
for (const [k, e] of [...issues].sort()) { const fr = [...e.frames]; console.log(`  ${k}: ${fr.length} frames (${fr[0]}–${fr.at(-1)}), worst ${cm(e.worst)} cm`); }
console.log(`[feet] planted-foot slide: max ${mm(maxSlide)} mm/frame (${cm(maxSlide * 30)} cm/s), ${slideFrames} foot-frames > 1 mm, total ${cm(slideTotal)} cm`);
if (slideAt.length) console.log(`  sliding frames: ${slideAt.slice(0, 12).join(', ')}${slideAt.length > 12 ? ' …' : ''}`);
console.log(`[feet] leg reach shortfall: max ${mm(maxShort)} mm, ${shortFrames} foot-frames > 3 mm`);
console.log(`[feet] lift/land: max vertical ankle acceleration ${mm(maxLiftAcc)} mm/frame²; ${plan.length} steps, largest foot turn within one step ${((Math.max(...stepTurns) * 180) / Math.PI).toFixed(0)}°`);
console.log(`[fingertips] typing frames ${typingFrames}, ${tipCount / typingFrames} tips per frame: tip-to-key min ${mm(Math.min(...tipD))} / mean ${mm(tipD.reduce((s, x) => s + x, 0) / tipD.length)} / max ${mm(Math.max(...tipD))} mm; ≤1 mm in ${pct(tipD.filter(x => x <= 0.001).length, tipD.length)}% of samples; on a key cap ${pct(tipsOnCap, tipCount)}%; off the key area: ${tipsOffKeys}`);
console.log(`[fingertips] visible from the camera while typing: left hand ${pct(tipVis.L[0], tipVis.L[1])}%, right hand ${pct(tipVis.R[0], tipVis.R[1])}%`);
console.log(`[occlusion ≥50% by body] keyboard: standing ${occ.kbStand} fr (${(occ.kbStand / 30).toFixed(2)} s, longest ${occ.kbStandRun}), seated ${occ.kbSeat} fr; cup on desk: standing ${occ.cupStand} fr (${(occ.cupStand / 30).toFixed(2)} s, longest ${occ.cupStandRun}), seated ${occ.cupSeat} fr`);
if (kbStandFrames.length) console.log(`  keyboard covered while standing at frames: ${kbStandFrames.join(', ')}`);
console.log(`[chair] moving frames ${chairMoves}, without hand/body contact ${chairNoContact}${noContactAt.length ? ` (${noContactAt[0]}–${noContactAt.at(-1)})` : ''}; a hand on the desk edge in ${pushHandFrames} of them, visible from the camera in ${pushHandVisible} (${pct(pushHandVisible, pushHandFrames)}%)`);
console.log(`[path] walking: pelvis-to-chair-centre − 0.5 m: ${cm(clear.pelvisChair)} cm; body-surface clearance: chair ${cm(clear.chairSurface)} cm (${where.chairSurface}), cabinet ${cm(clear.cabinet)} cm (${where.cabinet}), desk ${cm(clear.desk)} cm (${where.desk})`);
console.log(`[cup] hand-offs: ${handoffs.map(([f, m]) => `f${f} ${mm(m!)} mm`).join(', ')}`);
console.log(`[pins] max palm miss while pinned: ${mm(pinMiss)} mm`);
console.log(`[stream] visible frames ${streamFrames.length} (${streamFrames[0]?.[0]}–${streamFrames.at(-1)?.[0]}); fill rising without stream: ${fillWithoutStream} frames`);
console.log(`[proportions, standing f${SF}] height ${cm(height)} cm = ${(height / (2 * S.headR * 1.05 + 0.03)).toFixed(2)} heads; arm ${cm(armLen)} cm (${pct(armLen, height)}% of height); leg ${cm(legLen)} cm (${pct(legLen, height)}%); shoulders ${cm(2 * B.shoulderW)} cm (${pct(2 * B.shoulderW, height)}%); hanging right palm ${cm(sj.handR.palm[1])} cm above the floor (${pct(sj.handR.palm[1], height)}% of height; pelvis ${cm(S.pelvis[1])} cm)`);
console.log(`[loop] max pose difference frame 0 vs ${LOOP_END}: ${loopDiff}`);
if (version === 'v3') {
  const e0 = editorAt(time.timeOf(0)), e1 = editorAt(time.timeOf(N));
  const sc = Array.from({ length: N + 1 }, (_, f) => editorAt(time.timeOf(f)).scroll);
  const dScroll = sc.slice(1).map((x, i) => x - sc[i]);
  const same = e1.line - e0.line === CODE.length && Math.abs(e1.col - e0.col) < 1e-9 && Math.abs(e1.scroll - e0.scroll - CODE.length) < 1e-9 && Math.abs(e1.cursor - e0.cursor) < 1e-9;
  console.log(`[screen loop] frame 0: line ${e0.line}, col ${e0.col.toFixed(4)}, scroll ${e0.scroll.toFixed(4)}, cursor ${e0.cursor.toFixed(3)} | frame ${N}: line ${e1.line}, col ${e1.col.toFixed(4)}, scroll ${e1.scroll.toFixed(4)}, cursor ${e1.cursor.toFixed(3)}`);
  console.log(`  one block = ${CODE.length} lines: Δline ${e1.line - e0.line}, Δscroll ${(e1.scroll - e0.scroll).toFixed(9)}, |Δcol| ${Math.abs(e1.col - e0.col).toExponential(1)}, |Δcursor| ${Math.abs(e1.cursor - e0.cursor).toExponential(1)} → ${same ? 'same picture' : 'MISMATCH'}`);
  // glides: runs of frames in which the view moves
  const runs: number[] = []; let run = 0;
  for (const d of dScroll) { if (d > 1e-6) run++; else if (run) { runs.push(run); run = 0; } }
  if (run) runs.push(run);
  console.log(`  scroll per frame: max ${Math.max(...dScroll).toFixed(4)} lines (= one row per ${(1 / Math.max(...dScroll)).toFixed(1)} frames at the fastest); glides ${runs.length}, frames per glide min ${Math.min(...runs)} / median ${runs.sort((a, b) => a - b)[runs.length >> 1]}; at the seam 719→720 ${(sc[N] - sc[N - 1]).toFixed(4)}, 0→1 ${(sc[1] - sc[0]).toFixed(4)}; view trails the cursor line by at most ${SCROLL_MAX_LAG.toFixed(2)} rows`);
} else console.log('[screen loop] v2: static CRT texture (nothing animates on the screen)');
