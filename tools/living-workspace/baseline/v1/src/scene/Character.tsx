import { Ball, CLAY, Limb, RBox } from './clay';
import { Contact } from './contact';
import type { Pose } from './timeline';
import { add, forward, groupYaw, right, scale, twoBone, UP, type V3 } from './vec';

export const LIMB = { upperArm: 0.28, foreArm: 0.27, thigh: 0.41, shin: 0.44 };

/** Unit vector tilted from up toward forward by angle a. */
const tilt = (yaw: number, a: number): V3 => add(scale(UP, Math.cos(a)), scale(forward(yaw), Math.sin(a)));

export function rig(p: Pose) {
  const f = forward(p.yaw), r = right(p.yaw);
  const spine = tilt(p.yaw, p.lean);
  const chest = add(p.pelvis, scale(spine, 0.34));
  const neck = add(chest, scale(spine, 0.07));
  const headAngle = p.lean * 0.6 + p.headPitch;
  const head = add(neck, scale(tilt(p.yaw, headAngle), 0.15));
  const shoulderL = add(add(chest, scale(r, -0.175)), scale(spine, -0.04));
  const shoulderR = add(add(chest, scale(r, 0.175)), scale(spine, -0.04));
  const hipL = add(add(p.pelvis, scale(r, -0.09)), scale(UP, -0.04));
  const hipR = add(add(p.pelvis, scale(r, 0.09)), scale(UP, -0.04));
  // Elbows drop slightly and flare outward, so forearms clear the desk edge when reaching down.
  const elbowPole = (side: number): V3 => add(add(scale(UP, -0.35), scale(f, -0.4)), scale(r, 0.85 * side));
  const kneePole: V3 = add(f, scale(UP, 0.25));
  const armL = twoBone(shoulderL, p.handL, LIMB.upperArm, LIMB.foreArm, elbowPole(-1));
  const armR = twoBone(shoulderR, p.handR, LIMB.upperArm, LIMB.foreArm, elbowPole(1));
  const ankleL = add(p.footL, [0, 0.03 + p.liftL, 0]);
  const ankleR = add(p.footR, [0, 0.03 + p.liftR, 0]);
  const legL = twoBone(hipL, ankleL, LIMB.thigh, LIMB.shin, kneePole);
  const legR = twoBone(hipR, ankleR, LIMB.thigh, LIMB.shin, kneePole);
  return { f, r, chest, neck, head, headAngle, shoulderL, shoulderR, hipL, hipR, armL, armR, legL, legR };
}

export function Character({ pose }: { pose: Pose }) {
  const j = rig(pose);
  const yawRot = groupYaw(pose.yaw);
  const torsoMid = add(pose.pelvis, scale(add(j.chest, scale(pose.pelvis, -1)), 0.55));
  const foot = (ankle: V3, lift: number) => <RBox size={[0.11, 0.065, 0.21]} radius={0.03} position={add(add(ankle, scale(j.f, 0.045)), [0, -0.028, 0])} rotation={[-lift * 2.5, yawRot, 0]} material={CLAY.cloth} />;
  return <group>
    {/* torso: one soft block, slightly wider than deep */}
    <group position={torsoMid as unknown as [number, number, number]} rotation={[pose.lean, yawRot, 0, 'YXZ']}>
      <mesh material={CLAY.body} scale={[1.18, 1, 0.82]} castShadow receiveShadow><capsuleGeometry args={[0.175, 0.2, 10, 20]} /></mesh>
    </group>
    <group position={pose.pelvis as unknown as [number, number, number]} rotation={[0, yawRot, 0]}>
      <mesh material={CLAY.cloth} scale={[1.12, 0.72, 0.9]} castShadow receiveShadow><sphereGeometry args={[0.165, 32, 24]} /></mesh>
    </group>
    <Limb a={j.chest} b={j.neck} radius={0.056} />
    {/* head with a simple short grey hair cap */}
    <group position={j.head as unknown as [number, number, number]} rotation={[j.headAngle, yawRot + pose.headYaw, 0, 'YXZ']}>
      <mesh material={CLAY.body} scale={[0.94, 1.06, 1]} castShadow receiveShadow><sphereGeometry args={[0.135, 40, 28]} /></mesh>
      <mesh material={CLAY.hair} position={[0, 0.026, -0.01]} scale={[0.98, 1.0, 1.03]} rotation={[-0.3, 0, 0]} castShadow><sphereGeometry args={[0.14, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.44]} /></mesh>
      {[-1, 1].map(s => <mesh key={s} material={CLAY.body} position={[0.118 * s, -0.005, -0.005]} scale={[0.5, 1, 0.8]} castShadow><sphereGeometry args={[0.032, 16, 12]} /></mesh>)}
      <mesh material={CLAY.body} position={[0, -0.01, 0.122]} castShadow><sphereGeometry args={[0.018, 16, 12]} /></mesh>
    </group>
    {/* arms */}
    <Ball at={j.shoulderL} radius={0.066} />
    <Ball at={j.shoulderR} radius={0.066} />
    <Limb a={j.shoulderL} b={j.armL.mid} radius={0.064} />
    <Limb a={j.armL.mid} b={j.armL.end} radius={0.056} />
    <Limb a={j.shoulderR} b={j.armR.mid} radius={0.064} />
    <Limb a={j.armR.mid} b={j.armR.end} radius={0.056} />
    <Ball at={j.armL.end} radius={0.052} scale={[1, 0.85, 1]} />
    <Ball at={j.armR.end} radius={0.052} scale={[1, 0.85, 1]} />
    {/* legs */}
    <Limb a={j.hipL} b={j.legL.mid} radius={0.085} material={CLAY.cloth} />
    <Limb a={j.legL.mid} b={j.legL.end} radius={0.072} material={CLAY.cloth} />
    <Limb a={j.hipR} b={j.legR.mid} radius={0.085} material={CLAY.cloth} />
    <Limb a={j.legR.mid} b={j.legR.end} radius={0.072} material={CLAY.cloth} />
    {foot(j.legL.end, pose.liftL)}
    {foot(j.legR.end, pose.liftR)}
    {[j.legL.end, j.legR.end].map((a, i) => { const lift = Math.max(0, a[1] - 0.075); const o = Math.max(0, 0.3 * (1 - lift / 0.06)); return o > 0.01 ? <Contact key={i} at={[a[0] + j.f[0] * 0.045, 0, a[2] + j.f[2] * 0.045]} size={[0.11, 0.21]} yaw={yawRot} opacity={Math.round(o * 20) / 20} spread={1.5} /> : null; })}
  </group>;
}
