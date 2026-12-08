import { Easing, interpolate } from 'remotion';
import { CHAIR_IN, CHAIR_OUT, CUP_GRIP, CUP_HOME, CUP_TRAY, MACHINE } from './layout';
import { add, forward, lerp, lerp3, local, right, scale, v, type V3 } from './vec';

export const FPS = 30;
export const LOOP_FRAMES = 720;

export type Pose = {
  pelvis: V3; yaw: number; lean: number; headPitch: number; headYaw: number;
  handL: V3; handR: V3; footL: V3; footR: V3; liftL: number; liftR: number;
  chair: { x: number; z: number; yaw: number };
  cupTilt: number; fill: number;
};

const ease = Easing.inOut(Easing.sin);
const STAND_Y = 0.955;
const SIT: V3 = v(-0.37, 0.565, -0.1);
const THETA_SIT = Math.PI;
const THETA_DESK = Math.PI - 0.2; // facing used for picking up and putting down the cup (turned slightly left)
const STAND_DESK: V3 = v(-0.56, STAND_Y, 0.08);
const STAND_COFFEE: V3 = v(MACHINE.x - 0.02, STAND_Y, -0.87);
const THETA_COFFEE = (3 * Math.PI) / 2;
const walkYaw = Math.atan2(STAND_COFFEE[2] - STAND_DESK[2], STAND_COFFEE[0] - STAND_DESK[0]) + 2 * Math.PI; // ≈ 5.73
const backYaw = walkYaw - Math.PI;

const HANDS_TYPE = { l: v(-0.985, 0.83, 0.01), r: v(-0.985, 0.83, -0.21) };
const FEET_TYPE = { l: v(-0.86, 0.045, 0.0), r: v(-0.84, 0.045, -0.2) };
const FEET_TUCK = { l: v(-0.55, 0.045, -0.0), r: v(-0.53, 0.045, -0.2) };
const grip = (cup: V3): V3 => add(cup, v(0, CUP_GRIP, 0));
const BUTTON: V3 = v(MACHINE.x + 0.06, 1.14, -1.31);

/** Neutral standing arms: the left hand carries the cup in front of the chest, the right hangs. */
const carry = (p: V3, yaw: number): V3 => local(p, yaw, 0.24, 0.2, -0.12);
const hang = (p: V3, yaw: number): V3 => local(p, yaw, 0.04, -0.25, 0.19);
const stanceFeet = (p: V3, yaw: number) => ({ l: local([p[0], 0.045, p[2]], yaw, 0.02, 0, -0.1), r: local([p[0], 0.045, p[2]], yaw, 0.02, 0, 0.1) });

const base = (o: Partial<Pose>): Pose => ({
  pelvis: SIT, yaw: THETA_SIT, lean: 0.28, headPitch: -0.22, headYaw: 0,
  handL: HANDS_TYPE.l, handR: HANDS_TYPE.r, footL: FEET_TYPE.l, footR: FEET_TYPE.r, liftL: 0, liftR: 0,
  chair: CHAIR_IN, cupTilt: 0, fill: 0.6, ...o,
});
const standing = (p: V3, yaw: number, o: Partial<Pose> = {}): Pose => {
  const f = stanceFeet(p, yaw);
  return base({ pelvis: p, yaw, lean: 0.05, headPitch: -0.04, handL: carry(p, yaw), handR: hang(p, yaw), footL: f.l, footR: f.r, chair: CHAIR_OUT, ...o });
};

