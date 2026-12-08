// Numeric motion QA over every frame, for the current scene (v2) or the archived v1 (baseline/v1).
// usage: tsx scripts/check.ts [v1|v2]
import * as v1Rig from '../baseline/v1/src/scene/Character';
import * as v1Layout from '../baseline/v1/src/scene/layout';
import * as v1Time from '../baseline/v1/src/scene/timeline';
import * as rigM from '../src/scene/rig';
import * as layout from '../src/scene/layout';
import * as time from '../src/scene/timeline';

type V3 = readonly [number, number, number];
type Cap = [string, V3, V3, number];
type Box = { name: string; min: V3; max: V3 };
type Frame = {
  t: number; pelvis: V3; yaw: number; standing: boolean; seated: boolean;
  body: Cap[]; hands: Cap[]; palmL: V3; palmR: V3;
  feet: { ankle: V3; target: V3; yaw: number }[];
  tips: { bottom: number; at: V3 }[] | null; typingFull: boolean;
  chair: { x: number; z: number; yaw: number };
  cupHeld: boolean; cupAtHome: boolean; cupHome: V3; handoffMiss: number | null;
  walking: boolean; fill: number; stream: [number, number] | null; pinMiss: number | null;
};

const version = (process.argv[2] ?? 'v2') as 'v1' | 'v2';
const N = 720;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const clamp = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b);
const fwd = (yaw: number): V3 => [Math.cos(yaw), 0, Math.sin(yaw)];

// ── adapters ────────────────────────────────────────────────────────────────
const L = version === 'v1' ? v1Layout : layout;
function frameV2(frame: number): Frame {
  const t = time.timeOf(frame), p = time.poseAt(t), j = rigM.rig(p), c = time.cupAt(t);
  const prev = time.cupAt(time.timeOf(Math.max(frame - 1, 0)));
  const handoff = frame > 0 && c.held !== prev.held ? len(sub(j.handL.palm, time.gripPalm((c.held ? prev : c).rest, (c.held ? prev : c).restYaw))) : null;
  let pinMiss: number | null = null;
  for (const pin of time.PINS) if (t >= pin.t0 && t <= pin.t1) pinMiss = Math.max(pinMiss ?? 0, len(sub(pin.hand === 'R' ? j.handR.palm : j.handL.palm, pin.at)));
  return {
    t, pelvis: p.pelvis, yaw: p.yaw, standing: p.pelvis[1] > 0.75, seated: p.pelvis[1] < 0.7,
    body: rigM.bodyCapsules(p, j), hands: rigM.handCapsules(j), palmL: j.handL.palm, palmR: j.handR.palm,
    feet: [{ ankle: j.legL.end, target: j.ankleL, yaw: p.footYawL }, { ankle: j.legR.end, target: j.ankleR, yaw: p.footYawR }],
    tips: [j.handL, j.handR].map(h => ({ bottom: h.tip[1] - rigM.BODY.fingerR, at: h.tip })), typingFull: time.typingWeight(t) >= 0.999,
    chair: p.chair, cupHeld: c.held, cupAtHome: !c.held && c.rest === layout.CUP_HOME, cupHome: layout.CUP_HOME, handoffMiss: handoff,
    walking: (t > 354 && t < 418) || (t > 544 && t < 606), fill: p.fill, stream: time.streamAt(t), pinMiss,
  };
}
function frameV1(frame: number): Frame {
  const t = v1Time.timeOf(frame), p = v1Time.poseAt(t), j = v1Rig.rig(p), c = v1Time.cupAt(t);
  const prev = v1Time.cupAt(v1Time.timeOf(Math.max(frame - 1, 0)));
  const handoff = frame > 0 && c.held !== prev.held ? len(sub(j.armL.end, add((c.held ? prev.bottom : c.bottom)!, [0, v1Layout.CUP_GRIP, 0]))) : null;
  const body: Cap[] = [
    ['torso', p.pelvis, j.chest, 0.16], ['pelvis', p.pelvis, p.pelvis, 0.14], ['neck', j.chest, j.neck, 0.056], ['head', j.head, j.head, 0.14],
    ['upper arm L', j.shoulderL, j.armL.mid, 0.064], ['upper arm R', j.shoulderR, j.armR.mid, 0.064],
    ['forearm L', j.armL.mid, j.armL.end, 0.056], ['forearm R', j.armR.mid, j.armR.end, 0.056],
    ['thigh L', j.hipL, j.legL.mid, 0.085], ['thigh R', j.hipR, j.legR.mid, 0.085], ['shin L', j.legL.mid, j.legL.end, 0.072], ['shin R', j.legR.mid, j.legR.end, 0.072],
  ];
  const hr = 0.052 * 0.85;
  return {
    t, pelvis: p.pelvis, yaw: p.yaw, standing: p.pelvis[1] > 0.75, seated: p.pelvis[1] < 0.66,
    body, hands: [['palm L', j.armL.end, j.armL.end, hr], ['palm R', j.armR.end, j.armR.end, hr]], palmL: j.armL.end, palmR: j.armR.end,
    feet: [{ ankle: j.legL.end, target: add(p.footL, [0, 0.03 + p.liftL, 0]), yaw: p.yaw }, { ankle: j.legR.end, target: add(p.footR, [0, 0.03 + p.liftR, 0]), yaw: p.yaw }],
    tips: [j.armL.end, j.armR.end].map(h => ({ bottom: h[1] - hr, at: h })), typingFull: t <= 228 || t >= 716,
    chair: p.chair, cupHeld: c.held, cupAtHome: !c.held && c.bottom === v1Layout.CUP_HOME, cupHome: v1Layout.CUP_HOME, handoffMiss: handoff,
    walking: (t > 360 && t < 450) || (t > 540 && t < 616), fill: p.fill, stream: null, pinMiss: null,
  };
}
const frames = Array.from({ length: N }, (_, f) => (version === 'v1' ? frameV1 : frameV2)(f));

