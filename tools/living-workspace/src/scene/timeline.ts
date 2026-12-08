import { Easing, interpolate } from 'remotion';
import { CHAIR_BACK, CHAIR_IN, CUP_GRIP, CUP_H, CUP_HOME, CUP_REACH, CUP_TRAY, DESK, KEYBOARD, MACHINE, SPOUT, CABINET, type ChairPose } from './layout';
import { BODY, FOOT_Y, rig, type Pose } from './rig';
import { add, angleDelta, clamp01, forward, len, lerp, lerp3, local, right, scale, sub, v, type V3 } from './vec';

export type { Pose };
export const FPS = 30;
export const LOOP_FRAMES = 720;

/** Default key-to-key easing: a clear slow-in/slow-out, between sine and cubic. */
const ease = Easing.bezier(0.45, 0, 0.55, 1);
const easeSine = Easing.inOut(Easing.sin);
const easeOut = Easing.out(Easing.cubic);
const easeIn = Easing.in(Easing.quad);
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const smoother = (x: number) => { const k = clamp01(x); return k * k * k * (k * (6 * k - 15) + 10); };
const periodic = (t: number, period: number, offset = 0) => Math.sin((2 * Math.PI * t) / period + offset);

// ── Places and facings ───────────────────────────────────────────────────────
/** v3 legs are shorter: standing pelvis height with a slight knee bend. */
const STAND_Y = 0.855;
const SIT_Y = 0.58;
/** Pelvis sitting on a chair, over the column. */
const seatAt = (c: ChairPose): V3 => [c.x, SIT_Y, c.z];
const THETA_SIT = Math.PI;
const THETA_BACK = Math.PI - CHAIR_BACK.yaw;
/** Standing spot after rising: right of the keyboard, so the body does not cover it from the camera. */
const S1: V3 = v(-0.6, STAND_Y, -0.22);
const THETA_S1 = Math.PI - 0.1;
/** Seated on the rolled-back chair and turned a little to the left, toward the cup on the desk. */
const THETA_DESK = Math.PI - 0.24;
/** In front of the machine, a little to its right, so the left hand reaches the tray and the cup stays in view. */
const COFFEE: V3 = v(MACHINE.x + 0.04, STAND_Y, -0.93);
const THETA_COFFEE = (3 * Math.PI) / 2;
export const CUP_REST_YAW = { home: THETA_DESK, tray: THETA_COFFEE };

// ── Hands ────────────────────────────────────────────────────────────────────
const TIP_REST = { l: v(-1.0, KEYBOARD.keyTop + BODY.fingerR, 0.03), r: v(-1.0, KEYBOARD.keyTop + BODY.fingerR, -0.17) };
const palmFromTip = (tip: V3): V3 => add(tip, v(0.062, 0.034, 0));
const PALM_TYPE = { l: palmFromTip(TIP_REST.l), r: palmFromTip(TIP_REST.r) };
/** Left palm holding the handle of a cup whose bottom is at `cup`, approached from facing `yaw` (palm on the figure's left). */
export const gripPalm = (cup: V3, yaw: number): V3 => add(add(cup, v(0, CUP_GRIP, 0)), scale(right(yaw), -CUP_REACH));
const carry = (p: V3, yaw: number): V3 => local(p, yaw, 0.24, p[1] > 0.75 ? 0.19 : 0.22, -0.1);
const hang = (p: V3, yaw: number, side: number): V3 => local(p, yaw, 0.05, -0.08, 0.215 * side);
const onThigh = (p: V3, yaw: number, side: number): V3 => local([p[0], 0.672, p[2]], yaw, 0.2, 0, 0.1 * side);
/** Left palm on the front edge of the desk, left of the keyboard: the side the camera sees. */
const DESK_EDGE_L: V3 = v(-0.872, DESK.top + 0.024, 0.21);
const BUTTON_PALM: V3 = v(MACHINE.x + 0.06, CABINET.top + 0.37, MACHINE.z + 0.27);

