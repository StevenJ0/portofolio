import { add, cross, forward, lerp3, norm, right, scale, sub, twoBone, UP, type V3 } from './vec';

/**
 * Body proportions (v2): about 12% larger than v1 and chunkier — bigger head, wider torso, thicker limbs —
 * closer to the toy-like figure in the reference.
 */
export const BODY = {
  spine: 0.37, neck: 0.075, headOff: 0.165, shoulderW: 0.195, hipW: 0.1, hipDrop: 0.045,
  upperArm: 0.3, foreArm: 0.285, thigh: 0.44, shin: 0.465,
  torsoR: 0.195, pelvisR: 0.18, headR: 0.155, neckR: 0.064,
  upperArmR: 0.073, foreArmR: 0.064, palmR: 0.048, fingerR: 0.019, finger: 0.075,
  thighR: 0.098, shinR: 0.083,
};
/** Ground point of a foot sits at this height; the ankle is 3 cm above it. */
export const FOOT_Y = 0.045;
export const ANKLE_UP = 0.03;

export type Pose = {
  pelvis: V3; yaw: number; lean: number; headPitch: number; headYaw: number;
  handL: V3; handR: V3;
  /** Fingertip targets used while typing (weight typeW); otherwise fingers relax along the forearm. */
  tipL: V3; tipR: V3; typeW: number; curlL: number; curlR: number;
  footL: V3; footR: V3; liftL: number; liftR: number; footYawL: number; footYawR: number; pitchL: number; pitchR: number;
  chair: { x: number; z: number; yaw: number };
  cupTilt: number; fill: number;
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
  const hand = (arm: { mid: V3; end: V3 }, tipTarget: V3, curl: number, side: number) => {
    const dir = norm(sub(arm.end, arm.mid));
    const relaxed = add(add(arm.end, scale(dir, B.finger * (1 - 0.45 * curl))), [0, -0.012, 0]);
    const tip = p.typeW > 0 ? lerp3(relaxed, tipTarget, p.typeW) : relaxed;
    const knuckle = add(arm.end, scale(sub(tip, arm.end), 0.42));
    const inward = norm(cross(UP, dir)); // points across the palm
    const thumb = add(add(arm.end, scale(inward, 0.034 * side)), scale(dir, 0.022));
    return { palm: arm.end, dir, tip, knuckle, thumb };
  };
  const handL = hand(armL, p.tipL, p.curlL, 1);
  const handR = hand(armR, p.tipR, p.curlR, -1);
  return { f, r, spine, chest, neck, head, headAngle, shoulderL, shoulderR, hipL, hipR, armL, armR, legL, legR, ankleL, ankleR, handL, handR };
}
export type Rig = ReturnType<typeof rig>;

/** Collision/occlusion proxies: capsules [name, a, b, radius]. Hands and fingers are listed separately. */
export function bodyCapsules(p: Pose, j: Rig): [string, V3, V3, number][] {
  const B = BODY;
  return [
    ['torso', add(p.pelvis, scale(j.spine, 0.06)), add(j.chest, scale(j.spine, -0.02)), B.torsoR * 0.95],
    ['pelvis', p.pelvis, p.pelvis, B.pelvisR * 0.85],
    ['neck', j.chest, j.neck, B.neckR],
    ['head', j.head, j.head, B.headR * 1.04],
    ['upper arm L', j.shoulderL, j.armL.mid, B.upperArmR], ['upper arm R', j.shoulderR, j.armR.mid, B.upperArmR],
    ['forearm L', j.armL.mid, j.armL.end, B.foreArmR], ['forearm R', j.armR.mid, j.armR.end, B.foreArmR],
    ['thigh L', j.hipL, j.legL.mid, B.thighR], ['thigh R', j.hipR, j.legR.mid, B.thighR],
    ['shin L', j.legL.mid, j.legL.end, B.shinR], ['shin R', j.legR.mid, j.legR.end, B.shinR],
  ];
}
export function handCapsules(j: Rig): [string, V3, V3, number][] {
  return [
    ['palm L', j.handL.palm, j.handL.palm, BODY.palmR], ['palm R', j.handR.palm, j.handR.palm, BODY.palmR],
    ['finger L', j.handL.knuckle, j.handL.tip, BODY.fingerR], ['finger R', j.handR.knuckle, j.handR.tip, BODY.fingerR],
  ];
}