// ── geometry ────────────────────────────────────────────────────────────────
const DESK = L.DESK, CAB = L.CABINET, SEAT_TOP = L.SEAT_TOP;
const machine = version === 'v1' ? v1Layout.MACHINE : layout.MACHINE;
const STATIC: Box[] = [
  { name: 'desk top', min: [DESK.x0 - 0.02, DESK.top - DESK.thickness, DESK.z0], max: [DESK.x1 + 0.02, DESK.top, DESK.z1] },
  { name: 'desk pedestal', min: [DESK.x0, 0, DESK.z1 - 0.49], max: [DESK.x1 - 0.01, DESK.top, DESK.z1] },
  { name: 'desk end panel', min: [DESK.x0, 0, DESK.z0 + 0.02], max: [DESK.x1 - 0.03, DESK.top, DESK.z0 + 0.08] },
  { name: 'pc+crt', min: [-1.75, DESK.top, -0.36], max: [-1.17, DESK.top + 0.64, 0.2] },
  { name: 'keyboard', min: [-1.095, DESK.top, -0.35], max: [-0.905, DESK.top + 0.035, 0.17] },
  { name: 'books', min: [-1.53, DESK.top, 0.52], max: [-1.18, DESK.top + 0.28, 0.8] },
  { name: 'cabinet', min: [CAB.x0 - 0.025, 0, CAB.z0 - 0.025], max: [CAB.x1 + 0.025, CAB.top, CAB.z1 + 0.025] },
  { name: 'machine tray', min: [machine.x - 0.16, CAB.top, machine.z - 0.13], max: [machine.x + 0.16, CAB.top + 0.04, machine.z + 0.19] },
  { name: 'machine column', min: [machine.x - 0.16, CAB.top, machine.z - 0.135], max: [machine.x + 0.16, CAB.top + 0.44, machine.z + 0.015] },
  { name: 'machine head', min: [machine.x - 0.16, CAB.top + 0.32, machine.z - 0.13], max: [machine.x + 0.16, CAB.top + 0.45, machine.z + 0.17] },
];
/** Signed penetration of a sphere into a box (>0 means overlap; <0 is the clearance). */
const pen = (p: V3, r: number, b: { min: V3; max: V3 }) => {
  const q = [0, 1, 2].map(i => Math.max(b.min[i] - p[i], 0, p[i] - b.max[i]));
  const outside = Math.hypot(q[0], q[1], q[2]);
  if (outside > 0) return r - outside;
  return r + Math.min(...[0, 1, 2].map(i => Math.min(p[i] - b.min[i], b.max[i] - p[i])));
};
const ptSeg = (p: V3, a: V3, b: V3) => { const ab = sub(b, a); const k = clamp(dot(sub(p, a), ab) / Math.max(dot(ab, ab), 1e-12), 0, 1); return len(sub(p, add(a, scale(ab, k)))); };
// Chair in its own frame (+x towards the backrest). v1 tilted the backrest top forward (+0.12), v2 tilts it back (−0.12).
const BACK_TILT = version === 'v1' ? 0.12 : -0.12;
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
frames.forEach((F, f) => {
  for (const [name, a, b, r] of [...F.body, ...F.hands]) for (const s of samples(a, b)) {
    for (const box of STATIC) {
      if ((name.startsWith('palm') || name.startsWith('finger') || name.startsWith('forearm')) && box.name === 'keyboard') continue; // typing contact
      const d = pen(s, r, box); if (d > TOL) note(`${name} × ${box.name}`, f, d);
    }
    for (const box of CHAIR_LOCAL) {
      if (F.seated && ['torso', 'pelvis'].includes(name) && box.name === 'chair seat') continue;
      if (F.seated && name.startsWith('thigh') && box.name === 'chair seat') continue;
      const d = box.pen(toChair(F.chair, s), r); if (d > TOL) note(`${name} × ${box.name}`, f, d);
    }
  }
});