// ── Key poses (feet are solved separately from the step plan) ────────────────
const P = (o: Partial<Pose>): Pose => ({
  pelvis: seatAt(CHAIR_IN), yaw: THETA_SIT, lean: 0.28, headPitch: -0.22, headYaw: 0,
  handL: PALM_TYPE.l, handR: PALM_TYPE.r, tipL: TIP_REST.l, tipR: TIP_REST.r, typeW: 0, curlL: 0.2, curlR: 0.2, gripL: 0, gripR: 0,
  footL: v(0, 0, 0), footR: v(0, 0, 0), liftL: 0, liftR: 0, footYawL: 0, footYawR: 0, pitchL: 0, pitchR: 0,
  chair: CHAIR_IN, cupTilt: 0, fill: 0.6, tapL: [0, 0, 0, 0], tapR: [0, 0, 0, 0], flatL: 0, flatR: 0, ...o,
});
const SEAT_IN = seatAt(CHAIR_IN), SEAT_BACK = seatAt(CHAIR_BACK);
const TYPING = P({});
const GLANCE = P({ headYaw: 1.05, headPitch: -0.06 });
const thinkBase = P({ lean: 0.06, headPitch: -0.3, headYaw: 0.5, handL: onThigh(SEAT_IN, THETA_SIT, -1), curlL: 0.4 });
const chin = (() => { const j = rig(thinkBase); return add(add(j.head, scale(j.f, 0.1)), v(0, -0.15, 0)); })();
const THINK = { ...thinkBase, handR: chin, curlR: 0.7 };
const THINK_2 = { ...THINK, headYaw: 0.42, headPitch: -0.24 };
// 03 push back from the desk edge with the left hand, lean in for the cup, sit back (anticipation), rise
const PREP = P({ lean: 0.3, headPitch: -0.02, headYaw: 0.3, handL: add(DESK_EDGE_L, v(0.05, 0.07, 0)), handR: onThigh(SEAT_IN, THETA_SIT, 1), curlL: 0.15, curlR: 0.4, flatL: 0.6 });
const PUSH = P({ lean: 0.42, headPitch: 0.04, headYaw: 0.32, handL: DESK_EDGE_L, handR: onThigh(SEAT_IN, THETA_SIT, 1), curlL: 0, curlR: 0.4, flatL: 1 });
const PUSHED = P({ pelvis: SEAT_BACK, yaw: THETA_BACK, chair: CHAIR_BACK, lean: 0.56, headPitch: 0.1, headYaw: 0.25, handL: DESK_EDGE_L, handR: onThigh(SEAT_BACK, THETA_BACK, 1), curlL: 0, curlR: 0.4, flatL: 1 });
const REACH_P = add(SEAT_BACK, v(-0.13, 0, 0.05)); // scoots forward to the front of the seat
const REACH = P({ pelvis: REACH_P, yaw: THETA_DESK, chair: CHAIR_BACK, lean: 0.62, headPitch: 0.22, headYaw: 0.05, handL: gripPalm(CUP_HOME, THETA_DESK), handR: onThigh(REACH_P, THETA_DESK, 1), curlL: 0.45, gripL: 1, curlR: 0.4 });
const REACH_PREP = { ...REACH, lean: 0.52, handL: add(gripPalm(CUP_HOME, THETA_DESK), v(0.04, 0.07, 0)), gripL: 0.8, curlL: 0.3 };
const SAT_BACK = P({ pelvis: SEAT_BACK, yaw: THETA_BACK, chair: CHAIR_BACK, lean: 0.08, headPitch: -0.06, headYaw: 0.05, handL: carry(SEAT_BACK, THETA_BACK), handR: onThigh(SEAT_BACK, THETA_BACK, 1), curlL: 0.45, gripL: 1, curlR: 0.4 });
const RISE_PREP = { ...SAT_BACK, lean: 0.58, headPitch: 0.16, handR: add(onThigh(SEAT_BACK, THETA_BACK, 1), v(-0.04, 0, 0)) };
const RISE_MID_P = v(-0.45, 0.72, -0.1);
const RISE_MID = P({ ...SAT_BACK, pelvis: RISE_MID_P, yaw: THETA_S1, lean: 0.46, headPitch: 0.1, handL: carry(RISE_MID_P, THETA_S1), handR: hang(RISE_MID_P, THETA_S1, 1) });
const standing = (p: V3, yaw: number, o: Partial<Pose> = {}): Pose => P({ pelvis: p, yaw, lean: 0.05, headPitch: -0.04, handL: carry(p, yaw), handR: hang(p, yaw, 1), chair: CHAIR_BACK, curlL: 0.45, gripL: 1, curlR: 0.25, ...o });
const STAND1 = standing(S1, THETA_S1);
const AT_COFFEE = standing(COFFEE, THETA_COFFEE);
const TRAY_REACH = { ...AT_COFFEE, lean: 0.5, headPitch: 0.2, handL: gripPalm(CUP_TRAY, THETA_COFFEE), curlL: 0.2 };
/** Waiting for the pour with the left hand resting flat on the front of the cabinet top. */
const WATCH = { ...AT_COFFEE, lean: 0.14, headPitch: 0.28, headYaw: 0.05, handL: v(COFFEE[0] - 0.22, CABINET.top + 0.018, CABINET.z1 + 0.05), curlL: 0, gripL: 0, flatL: 1 };
const sipPalm = (lean: number, headPitch: number): V3 => {
  const j = rig({ ...AT_COFFEE, lean, headPitch });
  const mouth = add(add(j.head, scale(j.f, BODY.headR * 0.95)), v(0, -0.05, 0));
  const top = add(add(mouth, scale(j.f, 0.075)), v(0, -0.01, 0));
  return gripPalm(add(top, v(0, -CUP_H, 0)), AT_COFFEE.yaw);
};
const SIP_A = { ...AT_COFFEE, lean: -0.02, headPitch: -0.12, handL: sipPalm(-0.02, -0.12), cupTilt: 0.35 };
const SIP_B = { ...AT_COFFEE, lean: -0.03, headPitch: -0.16, handL: sipPalm(-0.03, -0.16), cupTilt: 0.5 };
const LOOK_OUT = { ...AT_COFFEE, headYaw: -0.85, headPitch: 0.02 };
// 06 sit down onto the rolled-back chair, lean in and put the cup down
const SIT_MID = { ...RISE_MID, headPitch: 0.06, lean: 0.42 };
const SAT_BACK_RET = { ...SAT_BACK, lean: 0.22, headPitch: -0.02 };
const PUT_PREP = { ...REACH_PREP };
const PUT = { ...REACH };
// 07 pull the chair in with the left hand on the desk edge, then type
const PULL_PREP = { ...SAT_BACK, lean: 0.56, headPitch: 0.08, headYaw: 0.22, handL: DESK_EDGE_L, curlL: 0, gripL: 0, flatL: 1 };
const PULLED = P({ lean: 0.34, headPitch: -0.04, headYaw: 0.18, handL: DESK_EDGE_L, handR: onThigh(SEAT_IN, THETA_SIT, 1), curlL: 0, curlR: 0.4, flatL: 1 });
const TO_KEYS = P({ lean: 0.27, headPitch: -0.14, handL: add(PALM_TYPE.l, v(0.07, 0.05, 0.03)), handR: add(PALM_TYPE.r, v(0.07, 0.05, -0.02)), curlL: 0.3, curlR: 0.3 });

