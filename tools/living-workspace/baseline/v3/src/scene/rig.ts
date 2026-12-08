import { add, cross, dot, forward, lerp3, norm, right, scale, sub, twoBone, UP, type V3 } from './vec';

/**
 * Body proportions (v3): stocky and toy-like. Arms and legs are shorter than v2 so the standing figure keeps the
 * compact build it has when seated (hands hang at hip level, not at the knees).
 */
export const BODY = {
  spine: 0.37, neck: 0.07, headOff: 0.165, shoulderW: 0.21, hipW: 0.1, hipDrop: 0.045,
  upperArm: 0.255, foreArm: 0.235, thigh: 0.37, shin: 0.385,
  torsoR: 0.21, pelvisR: 0.18, headR: 0.155, neckR: 0.064,
  upperArmR: 0.07, foreArmR: 0.062, wristR: 0.037, palmR: 0.04, fingerR: 0.0105, thumbR: 0.0125,
  thighR: 0.098, shinR: 0.083,
};
/** Finger lengths index → little, and their offsets across the knuckle line. */
export const FINGERS = { len: [0.05, 0.056, 0.053, 0.043], spread: 0.0175, knuckle: 0.031 };
/** Ground point of a foot sits at this height; the ankle is 3 cm above it. */
export const FOOT_Y = 0.045;
export const ANKLE_UP = 0.03;

export type Pose = {
  pelvis: V3; yaw: number; lean: number; headPitch: number; headYaw: number;
  handL: V3; handR: V3;
  /** Fingertip targets used while typing (weight typeW); otherwise fingers relax along the forearm. */
  tipL: V3; tipR: V3; typeW: number; curlL: number; curlR: number;
  /** 0 = hand follows the forearm (palm down, or palm to the thigh when hanging); 1 = mug grip: palm turned in, fingers forward through the handle. */
  gripL: number; gripR: number;
  /** 1 = the hand rests flat on a surface (level palm, straight fingers). */
  flatL: number; flatR: number;
  footL: V3; footR: V3; liftL: number; liftR: number; footYawL: number; footYawR: number; pitchL: number; pitchR: number;
  chair: { x: number; z: number; yaw: number };
  cupTilt: number; fill: number;
  /** Per-finger lift above the key while typing (index → little), metres. */
  tapL: number[]; tapR: number[];
};

/** Unit vector tilted from up toward forward by angle a. */
export const tilt = (yaw: number, a: number): V3 => add(scale(UP, Math.cos(a)), scale(forward(yaw), Math.sin(a)));

export function rig(p: Pose) {
  const B = BODY;
  const f = forward(p.yaw), r = right(p.yaw);
  const spine = tilt(p.yaw, p.lean);
  const chest = add(p.pelvis, scale(spine, B.spine));
  const neck = add(chest, scale(spine, B.neck));
  const headAngle = p.lean * 0.6 + p.headPitch;
  const head = add(neck, scale(tilt(p.yaw, headAngle), B.headOff));
  const shoulderL = add(add(chest, scale(r, -B.shoulderW)), scale(spine, -0.045));
  const shoulderR = add(add(chest, scale(r, B.shoulderW)), scale(spine, -0.045));
  const hipL = add(add(p.pelvis, scale(r, -B.hipW)), scale(UP, -B.hipDrop));
  const hipR = add(add(p.pelvis, scale(r, B.hipW)), scale(UP, -B.hipDrop));
  // Elbows drop and flare outward so forearms clear the desk edge when reaching down.
  const elbowPole = (side: number): V3 => add(add(scale(UP, -0.35), scale(f, -0.4)), scale(r, 0.85 * side));
  const kneePole: V3 = add(f, scale(UP, 0.25));
  const armL = twoBone(shoulderL, p.handL, B.upperArm, B.foreArm, elbowPole(-1));
  const armR = twoBone(shoulderR, p.handR, B.upperArm, B.foreArm, elbowPole(1));
  const ankleL = add(p.footL, [0, ANKLE_UP + p.liftL, 0]);
  const ankleR = add(p.footR, [0, ANKLE_UP + p.liftR, 0]);
  const legL = twoBone(hipL, ankleL, B.thigh, B.shin, kneePole);
  const legR = twoBone(hipR, ankleR, B.thigh, B.shin, kneePole);
  const handL = hand(armL, p.tipL, p.tapL, p.curlL, p.gripL, p.flatL, 1, p, r, f);
  const handR = hand(armR, p.tipR, p.tapR, p.curlR, p.gripR, p.flatR, -1, p, r, f);
  return { f, r, spine, chest, neck, head, headAngle, shoulderL, shoulderR, hipL, hipR, armL, armR, legL, legR, ankleL, ankleR, handL, handR };
}
export type Rig = ReturnType<typeof rig>;

const orthoTo = (a: V3, z: V3): V3 => norm(sub(a, scale(z, dot(a, z))));
const smooth = (a: number, b: number, x: number) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };

/**
 * Hand frame and digits. Frame: z along the fingers, y out of the back of the hand, x = y × z.
 * side = +1 left, −1 right. Four fingers bend toward the palm with `curl`; while typing (typeW) their tips
 * go to targets spread across the knuckle line around `tipTarget`.
 */
