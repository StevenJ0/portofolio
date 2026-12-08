import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, type MeshStandardMaterial } from 'three';
import { Ball, CLAY, Limb, RBox } from './clay';
import { Contact } from './contact';
import { BODY, rig, type Pose } from './rig';
import { add, forward, groupYaw, scale, type V3 } from './vec';

export { rig };

/** Hairline polar angle (fraction of π from the crown) by |azimuth|/π measured from the face (0) to the nape (1). */
const HAIRLINE: [number, number][] = [
  [0, 0.27], [0.12, 0.29], [0.25, 0.36], [0.36, 0.42], [0.43, 0.47], [0.47, 0.47], // forehead, temple, sideburn
  [0.52, 0.38], [0.6, 0.39], // notch over the ear
  [0.68, 0.5], [0.8, 0.59], [0.92, 0.65], [1, 0.67], // behind the ear down to a tapered nape
];
const hairline = (a: number) => {
  for (let i = 1; i < HAIRLINE.length; i++) {
    const [a1, t1] = HAIRLINE[i], [a0, t0] = HAIRLINE[i - 1];
    if (a <= a1) { const k = (a - a0) / (a1 - a0); return Math.PI * (t0 + (t1 - t0) * (0.5 - 0.5 * Math.cos(Math.PI * k))); }
  }
  return Math.PI * HAIRLINE[HAIRLINE.length - 1][1];
};
const gauss = (x: number, s: number) => Math.exp(-(x * x) / (2 * s * s));
const smoothstep = (a: number, b: number, x: number) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };

/**
 * Sculpted short hair as a shell over the head sphere (head-local: +z face, +y up, +x the figure's left).
 * Clear hairline with a nape point, a notch over each ear, asymmetric volume (side part), combed grooves,
 * and a lip that tucks into the scalp so the edge reads as a soft step with a shadow line.
 */
function makeHair(R: number): BufferGeometry {
  const NP = 120, NS = 30;
  const pos: number[] = [];
  const point = (theta: number, phi: number, t: number) => { const r = R * (1 + t); pos.push(r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta), r * Math.sin(theta) * Math.cos(phi)); };
  for (let s = 0; s <= NS + 1; s++) for (let i = 0; i < NP; i++) {
    const phi = -Math.PI + (2 * Math.PI * i) / NP;
    const tmax = hairline(Math.abs(phi) / Math.PI) + 0.0075 * (1 + Math.sin(phi)); // slightly lower on the left, no step at front or nape
    if (s === NS + 1) { point(tmax + 0.03, phi, -0.015); continue; } // tuck into the scalp
    const u = s / NS, theta = tmax * u; // s = 0 collapses to the crown pole, closing the shell
    const body = 1 - u ** 3;
    const pole = smoothstep(0, 0.3, u); // near the crown every azimuth must meet at one height
    const part = pole * 0.05 * gauss(phi - 0.38 * Math.PI, 0.5) * (1 - u) ** 0.6 + (1 - pole) * 0.02;                 // fuller on the left of a side part
    const swoop = 0.035 * gauss(phi + 0.12 * Math.PI, 0.35) * gauss(u - 0.45, 0.22);          // front lock on the right
    const crown = 0.03 * gauss(Math.abs(phi) - 0.85 * Math.PI, 0.4) * gauss(u - 0.3, 0.15);   // crown tuft
    // combed-back strands: grooves run front to back (parallel to the mid-plane), with a slight wave
    const lateral = Math.sin(theta) * Math.sin(phi), fb = Math.sin(theta) * Math.cos(phi);
    // grooves fade out before the edge, so the hairline and the nape stay a clean, smooth line
    const groove = 0.008 * Math.sin(lateral * 34 + 1.2 * Math.sin(fb * 5)) * Math.min(1, u * 2.5) * (1 - smoothstep(0.62, 0.9, u));
    point(theta, phi, 0.055 + 0.12 * body + part + swoop + crown + groove);
  }
  const idx: number[] = [];
  for (let s = 0; s <= NS; s++) for (let i = 0; i < NP; i++) {
    const a = s * NP + i, b = s * NP + ((i + 1) % NP), c = (s + 1) * NP + i, d = (s + 1) * NP + ((i + 1) % NP);
    idx.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the crown ring is tiny and its normals average badly (a dark dot at the pole): point them straight out
  const n = g.getAttribute('normal');
  for (let i = 0; i < NP; i++) { const k = i * 3, l = Math.hypot(pos[k], pos[k + 1], pos[k + 2]); n.setXYZ(i, pos[k] / l, pos[k + 1] / l, pos[k + 2] / l); }
  return g;
}
const HAIR = makeHair(BODY.headR);

const Z = new Vector3(0, 0, 1);
const along = (dir: V3) => new Quaternion().setFromUnitVectors(Z, new Vector3(dir[0], dir[1], dir[2]));
const T = (p: V3) => p as unknown as [number, number, number];

function Foot({ ankle, yaw, pitch }: { ankle: V3; yaw: number; pitch: number }) {
  return <group position={T(ankle)} rotation={[pitch, groupYaw(yaw), 0, 'YXZ']}>
    <RBox size={[0.12, 0.07, 0.235]} radius={0.034} position={[0, -0.04, 0.05]} material={CLAY.shoe} />
  </group>;
}

const basis = (h: Hand) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...h.x), new Vector3(...h.y), new Vector3(...h.dir)));