// ── 2. feet: planted feet must not slide; legs must reach their targets ─────
const GROUND_ANKLE = 0.075, GROUND_TOL = 0.005;
let maxSlide = 0, slideFrames = 0, slideTotal = 0, maxShort = 0, shortFrames = 0;
const slideAt: number[] = [];
for (let f = 0; f < N; f++) {
  const A = frames[f], Bn = frames[(f + 1) % N];
  for (let i = 0; i < 2; i++) {
    const a = A.feet[i], b = Bn.feet[i];
    const short = len(sub(a.target, a.ankle)); maxShort = Math.max(maxShort, short); if (short > 0.003) shortFrames++;
    if (a.ankle[1] <= GROUND_ANKLE + GROUND_TOL && b.ankle[1] <= GROUND_ANKLE + GROUND_TOL) {
      const toeA = add(a.ankle, scale(fwd(a.yaw), 0.15)), toeB = add(b.ankle, scale(fwd(b.yaw), 0.15));
      const d = Math.max(Math.hypot(b.ankle[0] - a.ankle[0], b.ankle[2] - a.ankle[2]), Math.hypot(toeB[0] - toeA[0], toeB[2] - toeA[2]));
      maxSlide = Math.max(maxSlide, d); slideTotal += d; if (d > 0.001) { slideFrames++; slideAt.push(f); }
    }
  }
}

// ── 3. fingertips on the keys while typing ──────────────────────────────────
const keyTop = DESK.top + 0.034 + 0.008;
const tipD: number[] = []; let tipsOffKeys = 0;
for (const F of frames) if (F.typingFull && F.tips) for (const tp of F.tips) {
  tipD.push(tp.bottom - keyTop);
  if (tp.at[0] < -1.075 || tp.at[0] > -0.93 || tp.at[2] < -0.326 || tp.at[2] > 0.146) tipsOffKeys++;
}
const mm = (x: number) => (x * 1000).toFixed(1);