type Key = [number, Pose, ((k: number) => number)?];
const KEYS: Key[] = [
  // 01 Code (0–8 s): typing; a glance to the left shows the profile.
  [0, TYPING], [128, TYPING], [140, GLANCE, easeSine], [168, GLANCE], [182, TYPING, easeSine], [232, TYPING],
  // 02 Think (8–10 s): lean back, hand to the chin, look up and away.
  [262, THINK], [288, THINK_2],
  // 03 Stand (10–12 s): left hand pushes off the desk edge (chair rolls back), lean in for the cup, sit back, lean in, rise.
  [298, PREP], [304, PUSH], [316, PUSHED], [322, REACH_PREP], [328, REACH, easeOut], [331, REACH], [340, SAT_BACK], [347, RISE_PREP], [354, RISE_MID], [362, STAND1, easeOut],
  // 04 Coffee (12–16 s): walk 362–418; cup onto the tray, press, watch the pour, take the cup.
  [418, AT_COFFEE], [426, TRAY_REACH], [430, TRAY_REACH], [438, { ...WATCH, lean: 0.2, headPitch: 0.15 }], [452, WATCH], [470, { ...WATCH, headYaw: -0.05 }],
  [478, TRAY_REACH], [482, TRAY_REACH], [494, AT_COFFEE],
  // 05 Pause (16–18 s): sip, then look out over the room.
  [506, SIP_A], [518, SIP_B], [528, { ...AT_COFFEE, headYaw: -0.3 }], [536, LOOK_OUT], [544, LOOK_OUT],
  // 06 Return (18–21 s): walk 544–598, sit down, lean in and put the cup down.
  [598, STAND1], [608, SIT_MID], [618, SAT_BACK_RET], [626, PUT_PREP], [633, PUT, easeOut], [636, PUT],
  // 07 Resume (21–24 s): pull the chair in with the left hand on the desk edge, hands to the keys, type.
  [646, PULL_PREP], [664, PULLED], [680, TO_KEYS], [698, TYPING], [720, TYPING],
];

type Walk = { t0: number; t1: number; ctrl: V3; turn: 1 | -1; ti: number; table?: { s: number[]; p: V3[] } };
/** Walks follow a quadratic Bézier from the start key to the end key, so the path bends around the chair. */
const WALKS: Walk[] = [
  { t0: 362, t1: 418, ctrl: v(-0.66, STAND_Y, -0.85), turn: 1, ti: 24 },  // turn right, along the desk, then across to the machine
  { t0: 544, t1: 598, ctrl: v(-0.66, STAND_Y, -0.85), turn: -1, ti: 30 }, // turn left, back along the same curve
];
const bez = (a: V3, c: V3, b: V3, u: number): V3 => add(add(scale(a, (1 - u) ** 2), scale(c, 2 * u * (1 - u))), scale(b, u * u));
function keyAt(t: number): Pose { return KEYS.find(([k]) => k === t)![1]; }
for (const w of WALKS) {
  const a = keyAt(w.t0).pelvis, b = keyAt(w.t1).pelvis, n = 240;
  const p: V3[] = [], s: number[] = [0];
  for (let i = 0; i <= n; i++) { p.push(bez(a, w.ctrl, b, i / n)); if (i) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); }
  w.table = { s: s.map(x => x / s[n]), p };
}
/** Point at arc-length fraction k, and the travel heading there. */
function along(w: Walk, k: number): { p: V3; heading: number } {
  const { s, p } = w.table!;
  let i = s.findIndex(x => x >= k); if (i <= 0) i = 1;
  const f = (k - s[i - 1]) / Math.max(s[i] - s[i - 1], 1e-9);
  return { p: lerp3(p[i - 1], p[i], clamp01(f)), heading: Math.atan2(p[i][2] - p[i - 1][2], p[i][0] - p[i - 1][0]) };
}
export const HELD: [number, number][] = [[328, 428], [480, 633]];