const TYPING = base({});
const THINK = base({ pelvis: v(-0.37, 0.565, -0.1), lean: -0.02, headPitch: -0.14, headYaw: 0.12, handL: v(-0.93, 0.8, 0.07), handR: v(-0.93, 0.8, -0.27) });
const REACH = base({ pelvis: v(-0.45, 0.565, 0.0), lean: 0.42, yaw: THETA_DESK, headPitch: 0.1, handR: v(-0.93, 0.8, -0.27), handL: grip(CUP_HOME), footL: FEET_TUCK.l, footR: FEET_TUCK.r });
const RISING = base({ pelvis: v(-0.47, 0.76, 0.02), yaw: THETA_DESK, lean: 0.42, headPitch: 0.05, handR: v(-0.6, 0.67, -0.24), handL: local(v(-0.47, 0.76, 0.02), THETA_DESK, 0.3, 0.25, -0.14), footL: FEET_TUCK.l, footR: FEET_TUCK.r });
const DESK_STAND = standing(STAND_DESK, THETA_DESK);
const COFFEE_STAND = standing(STAND_COFFEE, THETA_COFFEE);
const fillAt = (t: number) => interpolate(t, [466, 480, 504, 526], [0.6, 0.92, 0.92, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

// [time, pose]; walking segments are generated procedurally between their boundary poses.
const KEYS: [number, Pose][] = [
  [0, TYPING], [234, TYPING], [262, THINK], [288, THINK],
  [300, base({ ...THINK, lean: 0.12, headPitch: -0.05, footL: FEET_TUCK.l, footR: FEET_TUCK.r })],
  [314, REACH], [318, REACH],
  [334, RISING],
  [352, { ...DESK_STAND, handL: local(STAND_DESK, THETA_DESK, 0.26, 0.2, -0.12) }],
  [360, DESK_STAND],
  // walk 360 → 450 (procedural)
  [450, COFFEE_STAND],
  [460, { ...COFFEE_STAND, lean: 0.36, headPitch: 0.2, handL: grip(CUP_TRAY) }],
  [464, { ...COFFEE_STAND, lean: 0.36, headPitch: 0.2, handL: grip(CUP_TRAY) }],
  [470, { ...COFFEE_STAND, lean: 0.2, headPitch: 0.12, handL: local(STAND_COFFEE, THETA_COFFEE, 0.12, -0.1, -0.2), handR: BUTTON }],
  [476, { ...COFFEE_STAND, lean: 0.2, headPitch: 0.12, handL: local(STAND_COFFEE, THETA_COFFEE, 0.12, -0.1, -0.2), handR: BUTTON }],
  [482, { ...COFFEE_STAND, lean: 0.36, headPitch: 0.2, handL: grip(CUP_TRAY) }],
  [486, { ...COFFEE_STAND, lean: 0.36, headPitch: 0.2, handL: grip(CUP_TRAY) }],
  [498, COFFEE_STAND],
  [510, { ...COFFEE_STAND, lean: -0.02, headPitch: -0.12, handL: local(STAND_COFFEE, THETA_COFFEE, 0.15, 0.48, -0.03), cupTilt: 0.35 }],
  [526, { ...COFFEE_STAND, lean: -0.03, headPitch: -0.16, handL: local(STAND_COFFEE, THETA_COFFEE, 0.15, 0.49, -0.03), cupTilt: 0.5 }],
  [540, COFFEE_STAND],
  // walk 540 → 616 (procedural)
  [616, DESK_STAND],
  [626, { ...DESK_STAND, lean: 0.5, headPitch: 0.1, handL: grip(CUP_HOME) }],
  [630, { ...DESK_STAND, lean: 0.5, headPitch: 0.1, handL: grip(CUP_HOME) }],
  [642, { ...DESK_STAND, handL: local(STAND_DESK, THETA_DESK, 0.04, -0.23, -0.21) }],
  [650, { ...DESK_STAND, chair: { x: -0.25, z: 0.12, yaw: 0.2 }, handL: local(STAND_DESK, THETA_DESK, 0.04, -0.23, -0.21), footL: FEET_TUCK.l, footR: FEET_TUCK.r }],
  [660, { ...RISING, chair: CHAIR_IN, handL: v(-0.6, 0.67, 0.14) }],
  [676, base({ lean: 0.16, headPitch: -0.1, handL: v(-0.93, 0.8, 0.07), handR: v(-0.93, 0.8, -0.27), footL: FEET_TUCK.l, footR: FEET_TUCK.r })],
  [696, base({ lean: 0.26 })],
  [720, TYPING],
];
const WALKS: [number, number][] = [[360, 450], [540, 616]];
const HELD: [number, number][] = [[318, 462], [486, 628]];

const tween = (a: Pose, b: Pose, k: number): Pose => ({
  pelvis: lerp3(a.pelvis, b.pelvis, k), yaw: lerp(a.yaw, b.yaw, k), lean: lerp(a.lean, b.lean, k),
  headPitch: lerp(a.headPitch, b.headPitch, k), headYaw: lerp(a.headYaw, b.headYaw, k),
  handL: lerp3(a.handL, b.handL, k), handR: lerp3(a.handR, b.handR, k), footL: lerp3(a.footL, b.footL, k), footR: lerp3(a.footR, b.footR, k),
  liftL: lerp(a.liftL, b.liftL, k), liftR: lerp(a.liftR, b.liftR, k),
  chair: { x: lerp(a.chair.x, b.chair.x, k), z: lerp(a.chair.z, b.chair.z, k), yaw: lerp(a.chair.yaw, b.chair.yaw, k) },
  cupTilt: lerp(a.cupTilt, b.cupTilt, k), fill: lerp(a.fill, b.fill, k),
});
const poseAtKey = (t: number): Pose => KEYS.find(([k]) => k === t)![1];

function walk(t: number, t0: number, t1: number, from: Pose, to: Pose, travelYaw: number): Pose {
  const TURN = 12;
  const a = from.pelvis, b = to.pelvis;
  const dist = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const k = interpolate(t, [t0 + TURN - 4, t1 - TURN + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const yaw = t < t0 + TURN ? lerp(from.yaw, travelYaw, ease((t - t0) / TURN)) : t > t1 - TURN ? lerp(travelYaw, to.yaw, ease((t - (t1 - TURN)) / TURN)) : travelYaw;
  const steps = Math.max(2, Math.round(dist / 0.3));
  const stride = dist / steps;
  const phase = (k * dist / stride) * Math.PI;
  const env = Math.sin(Math.PI * k) ** 0.6;
  const amp = stride / Math.PI;
  const p: V3 = [lerp(a[0], b[0], k), STAND_Y - 0.022 * env * Math.sin(phase) ** 2, lerp(a[2], b[2], k)];
  const feet = { l: local([p[0], 0.045, p[2]], yaw, 0.02, 0, -0.1), r: local([p[0], 0.045, p[2]], yaw, 0.02, 0, 0.1) };
  const fwd = forward(yaw);
  const offL = -amp * Math.sin(phase) * env, offR = amp * Math.sin(phase) * env;
  return {
    ...from, pelvis: p, yaw, lean: 0.07 * env + 0.05 * (1 - env), headPitch: -0.04,
    footL: add(feet.l, scale(fwd, offL)), footR: add(feet.r, scale(fwd, offR)),
    liftL: 0.075 * env * Math.max(0, -Math.cos(phase)), liftR: 0.075 * env * Math.max(0, Math.cos(phase)),
    handR: add(hang(p, yaw), scale(fwd, offL * 0.9)), handL: carry(p, yaw + 0.03 * Math.sin(phase) * env),
    chair: from.chair, fill: from.fill, cupTilt: 0,
  };
}

const periodic = (t: number, period: number, offset = 0) => Math.sin((2 * Math.PI * t) / period + offset);

/** Animation time: the last frame maps onto t = 720 ≡ t = 0, so frame 0 and the last frame are identical. */
export const timeOf = (frame: number) => (frame * LOOP_FRAMES) / (LOOP_FRAMES - 1);

export function poseAt(t: number): Pose {
  const tt = Math.min(Math.max(t, 0), LOOP_FRAMES);
  let pose: Pose;
  const w = WALKS.find(([s, e]) => tt > s && tt < e);
  if (w) pose = walk(tt, w[0], w[1], poseAtKey(w[0]), poseAtKey(w[1]), w[0] === 360 ? walkYaw : backYaw);
  else {
    let i = KEYS.findIndex(([k]) => k > tt);
    if (i <= 0) i = KEYS.length - 1;
    const [t0, p0] = KEYS[i - 1], [t1, p1] = KEYS[i];
    pose = tween(p0, p1, t1 === t0 ? 1 : ease((tt - t0) / (t1 - t0)));
  }
  pose = { ...pose, fill: fillAt(tt) };
  // Typing layer (periods divide 720 so the loop closes exactly).
  const typing = interpolate(tt, [0, 228, 244, 698, 716, 720], [1, 1, 0, 0, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (typing > 0) {
    const tap = (p: number, o: number) => Math.max(0, periodic(tt, p, o)) ** 2;
    const lY = 0.016 * (tap(12, 0) * 0.6 + tap(20, 1.3) * 0.4), rY = 0.016 * (tap(15, 2.1) * 0.6 + tap(24, 0.4) * 0.4);
    const lX = 0.012 * periodic(tt, 90, 0.5), rX = 0.014 * periodic(tt, 72, 1.7);
    const r = right(pose.yaw);
    pose = { ...pose,
      handL: add(pose.handL, scale(v(0, lY * typing, 0), 1)), handR: add(add(pose.handR, v(0, rY * typing, 0)), scale(r, rX * typing)),
      headPitch: pose.headPitch + typing * 0.025 * periodic(tt, 45, 0.3), headYaw: pose.headYaw + typing * 0.05 * periodic(tt, 240, 0.8),
    };
    pose = { ...pose, handL: add(pose.handL, scale(r, lX * typing)) };
  }
  // Breathing, always on.
  pose = { ...pose, lean: pose.lean + 0.012 * periodic(tt, 90) };
  return pose;
}

export type CupState = { bottom: V3 | null; held: boolean; yawOffset: number };
/** Held: the cup follows the reached hand (resolved in the scene). */
export function cupAt(t: number): CupState {
  const tt = Math.min(Math.max(t, 0), LOOP_FRAMES);
  const held = HELD.some(([s, e]) => tt >= s && tt < e);
  if (held) return { bottom: null, held, yawOffset: 0 };
  return { bottom: tt >= 462 && tt < 486 ? CUP_TRAY : CUP_HOME, held, yawOffset: 0 };
}