// ── 4. occlusion of keyboard and resting cup by the body, seen from the camera ──
const CAM = (() => { const d: V3 = [10.1, 7.05, 10.1]; return scale(d, 1 / len(d)); })();
const keySamples: V3[] = []; for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) keySamples.push([-1.06 + row * 0.038, keyTop, -0.31 + col * 0.04]);
const cupSamples = (home: V3): V3[] => { const out: V3[] = []; for (const h of [0.015, 0.05, 0.09]) for (const a of [-1.2, -0.4, 0.4, 1.2]) { const az = Math.PI / 4 + a; out.push([home[0] + 0.056 * Math.cos(az), home[1] + h, home[2] + 0.056 * Math.sin(az)]); } out.push([home[0], home[1] + 0.105, home[2]]); return out; };
const OCCLUDERS = new Set(['torso', 'pelvis', 'neck', 'head', 'upper arm L', 'upper arm R', 'thigh L', 'thigh R', 'shin L', 'shin R']);
const hiddenFrac = (F: Frame, pts: V3[]) => pts.filter(p => F.body.some(([n, a, b, r]) => OCCLUDERS.has(n) && segDist(add(p, scale(CAM, 0.02)), add(p, scale(CAM, 6)), a, b) < r)).length / pts.length;
const occ = { kbStand: 0, kbSeat: 0, cupStand: 0, cupSeat: 0, kbStandRun: 0, cupStandRun: 0 };
let run = 0, runC = 0; const kbStandFrames: number[] = [];
for (const F of frames) {
  const kb = hiddenFrac(F, keySamples) >= 0.5;
  const cup = F.cupAtHome && hiddenFrac(F, cupSamples(F.cupHome)) >= 0.5;
  if (kb) { if (F.standing) { occ.kbStand++; kbStandFrames.push(frames.indexOf(F)); } else occ.kbSeat++; }
  if (cup) { if (F.standing) occ.cupStand++; else occ.cupSeat++; }
  run = kb && F.standing ? run + 1 : 0; occ.kbStandRun = Math.max(occ.kbStandRun, run);
  runC = cup && F.standing ? runC + 1 : 0; occ.cupStandRun = Math.max(occ.cupStandRun, runC);
}

// ── 5. chair moves only when pushed or pulled ───────────────────────────────
let chairMoves = 0, chairNoContact = 0; const noContactAt: number[] = [];
for (let f = 0; f < N; f++) {
  const A = frames[f], Bn = frames[(f + 1) % N];
  const moved = Math.hypot(Bn.chair.x - A.chair.x, Bn.chair.z - A.chair.z) > 0.0005 || Math.abs(Bn.chair.yaw - A.chair.yaw) > 0.002;
  if (!moved) continue;
  chairMoves++;
  const sat = A.seated && Math.hypot(A.pelvis[0] - A.chair.x, A.pelvis[2] - A.chair.z) < 0.15;
  const handTouch = [A.palmL, A.palmR].some(h => CHAIR_LOCAL.some(b => b.pen(toChair(A.chair, h), 0.048) > -0.03));
  if (!sat && !handTouch) { chairNoContact++; noContactAt.push(f); }
}

// ── 6. walking path clearance ───────────────────────────────────────────────
const clear = { pelvisChair: Infinity, chairSurface: Infinity, cabinet: Infinity, desk: Infinity };
const where = { chairSurface: '', cabinet: '', desk: '' };
const upd = (k: 'chairSurface' | 'cabinet' | 'desk', d: number, label: string) => { if (d < clear[k]) { clear[k] = d; where[k] = label; } };
frames.forEach((F, f) => { if (!F.walking) return;
  clear.pelvisChair = Math.min(clear.pelvisChair, Math.hypot(F.pelvis[0] - F.chair.x, F.pelvis[2] - F.chair.z) - 0.5);
  for (const [name, a, b, r] of F.body) for (const s of samples(a, b, 6)) {
    if (name.startsWith('forearm')) continue;
    for (const box of CHAIR_LOCAL) upd('chairSurface', -box.pen(toChair(F.chair, s), r), `${name} f${f}`);
    upd('cabinet', -pen(s, r, STATIC[6]), `${name} f${f}`);
    upd('desk', Math.min(-pen(s, r, STATIC[0]), -pen(s, r, STATIC[2])), `${name} f${f}`);
  }
});