/** Tapered capsule between two points (radius ra at a, rb at b). */
function Taper({ a, b, ra, rb, material = CLAY.shirt }: { a: V3; b: V3; ra: number; rb: number; material?: MeshStandardMaterial }) {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.max(Math.hypot(...d), 1e-3);
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(d[0] / l, d[1] / l, d[2] / l));
  return <>
    <mesh material={material} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[rb, ra, l, 24, 1, true]} /></mesh>
    <Ball at={a} radius={ra} material={material} />
    <Ball at={b} radius={rb} material={material} />
  </>;
}

type Hand = ReturnType<typeof rig>['handL'];
/** Simple clay hand: a soft flat palm, four two-segment fingers and a thumb. */
function Hand({ h }: { h: Hand }) {
  return <>
    <group position={T(h.palm)} quaternion={basis(h)}>
      <RBox size={[0.07, 0.03, 0.066]} radius={0.014} material={CLAY.skin} />
    </group>
    {h.fingers.map((f, i) => <group key={i}>
      <Limb a={f.k} b={f.m} radius={BODY.fingerR} material={CLAY.skin} />
      <Limb a={f.m} b={f.t} radius={BODY.fingerR * 0.95} material={CLAY.skin} />
    </group>)}
    <Limb a={h.thumb.b} b={h.thumb.t} radius={BODY.thumbR} material={CLAY.skin} />
  </>;
}

export function Character({ pose }: { pose: Pose }) {
  const j = rig(pose);
  const B = BODY;
  const yawRot = groupYaw(pose.yaw);
  const torsoMid = add(pose.pelvis, scale(j.spine, B.spine * 0.52));
  const collar = add(j.chest, scale(j.spine, 0.03));
  return <group>
    {/* torso: one soft block, wider than deep */}
    <group position={T(torsoMid)} rotation={[pose.lean, yawRot, 0, 'YXZ']}>
      <mesh material={CLAY.shirt} scale={[1.15, 1, 0.86]} castShadow receiveShadow><capsuleGeometry args={[B.torsoR, 0.2, 12, 24]} /></mesh>
    </group>
    <group position={T(pose.pelvis)} rotation={[0, yawRot, 0]}>
      <mesh material={CLAY.cloth} scale={[1.12, 0.72, 0.92]} castShadow receiveShadow><sphereGeometry args={[B.pelvisR, 32, 24]} /></mesh>
    </group>
    {/* collar and neck */}
    <group position={T(collar)} rotation={[pose.lean + Math.PI / 2, yawRot, 0, 'YXZ']}>
      <mesh material={CLAY.shirt} castShadow receiveShadow><torusGeometry args={[0.072, 0.02, 12, 32]} /></mesh>
    </group>
    <Limb a={j.chest} b={add(j.head, scale(j.spine, -0.06))} radius={B.neckR} material={CLAY.skin} />
    {/* head: skin sphere, sculpted hair shell, ears, nose */}
    <group position={T(j.head)} rotation={[j.headAngle, yawRot + pose.headYaw, 0, 'YXZ']}>
      <group scale={[0.95, 1.05, 1]}>
        <mesh material={CLAY.skin} castShadow receiveShadow><sphereGeometry args={[B.headR, 48, 32]} /></mesh>
        <mesh geometry={HAIR} material={CLAY.hair} castShadow receiveShadow />
      </group>
      {[-1, 1].map(s => <mesh key={s} material={CLAY.skin} position={[0.146 * s, -0.012, -0.012]} scale={[0.45, 1, 0.72]} castShadow receiveShadow><sphereGeometry args={[0.04, 20, 16]} /></mesh>)}
      <mesh material={CLAY.skin} position={[0, -0.014, 0.152]} scale={[0.9, 1, 1.1]} castShadow><sphereGeometry args={[0.021, 16, 12]} /></mesh>
    </group>
    {/* arms */}
    <Ball at={j.shoulderL} radius={0.075} />
    <Ball at={j.shoulderR} radius={0.075} />
    <Limb a={j.shoulderL} b={j.armL.mid} radius={B.upperArmR} />
    <Taper a={j.armL.mid} b={j.handL.wrist} ra={B.foreArmR} rb={B.wristR} />
    <Limb a={j.shoulderR} b={j.armR.mid} radius={B.upperArmR} />
    <Taper a={j.armR.mid} b={j.handR.wrist} ra={B.foreArmR} rb={B.wristR} />
    <Hand h={j.handL} />
    <Hand h={j.handR} />
    {/* legs */}
    <Limb a={j.hipL} b={j.legL.mid} radius={B.thighR} material={CLAY.cloth} />
    <Limb a={j.legL.mid} b={j.legL.end} radius={B.shinR} material={CLAY.cloth} />
    <Limb a={j.hipR} b={j.legR.mid} radius={B.thighR} material={CLAY.cloth} />
    <Limb a={j.legR.mid} b={j.legR.end} radius={B.shinR} material={CLAY.cloth} />
    <Foot ankle={j.legL.end} yaw={pose.footYawL} pitch={pose.pitchL} />
    <Foot ankle={j.legR.end} yaw={pose.footYawR} pitch={pose.pitchR} />
    {([[j.legL.end, pose.footYawL], [j.legR.end, pose.footYawR]] as const).map(([a, y], i) => {
      const lift = Math.max(0, a[1] - 0.075); const o = Math.max(0, 0.3 * (1 - lift / 0.06));
      const f = forward(y);
      return o > 0.01 ? <Contact key={i} at={[a[0] + f[0] * 0.05, 0, a[2] + f[2] * 0.05]} size={[0.12, 0.235]} yaw={groupYaw(y)} opacity={Math.round(o * 20) / 20} spread={1.5} /> : null;
    })}
  </group>;
}