/** Hands travelling between two points just above the desk lift over it in a small arc (zero at both keys). */
const nearDesk = (p: V3) => (p[1] < DESK.top + 0.13 && p[0] < DESK.x1 + 0.12 && p[0] > DESK.x0)
  || (p[1] < CABINET.top + 0.13 && p[2] < CABINET.z1 + 0.12 && p[0] > CABINET.x0 && p[0] < CABINET.x1);
const arc = (a: V3, b: V3, k: number): V3 => { const q = lerp3(a, b, k); return nearDesk(a) || nearDesk(b) ? [q[0], q[1] + Math.min(0.045, 0.5 * Math.hypot(...sub(b, a))) * Math.sin(Math.PI * k), q[2]] : q; };
const tween = (a: Pose, b: Pose, k: number): Pose => ({
  ...a,
  pelvis: lerp3(a.pelvis, b.pelvis, k), yaw: lerp(a.yaw, b.yaw, k), lean: lerp(a.lean, b.lean, k),
  headPitch: lerp(a.headPitch, b.headPitch, k), headYaw: lerp(a.headYaw, b.headYaw, k),
  handL: arc(a.handL, b.handL, k), handR: arc(a.handR, b.handR, k), curlL: lerp(a.curlL, b.curlL, k), curlR: lerp(a.curlR, b.curlR, k),
  gripL: lerp(a.gripL, b.gripL, k), gripR: lerp(a.gripR, b.gripR, k), flatL: lerp(a.flatL, b.flatL, k), flatR: lerp(a.flatR, b.flatR, k),
  chair: { x: lerp(a.chair.x, b.chair.x, k), z: lerp(a.chair.z, b.chair.z, k), yaw: lerp(a.chair.yaw, b.chair.yaw, k) },
  cupTilt: lerp(a.cupTilt, b.cupTilt, k),
});

/** Trapezoidal speed profile with smoothed corners: accelerate over a, cruise, decelerate over a. */
const trapezoid = (k: number, a = 0.3) => {
  const vmax = 1 / (1 - a);
  if (k <= 0) return 0; if (k >= 1) return 1;
  if (k < a) return (vmax * k * k) / (2 * a);
  if (k < 1 - a) return vmax * (a / 2 + (k - a));
  return 1 - (vmax * (1 - k) ** 2) / (2 * a);
};