// ── 7. cup hand-offs, pins, stream ──────────────────────────────────────────
const handoffs = frames.map((F, f) => [f, F.handoffMiss] as const).filter(([, m]) => m !== null);
const pinMiss = Math.max(0, ...frames.map(F => F.pinMiss ?? 0));
let fillWithoutStream = 0; const streamFrames = frames.map((F, f) => [f, F.stream] as const).filter(([, s]) => s);
for (let f = 0; f < N - 1; f++) if (frames[f + 1].fill > frames[f].fill + 1e-6 && !(frames[f].stream || frames[f + 1].stream)) fillWithoutStream++;

// ── 8. loop closure ─────────────────────────────────────────────────────────
const a0 = version === 'v1' ? v1Time.poseAt(v1Time.timeOf(0)) : time.poseAt(time.timeOf(0));
const a1 = version === 'v1' ? v1Time.poseAt(v1Time.timeOf(N - 1)) : time.poseAt(time.timeOf(N - 1));
const flat = (o: unknown): number[] => typeof o === 'number' ? [o] : Array.isArray(o) ? o.flatMap(flat) : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : [];
const loopDiff = Math.max(...flat(a0).map((x, i) => Math.abs(x - flat(a1)[i])));

// ── report ──────────────────────────────────────────────────────────────────
const cm = (x: number) => (x * 100).toFixed(1);
console.log(`== ${version} ==`);
console.log(`[penetration > ${TOL * 100} cm] ${issues.size ? '' : 'none'}`);
for (const [k, e] of [...issues].sort()) { const fr = [...e.frames]; console.log(`  ${k}: ${fr.length} frames (${fr[0]}–${fr.at(-1)}), worst ${cm(e.worst)} cm`); }
console.log(`[feet] planted-foot slide: max ${mm(maxSlide)} mm/frame (${cm(maxSlide * 30)} cm/s), ${slideFrames} foot-frames > 1 mm, total ${cm(slideTotal)} cm`);
if (slideAt.length) console.log(`  sliding frames: ${slideAt.slice(0, 12).join(', ')}${slideAt.length > 12 ? ' …' : ''}`);
console.log(`[feet] leg reach shortfall: max ${mm(maxShort)} mm, ${shortFrames} foot-frames > 3 mm`);
console.log(`[fingertips] typing frames ${tipD.length / 2}: tip-to-key min ${mm(Math.min(...tipD))} / mean ${mm(tipD.reduce((s, x) => s + x, 0) / tipD.length)} / max ${mm(Math.max(...tipD))} mm; ≤1 mm in ${(100 * tipD.filter(x => x <= 0.001).length / tipD.length).toFixed(0)}% of samples; off the key area: ${tipsOffKeys}`);
console.log(`[occlusion ≥50% by body] keyboard: standing ${occ.kbStand} fr (${(occ.kbStand / 30).toFixed(2)} s, longest ${occ.kbStandRun}), seated ${occ.kbSeat} fr; cup on desk: standing ${occ.cupStand} fr (${(occ.cupStand / 30).toFixed(2)} s, longest ${occ.cupStandRun}), seated ${occ.cupSeat} fr`);
if (kbStandFrames.length) console.log(`  keyboard covered while standing at frames: ${kbStandFrames.join(', ')}`);
console.log(`[chair] moving frames ${chairMoves}, without hand/body contact ${chairNoContact}${noContactAt.length ? ` (${noContactAt[0]}–${noContactAt.at(-1)})` : ''}`);
console.log(`[path] walking: pelvis-to-chair-centre − 0.5 m: ${cm(clear.pelvisChair)} cm; body-surface clearance: chair ${cm(clear.chairSurface)} cm (${where.chairSurface}), cabinet ${cm(clear.cabinet)} cm (${where.cabinet}), desk ${cm(clear.desk)} cm (${where.desk})`);
console.log(`[cup] hand-offs: ${handoffs.map(([f, m]) => `f${f} ${mm(m!)} mm`).join(', ')}`);
if (version === 'v2') {
  console.log(`[pins] max palm miss while pinned: ${mm(pinMiss)} mm`);
  console.log(`[stream] visible frames ${streamFrames.length} (${streamFrames[0]?.[0]}–${streamFrames.at(-1)?.[0]}); fill rising without stream: ${fillWithoutStream} frames`);
}
console.log(`[loop] max pose difference frame 0 vs ${N - 1}: ${loopDiff}`);