function hand(arm: { mid: V3; end: V3 }, tipTarget: V3, taps: number[], curl: number, grip: number, flat: number, side: number, p: Pose, r: V3, f: V3) {
  const palm = arm.end;
  const fore = norm(sub(arm.end, arm.mid));
  // follow the forearm: back of the hand up when the forearm is level, outward when it hangs
  const hangW = smooth(0.5, 0.88, -fore[1]);
  let z = fore;
  let y = orthoTo(add(scale(orthoTo(UP, z), 1 - hangW), scale(r, -side * hangW)), z);
  if (grip > 0) { // mug grip: palm turned toward the body's midline, fingers forward through the handle, thumb on top
    const zg = f, yg = scale(r, -side);
    z = norm(add(scale(z, 1 - grip), scale(zg, grip)));
    y = orthoTo(add(scale(y, 1 - grip), scale(yg, grip)), z);
  }
  if (flat > 0) { // resting on a surface: level the hand along the forearm's heading, back of the hand up
    const level = orthoTo(z, UP);
    z = norm(add(scale(z, 1 - flat), scale(level, flat)));
    y = orthoTo(add(scale(y, 1 - flat), scale(UP, flat)), z);
    curl *= 1 - flat;
  }
  const x = cross(y, z);
  const F = FINGERS;
  const fingers = F.len.map((L, i) => {
    const off = (i - 1.5) * F.spread * side;
    const k = add(add(add(palm, scale(z, F.knuckle)), scale(x, off)), scale(y, 0.004));
    const a1 = (0.22 + 1.05 * curl) * (1 - 0.8 * flat), a2 = a1 + (0.3 + 1.35 * curl) * (1 - 0.8 * flat);
    const d1 = add(scale(z, Math.cos(a1)), scale(y, -Math.sin(a1))), d2 = add(scale(z, Math.cos(a2)), scale(y, -Math.sin(a2)));
    const m0 = add(k, scale(d1, 0.55 * L)), t0 = add(m0, scale(d2, 0.45 * L));
    if (p.typeW <= 0) return { k, m: m0, t: t0 };
    const target = add(add(add(tipTarget, scale(orthoTo(x, UP), off * 1.08)), scale(orthoTo(z, UP), [0.002, 0.006, 0.003, -0.006][i])), [0, taps[i] ?? 0, 0]);
    const t = lerp3(t0, target, p.typeW);
    const arch = add(scale(add(k, t), 0.5), scale(UP, 0.009));
    return { k, m: lerp3(m0, arch, p.typeW), t };
  });
  const medial = scale(x, -side);
  const tb = add(add(palm, scale(medial, 0.026)), scale(z, -0.004));
  const tt = add(add(add(tb, scale(medial, 0.012 + 0.006 * (1 - curl))), scale(z, 0.03 + 0.008 * curl)), scale(y, -0.014 - 0.012 * curl));
  const tip = scale(fingers.reduce((s, q) => add(s, q.t), [0, 0, 0] as V3), 0.25);
  return { palm, dir: z, x, y, wrist: add(palm, scale(z, -0.03)), fingers, thumb: { b: tb, t: tt }, tip, knuckle: fingers[1].k };
}

/** Collision/occlusion proxies: capsules [name, a, b, radius]. Hands and fingers are listed separately. */
export function bodyCapsules(p: Pose, j: Rig): [string, V3, V3, number][] {
  const B = BODY;
  return [
    ['torso', add(p.pelvis, scale(j.spine, 0.06)), add(j.chest, scale(j.spine, -0.02)), B.torsoR * 0.95],
    ['pelvis', p.pelvis, p.pelvis, B.pelvisR * 0.85],
    ['neck', j.chest, j.neck, B.neckR],
    ['head', j.head, j.head, B.headR * 1.04],
    ['upper arm L', j.shoulderL, j.armL.mid, B.upperArmR], ['upper arm R', j.shoulderR, j.armR.mid, B.upperArmR],
    ['forearm L', j.armL.mid, j.handL.wrist, (B.foreArmR + B.wristR) / 2], ['forearm R', j.armR.mid, j.handR.wrist, (B.foreArmR + B.wristR) / 2],
    ['thigh L', j.hipL, j.legL.mid, B.thighR], ['thigh R', j.hipR, j.legR.mid, B.thighR],
    ['shin L', j.legL.mid, j.legL.end, B.shinR], ['shin R', j.legR.mid, j.legR.end, B.shinR],
  ];
}
export function handCapsules(j: Rig): [string, V3, V3, number][] {
  const out: [string, V3, V3, number][] = [];
  for (const [s, h] of [['L', j.handL], ['R', j.handR]] as const) {
    out.push([`palm ${s}`, add(h.palm, scale(h.dir, -0.012)), add(h.palm, scale(h.dir, 0.012)), 0.016]);
    h.fingers.forEach((q, i) => { out.push([`finger ${i + 1} ${s}`, q.k, q.m, BODY.fingerR], [`finger ${i + 1} ${s}`, q.m, q.t, BODY.fingerR]); });
    out.push([`thumb ${s}`, h.thumb.b, h.thumb.t, BODY.thumbR]);
  }
  return out;
}