function walkBase(t: number, w: Walk): Pose {
  const from = keyAt(w.t0), to = keyAt(w.t1);
  const k = trapezoid((t - w.t0) / (w.t1 - w.t0));
  const { p, heading } = along(w, k);
  // unwrap headings: start in the hinted turn direction, then stay continuous along the curve
  const h0 = along(w, 0).heading, h1 = along(w, 1).heading;
  const start = from.yaw + (w.turn > 0 ? ((h0 - from.yaw) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) : -(((from.yaw - h0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)));
  const unwrap = (h: number) => start + angleDelta(h0, h);
  const travel = unwrap(heading), end = unwrap(h1);
  const TI = w.ti, TO = 20;
  const endTarget = end + angleDelta(end, to.yaw);
  const yaw = travel + (from.yaw - start) * (1 - ease(ramp(t, w.t0, w.t0 + TI))) + (endTarget - end) * ease(ramp(t, w.t1 - TO, w.t1));
  const kin = ease(ramp(t, w.t0, w.t0 + 12)), kout = ease(ramp(t, w.t1 - 12, w.t1));
  // a little more knee bend while walking, eased in and out with the walk: applied as a step, it dropped the whole body
  // 3.8 cm in the first frame of each walk and raised it back in the last (the one-frame pops at 363/418/545/598)
  const q: V3 = [p[0], STAND_Y - 0.038 * kin * (1 - kout), p[2]];
  return { ...from, pelvis: q, yaw, lean: lerp(lerp(from.lean, 0.08, kin), to.lean, kout), headPitch: lerp(lerp(from.headPitch, -0.05, kin), to.headPitch, kout),
    headYaw: lerp(from.headYaw * (1 - kin), to.headYaw, kout), handL: carry(q, yaw), handR: hang(q, yaw, 1), curlL: 0.45, gripL: 1, curlR: 0.25, cupTilt: 0 };
}

/** Key/walk pose without feet, bob, pins or typing. */
function basePose(tt: number): Pose {
  const w = WALKS.find(x => tt > x.t0 && tt < x.t1);
  if (w) return walkBase(tt, w);
  let i = KEYS.findIndex(([k]) => k > tt);
  if (i <= 0) i = KEYS.length - 1;
  const [t0, p0] = KEYS[i - 1], [t1, p1, e] = KEYS[i];
  return tween(p0, p1, t1 === t0 ? 1 : (e ?? ease)((tt - t0) / (t1 - t0)));
}

// ── Feet: every foot movement is a step (lift, carry, plant). A planted foot never moves. ──
type Plant = { p: V3; yaw: number };
type Side = 'L' | 'R';
type Step = { side: Side; t0: number; t1: number; to: Plant; maxLift?: number };
const stance = (p: V3, yaw: number): Record<Side, Plant> => ({
  L: { p: local([p[0], FOOT_Y, p[2]], yaw, 0.02, 0, -0.1), yaw },
  R: { p: local([p[0], FOOT_Y, p[2]], yaw, 0.02, 0, 0.1), yaw },
});
const FEET_TYPE: Record<Side, Plant> = { L: { p: v(-0.86, FOOT_Y, 0.0), yaw: THETA_SIT }, R: { p: v(-0.84, FOOT_Y, -0.2), yaw: THETA_SIT } };
const FEET_S1 = stance(S1, THETA_S1);

/**
 * Steps along a pelvis path, at the given start times (short and quick while the body turns on the spot, longer once
 * it travels). Each foot lands where it will sit under the pelvis at its next mid-stance; the last two land at the
 * final stance.
 */
function walkSteps(tEnd: number, first: Side, starts: number[], swing: number): Step[] {
  return starts.map((s0, k) => {
    const side: Side = (k % 2 === 0) === (first === 'L') ? 'L' : 'R';
    const next = starts[k + 1] ?? tEnd;
    const tau = k >= starts.length - 2 ? tEnd : Math.min(next + swing / 2, tEnd);
    const b = basePose(tau);
    return { side, t0: s0, t1: s0 + swing, to: stance(b.pelvis, b.yaw)[side] };
  });
}
const STEPS: Step[] = [
  // feet come back under the knees while he sits back on the rolled-back chair
  { side: 'L' as Side, t0: 305, t1: 315, to: FEET_S1.L, maxLift: 0.06 }, { side: 'R' as Side, t0: 309, t1: 319, to: FEET_S1.R, maxLift: 0.06 },
  ...walkSteps(418, 'R', [362, 368, 374, 381, 389, 397, 406], 10.5),
  ...walkSteps(598, 'L', [544, 549, 554, 559, 565, 572, 579, 587], 10),
  // after pulling the chair in, feet step forward under the desk again
  { side: 'L' as Side, t0: 648, t1: 658, to: FEET_TYPE.L, maxLift: 0.035 }, { side: 'R' as Side, t0: 652, t1: 662, to: FEET_TYPE.R, maxLift: 0.035 },
].sort((a, b) => a.t0 - b.t0);
export const STEP_PLAN = STEPS;

function footAt(side: Side, t: number) {
  let cur = FEET_TYPE[side];
  for (const s of STEPS) {
    if (s.side !== side) continue;
    if (t >= s.t1) { cur = s.to; continue; }
    if (t > s.t0) {
      const k = (t - s.t0) / (s.t1 - s.t0);
      // lift–swing–land: the foot peels off and sets down with zero vertical speed; it only travels while clear of the floor
      const kh = smoother((k - 0.16) / 0.68);
      const d = Math.hypot(s.to.p[0] - cur.p[0], s.to.p[2] - cur.p[2]);
      const h = Math.min(s.maxLift ?? 0.045, 0.02 + 0.15 * d);
      const lift = h * Math.sin(Math.PI * k) ** 1.5;
      return { p: lerp3(cur.p, s.to.p, kh), yaw: cur.yaw + angleDelta(cur.yaw, s.to.yaw) * kh, lift, pitch: Math.min(1, d / 0.25) * 0.28 * Math.sin(2 * Math.PI * k) * Math.sin(Math.PI * k), k };
    }
    break;
  }
  return { p: cur.p, yaw: cur.yaw, lift: 0, pitch: 0, k: -1 };
}

// ── Hand pins: a hand held on a world point (desk edge, machine button) while the body moves. ──
type Pin = { hand: Side; t0: number; t1: number; at: V3; bin: number; bout: number };
export const PINS: Pin[] = [
  { hand: 'L', t0: 302, t1: 318, at: DESK_EDGE_L, bin: 6, bout: 7 },
  { hand: 'R', t0: 440, t1: 446, at: BUTTON_PALM, bin: 9, bout: 10 },
  { hand: 'L', t0: 648, t1: 664, at: DESK_EDGE_L, bin: 8, bout: 9 },
];
const pinWeight = (t: number, p: Pin) => t < p.t0 - p.bin ? 0 : t < p.t0 ? ease((t - (p.t0 - p.bin)) / p.bin) : t <= p.t1 ? 1 : t < p.t1 + p.bout ? 1 - ease((t - p.t1) / p.bout) : 0;

export const typingWeight = (t: number) => interpolate(t, [0, 228, 244, 686, 702, 720], [1, 1, 0, 0, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

// ── Time warp (v6) ───────────────────────────────────────────────────────────
// Every key, step, pin and cup window above is written in "story" frames. The video plays story time at a varying
// rate: actions that moved too fast for 30 fps (cup lifted at 3.5 m/s, hand flung to the machine button, rising from
// the chair) get more video frames, and the long typing stretches give some back, so the loop stays 720 frames and
// the quiet coding part is shorter. The rate changes smoothly (C¹ warp), so no motion gains a velocity step.
/** [story from, story to, video frames per story frame]; 1 elsewhere. Read with `scripts/pose-jumps.ts`. */
const STRETCH: [number, number, number][] = [
  [-22, 128, 0.5], [182, 232, 0.5],         // typing (wraps over the seam: −22 ≡ 698)
  [236, 262, 1.4],                          // hands off the keys, leaning back to think
  [284, 300, 2.8],                          // hand from the chin to the thigh
  [298, 312, 1.6],                          // v6: pushing the chair back (thin chair legs flashed past pixels at 47 mm/frame)
  [312, 326, 1.65],                         // pushed back, leaning in for the cup
  [326, 345, 2.4],                          // cup lifted off the desk and drawn in
  [345, 362, 1.8],                          // rising from the chair
  [362, 418, 1.1],                          // walk to the machine
  [418, 428, 1.8],                          // cup onto the tray
  [428, 456, 2.1],                          // machine button
  [466, 486, 1.5],                          // cup taken off the tray
  [494, 512, 1.8], [512, 530, 1.7],         // sip: up and down
  [544, 570, 1.7], [570, 598, 1.1],         // walk back: turning on the spot, then along the desk
  [598, 618, 1.2], [618, 632, 2.7],         // sit, cup back onto the desk
  [634, 668, 1.35],                         // hand to the desk edge, pulling the chair in
];
const EDGE = 5;
const step = (a: number, b: number, x: number) => smooth(a, b, x);
function density(s: number): number {
  let k = 1;
  for (const [a, b, f] of STRETCH) for (const o of [-LOOP_FRAMES, 0, LOOP_FRAMES]) {
    const w = step(a + o - EDGE, a + o + EDGE, s) * (1 - step(b + o - EDGE, b + o + EDGE, s));
    k += (f - 1) * w;
  }
  return k;
}
const WARP_RES = 16;
/** Video frame at story time s (cumulative density), sampled every 1/WARP_RES story frame and scaled to the loop. */
const VIDEO: number[] = (() => {
  const n = LOOP_FRAMES * WARP_RES, out = [0];
  for (let i = 1; i <= n; i++) out.push(out[i - 1] + density((i - 0.5) / WARP_RES) / WARP_RES);
  const total = out[n];
  return out.map(x => (x * LOOP_FRAMES) / total);
})();
/** Video frame at story time s. */
export function frameOf(s: number): number {
  const x = Math.min(Math.max(s, 0), LOOP_FRAMES) * WARP_RES, i = Math.min(Math.floor(x), VIDEO.length - 2);
  return VIDEO[i] + (VIDEO[i + 1] - VIDEO[i]) * (x - i);
}
/**
 * Story time at a video frame (one loop = 720 frames). The video holds frames 0…719; frame 720 ≡ frame 0, so the loop
 * has no held frame at the seam.
 */
export function timeOf(frame: number): number {
  const f = Math.min(Math.max(frame, 0), LOOP_FRAMES);
  let lo = 0, hi = VIDEO.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (VIDEO[mid] <= f) lo = mid; else hi = mid; }
  return (lo + (f - VIDEO[lo]) / Math.max(VIDEO[hi] - VIDEO[lo], 1e-12)) / WARP_RES;
}

export function fillAt(t: number) {
  return interpolate(t, [450, 476, 506, 520], [0.6, 0.92, 0.92, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeSine });
}
/** Coffee stream from the spout into the cup on the tray: [top y, bottom y], or null. */
export function streamAt(t: number): [number, number] | null {
  const surface = CUP_TRAY[1] + CUP_H * Math.min(fillAt(t), 0.95);
  const top = SPOUT[1];
  if (t < 446 || t > 476) return null;
  if (t < 450) return [top, lerp(top, surface, easeIn((t - 446) / 4))];
  if (t <= 472) return [top, surface];
  return [lerp(top, surface, easeIn((t - 472) / 4)), surface];
}

/** Base pose plus feet and the standing weight shift / arm swing: the "intended" motion before follow-through. */
function intended(tt: number): Pose {
  let pose = basePose(tt);
  const fl = footAt('L', tt), fr = footAt('R', tt);
  pose = { ...pose, footL: fl.p, footR: fr.p, liftL: fl.lift, liftR: fr.lift, footYawL: fl.yaw, footYawR: fr.yaw, pitchL: fl.pitch, pitchR: fr.pitch };
  // standing: the pelvis rises over the stance leg and shifts its weight onto it; the free arm swings against the legs
  const standW = clamp01((pose.pelvis[1] - 0.72) / 0.08);
  if (standW > 0) {
    const r = right(pose.yaw), f = forward(pose.yaw);
    let p = pose.pelvis;
    for (const [s, sign] of [[fl, 1], [fr, -1]] as const) if (s.k >= 0) {
      const a = Math.sin(Math.PI * s.k);
      p = add(add(p, v(0, 0.014 * a * standW, 0)), scale(r, sign * 0.02 * a * standW));
    }
    const offR = (pose.footR[0] - p[0]) * f[0] + (pose.footR[2] - p[2]) * f[2];
    const offL = (pose.footL[0] - p[0]) * f[0] + (pose.footL[2] - p[2]) * f[2];
    pose = { ...pose, pelvis: p, handR: add(add(pose.handR, scale(f, -0.55 * offR * standW)), v(0, 0.1 * Math.max(0, offL) * standW, 0)) };
  }
  return pose;
}

// ── Follow-through: damped springs chase the intended head, lean and free right hand. Simulated over three
// loops and sampled from the last, so the result is periodic (frame 0 = last frame) up to ~1e-9. ──
const SIM_DT = 0.5;
type Chan = { w: number; z: number };
const CH: Chan[] = [
  { w: (2 * Math.PI) / 20, z: 0.62 },                                                         // lean
  { w: (2 * Math.PI) / 15, z: 0.5 }, { w: (2 * Math.PI) / 15, z: 0.5 },                      // head pitch, yaw
  { w: (2 * Math.PI) / 11, z: 0.5 }, { w: (2 * Math.PI) / 11, z: 0.5 }, { w: (2 * Math.PI) / 11, z: 0.5 }, // right hand
];
const channels = (p: Pose) => [p.lean, p.headPitch, p.headYaw, p.handR[0], p.handR[1], p.handR[2]];
const FOLLOW: number[][] = (() => {
  const n = LOOP_FRAMES / SIM_DT;
  const target = Array.from({ length: n + 1 }, (_, i) => channels(intended(i * SIM_DT)));
  const x = [...target[0]], vel = target[0].map(() => 0);
  const out: number[][] = new Array(n + 1);
  for (let loop = 0; loop < 3; loop++) for (let i = 0; i < n; i++) {
    if (loop === 2) out[i] = x.map((q, c) => q - target[i][c]);
    for (let sub = 0; sub < 4; sub++) {
      const h = SIM_DT / 4, k = (sub + 0.5) / 4, tg = target[i].map((a, c) => a + (target[i + 1][c] - a) * k);
      for (let c = 0; c < x.length; c++) { const { w, z } = CH[c]; vel[c] += h * (w * w * (tg[c] - x[c]) - 2 * z * w * vel[c]); x[c] += h * vel[c]; }
    }
  }
  out[n] = out[0];
  return out;
})();
const followAt = (t: number) => {
  const x = clamp01(t / LOOP_FRAMES) * (FOLLOW.length - 1), i = Math.min(Math.floor(x), FOLLOW.length - 2), k = x - i;
  return FOLLOW[i].map((a, c) => a + (FOLLOW[i + 1][c] - a) * k);
};

export function poseAt(t: number): Pose {
  const tt = Math.min(Math.max(t, 0), LOOP_FRAMES);
  let pose = intended(tt);
  // rhythmic detail (typing, breathing) runs on the video clock, so the time warp does not speed it up or slow it down
  const clk = frameOf(tt);
  const typing = typingWeight(tt);
  // follow-through (the right hand only while it is free: not typing, not pinned)
  const d = followAt(tt);
  const pinnedR = Math.max(0, ...PINS.filter(p => p.hand === 'R').map(p => pinWeight(tt, p)));
  const freeR = (1 - typing) * (1 - pinnedR);
  const lag: V3 = [d[3], d[4], d[5]], lagLen = len(lag), lagMax = 0.05; // the free hand trails by at most 5 cm
  pose = { ...pose, lean: pose.lean + d[0], headPitch: pose.headPitch + d[1], headYaw: pose.headYaw + d[2], handR: add(pose.handR, scale(lag, (freeR * lagMax * Math.tanh(lagLen / lagMax)) / Math.max(lagLen, 1e-9))) };
  // pins
  for (const pin of PINS) {
    const w = pinWeight(tt, pin);
    if (w <= 0) continue;
    if (pin.hand === 'R') pose = { ...pose, handR: lerp3(pose.handR, pin.at, w), curlR: lerp(pose.curlR, 0.25, w), gripR: lerp(pose.gripR, 0, w) };
    else pose = { ...pose, handL: lerp3(pose.handL, pin.at, w), curlL: lerp(pose.curlL, 0, w), gripL: lerp(pose.gripL, 0, w), flatL: lerp(pose.flatL, 1, w) };
  }
  // typing: fingertips rest on the key tops; each finger lifts a few millimetres at its own irregular moments
  if (typing > 0) {
    const wander = (base: V3, o: number): V3 => add(base, v(0.01 * periodic(clk, 90, o) + 0.004 * periodic(clk, 40, o + 1), 0, 0.016 * periodic(clk, 120, o + 0.5) + 0.007 * periodic(clk, 45, o + 2)));
    const taps = (o: number) => [0, 1, 2, 3].map(i => {
      const q = o + i * 1.9;
      const n = 0.5 * periodic(clk, 16, q) + 0.3 * periodic(clk, 24, q * 1.7 + 0.4) + 0.2 * periodic(clk, 36, q * 2.3 + 1.1) + 0.15 * periodic(clk, 10, q * 0.7 + 2.0);
      return 0.007 * smooth(0.45, 0.95, n) * (i === 3 ? 0.6 : 1);
    });
    const tipL = wander(TIP_REST.l, 0.0), tipR = wander(TIP_REST.r, 2.3);
    const palmL = add(palmFromTip(tipL), v(0, 0.003 * periodic(clk, 30, 0.6), 0));
    const palmR = add(palmFromTip(tipR), v(0, 0.003 * periodic(clk, 30, 2.1), 0));
    pose = { ...pose, tipL, tipR, typeW: typing, tapL: taps(0), tapR: taps(2.3), handL: lerp3(pose.handL, palmL, typing), handR: lerp3(pose.handR, palmR, typing),
      curlL: lerp(pose.curlL, 0.3, typing), curlR: lerp(pose.curlR, 0.3, typing),
      headPitch: pose.headPitch + typing * 0.025 * periodic(clk, 45, 0.3), headYaw: pose.headYaw + typing * 0.05 * periodic(clk, 240, 0.8) };
  }
  pose = leanToReach(pose, pinnedR > 0 || typing > 0);
  // breathing, always on, with a slow variation in depth and a slight head lag
  const breath = 0.009 * periodic(clk, 90) + 0.004 * periodic(clk, 144, 1.0) + 0.002 * periodic(clk, 240, 2.0);
  pose = { ...pose, lean: pose.lean + breath, headPitch: pose.headPitch - 0.4 * 0.009 * periodic(clk, 90, -0.6), fill: fillAt(tt) };
  return pose;
}

/**
 * Reach: contact targets (left hand: cup, desk edge, counter; right hand while pinned or typing) that are out of
 * reach make the torso lean forward just enough. A free right hand is instead held at arm's length (straight arm).
 * Both are continuous in t. v6: the lean is a soft maximum of the keyed lean and the lean the reach needs (within
 * SOFT_LEAN of each other they blend), so the torso eases into the constraint; a hard max started the lean at full
 * speed in one frame (a velocity kink the elbow showed as a 7.7 mm pop while the cup was put down).
 */
const SOFT_LEAN = 0.04;
function leanToReach(pose: Pose, rightContact: boolean): Pose {
  const arm = (BODY.upperArm + BODY.foreArm) * 0.995;
  const short = (lean: number) => { const j = rig({ ...pose, lean }); return Math.max(len(sub(j.shoulderL, pose.handL)), rightContact ? len(sub(j.shoulderR, pose.handR)) : 0) - arm; };
  let out = pose;
  // the lean at which the targets are just in reach, searched within ±0.5 rad of the keyed lean
  let lo = pose.lean - 0.5, hi = pose.lean + 0.5, need = -Infinity;
  if (short(hi) > 0) need = hi; // out of reach even leaning far: lean as far as allowed (as before)
  else if (short(lo) > 0) { for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (short(mid) > 0) lo = mid; else hi = mid; } need = hi; }
  if (need > -Infinity) out = { ...pose, lean: (pose.lean + need + Math.sqrt((pose.lean - need) ** 2 + SOFT_LEAN * SOFT_LEAN)) / 2 };
  if (!rightContact) {
    const j = rig(out), d = sub(out.handR, j.shoulderR), l = len(d);
    if (l > arm) out = { ...out, handR: add(j.shoulderR, scale(d, arm / l)) };
  }
  return out;
}

export type CupState = { held: boolean; rest: V3; restYaw: number };
export function cupAt(t: number): CupState {
  const tt = Math.min(Math.max(t, 0), LOOP_FRAMES);
  const held = HELD.some(([s, e]) => tt >= s && tt < e);
  const tray = tt >= 428 && tt < 480;
  return { held, rest: tray ? CUP_TRAY : CUP_HOME, restYaw: tray ? CUP_REST_YAW.tray : CUP_REST_YAW.home };
}
/** Cup pivot (palm) and facing used to draw the cup: held → follows the left palm; resting → fixed. */
export function cupFrame(t: number, pose: Pose, palmL: V3): { pivot: V3; yaw: number; tilt: number } {
  const c = cupAt(t);
  if (c.held) return { pivot: palmL, yaw: pose.yaw, tilt: pose.cupTilt };
  return { pivot: gripPalm(c.rest, c.restYaw), yaw: c.restYaw, tilt: 0 };
}
