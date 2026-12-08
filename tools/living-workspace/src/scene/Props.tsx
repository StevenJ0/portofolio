// v7: the things that make the workspace lived-in. Same matte clay, bevels and contact shadows as the set; colour
// from the V5 palette (olive, forest, sand, paper, ink) with one small red marker. Positions: layout.ts PROPS.
import { CLAY, RBox } from './clay';
import { Contact } from './contact';
import { DESK, MONITOR, PROPS, CABINET } from './layout';
import { frameOf } from './timeline';

const TOP = DESK.top;

function DeskMat() {
  const m = PROPS.mat;
  return <RBox size={[m.x1 - m.x0, m.h, m.z1 - m.z0]} radius={0.002} position={[(m.x0 + m.x1) / 2, TOP + m.h / 2, (m.z0 + m.z1) / 2]} material={CLAY.olive} />;
}

/** Open notebook: forest cover, two cream pages with ruled lines, a red ribbon over the front edge (the one red mark). */
function Notebook() {
  const n = PROPS.notebook, pageW = n.sz / 2 - 0.006, pageH = 0.011, y = TOP + 0.004;
  const rules = Array.from({ length: 6 }, (_, i) => -n.sx / 2 + 0.035 + i * 0.026);
  return <group position={[n.cx, 0, n.cz]} rotation={[0, n.yaw, 0]}>
    <Contact at={[0, TOP, 0]} size={[n.sx, n.sz]} opacity={0.2} spread={1.3} />
    <RBox size={[n.sx + 0.012, 0.004, n.sz + 0.012]} radius={0.002} position={[0, TOP + 0.002, 0]} material={CLAY.forest} />
    {[-1, 1].map(s => <group key={s} position={[0, y + pageH / 2, s * (pageW / 2 + 0.003)]} rotation={[s * 0.035, 0, 0]}>
      <RBox size={[n.sx, pageH, pageW]} radius={0.004} material={CLAY.page} />
      {rules.map(x => <RBox key={x} size={[0.0035, 0.0012, pageW - 0.03]} radius={0.0005} position={[x, pageH / 2, 0]} material={CLAY.rule} />)}
    </group>)}
    {/* ribbon: lies on the right page and hangs over the edge facing the camera */}
    <RBox size={[n.sx * 0.55, 0.0015, 0.014]} radius={0.0007} position={[n.sx * 0.2, y + pageH + 0.0012, -0.05]} material={CLAY.red} />
    <RBox size={[0.0015, 0.035, 0.014]} radius={0.0007} position={[n.sx / 2 + 0.008, y + pageH - 0.017, -0.05]} material={CLAY.red} />
  </group>;
}

/** Desk lamp: round base, two straight arms, a shade aimed at the notebook. Forest, the darkest accent. */
function Lamp() {
  const { x, z } = PROPS.lamp, j1: [number, number, number] = [x - 0.03, TOP + 0.4, z - 0.02], j2: [number, number, number] = [x + 0.24, TOP + 0.47, z - 0.04];
  const arm = (a: readonly number[], b: readonly number[], r: number) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
    const pitch = Math.acos(d[1] / l), yawA = Math.atan2(d[0], d[2]);
    return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[pitch, yawA, 0, 'YXZ']} material={CLAY.forest} castShadow receiveShadow><capsuleGeometry args={[r, l, 6, 14]} /></mesh>;
  };
  return <group>
    <Contact at={[x, TOP, z]} size={[0.15, 0.15]} opacity={0.24} spread={1.5} />
    <mesh position={[x, TOP + 0.012, z]} material={CLAY.forest} castShadow receiveShadow><cylinderGeometry args={[0.07, 0.075, 0.024, 36]} /></mesh>
    {arm([x, TOP + 0.02, z], j1, 0.011)}
    {arm(j1, j2, 0.01)}
    <mesh position={j1} material={CLAY.forest} castShadow><sphereGeometry args={[0.018, 16, 12]} /></mesh>
    <group position={j2} rotation={[0, 0, -2.2]}>
      {/* shade opens along local +y (towards the notebook); a pale disc inside reads as the lit underside */}
      <mesh position={[0, 0.045, 0]} material={CLAY.forest} castShadow receiveShadow><cylinderGeometry args={[0.065, 0.022, 0.09, 32, 1, true]} /></mesh>
      <mesh position={[0, 0.0, 0]} material={CLAY.forest} castShadow><sphereGeometry args={[0.025, 16, 12]} /></mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={CLAY.page}><circleGeometry args={[0.05, 32]} /></mesh>
    </group>
  </group>;
}

/** Leaf: a flattened, pointed ellipsoid on the end of a short stem; `sway` turns the group gently. */
function Leaf({ at, yaw, tilt, len, width, material }: { at: [number, number, number]; yaw: number; tilt: number; len: number; width: number; material: typeof CLAY.olive }) {
  return <group position={at} rotation={[0, yaw, tilt, 'YXZ']}>
    <mesh position={[len / 2, 0, 0]} scale={[len / 2, 0.006, width / 2]} material={material} castShadow receiveShadow><sphereGeometry args={[1, 20, 10]} /></mesh>
  </group>;
}

/** Small desk plant: sand pot, upright olive/forest blades (a snake plant: reads as a plant at small sizes). */
function DeskPlant({ clk }: { clk: number }) {
  const { x, z } = PROPS.deskPlant, h = 0.12;
  const blades = [[0, 0.3, 0.3], [1.3, 0.2, 0.26], [2.5, 0.28, 0.22], [3.7, 0.18, 0.28], [5.0, 0.25, 0.2]] as const;
  return <group>
    <Contact at={[x, TOP, z]} size={[0.13, 0.13]} opacity={0.24} spread={1.5} />
    <mesh position={[x, TOP + h / 2, z]} material={CLAY.sand} castShadow receiveShadow><cylinderGeometry args={[0.065, 0.052, h, 36]} /></mesh>
    <mesh position={[x, TOP + h - 0.004, z]} material={CLAY.ink}><cylinderGeometry args={[0.057, 0.057, 0.006, 32]} /></mesh>
    {blades.map(([a, lean, l], i) => {
      const sway = 0.03 * Math.sin((2 * Math.PI * clk) / 240 + i * 1.3); // 240 divides 720: loops with the video
      return <group key={i} position={[x + 0.022 * Math.cos(a), TOP + h - 0.01, z + 0.022 * Math.sin(a)]} rotation={[0, -a, -(lean + sway), 'YXZ']}>
        <mesh position={[0, l / 2, 0]} scale={[0.017, l / 2, 0.006]} material={i % 2 ? CLAY.forest : CLAY.olive} castShadow receiveShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
      </group>;
    })}
  </group>;
}

/** Two sticky notes on the lower corner of the monitor bezel (the empty side of the editor). */
function StickyNotes() {
  const M = MONITOR, cy = M.bottom + M.h / 2;
  return <group position={[M.x, cy, M.z]} rotation={[0, 0, M.tilt]}>
    <RBox size={[0.003, 0.075, 0.075]} radius={0.001} position={[M.depth / 2 + 0.004, -M.h / 2 + 0.065, -M.w / 2 + 0.085]} rotation={[0.08, 0, 0]} material={CLAY.sandLight} />
    <RBox size={[0.003, 0.07, 0.07]} radius={0.001} position={[M.depth / 2 + 0.006, -M.h / 2 + 0.105, -M.w / 2 + 0.145]} rotation={[-0.1, 0, 0]} material={CLAY.oliveLight} />
  </group>;
}

/** Tray on the cabinet with a lidded jar and a second (olive) cup. */
function Tray() {
  const t = PROPS.tray, y = CABINET.top;
  return <group>
    <Contact at={[t.x, y, t.z]} size={[t.sx, t.sz]} opacity={0.22} spread={1.35} />
    <RBox size={[t.sx, 0.016, t.sz]} radius={0.007} position={[t.x, y + 0.008, t.z]} material={CLAY.sand} />
    <mesh position={[t.x - 0.01, y + 0.016 + 0.065, t.z - 0.06]} material={CLAY.machine} castShadow receiveShadow><cylinderGeometry args={[0.05, 0.05, 0.13, 36]} /></mesh>
    <mesh position={[t.x - 0.01, y + 0.016 + 0.137, t.z - 0.06]} material={CLAY.olive} castShadow receiveShadow><cylinderGeometry args={[0.053, 0.053, 0.016, 36]} /></mesh>
    <mesh position={[t.x + 0.01, y + 0.016 + 0.045, t.z + 0.07]} material={CLAY.olive} castShadow receiveShadow><cylinderGeometry args={[0.043, 0.037, 0.09, 32]} /></mesh>
    <mesh position={[t.x + 0.01, y + 0.016 + 0.087, t.z + 0.07]} material={CLAY.coffee}><cylinderGeometry args={[0.037, 0.037, 0.004, 28]} /></mesh>
  </group>;
}

/** Rug under the chair: sand field with an olive border. Thin (5 mm), so feet and wheels sit on it. */
function Rug() {
  const r = PROPS.rug, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, w = r.x1 - r.x0, d = r.z1 - r.z0;
  return <group>
    <RBox size={[w, r.h, d]} radius={0.0024} position={[cx, r.h / 2, cz]} material={CLAY.oliveLight} />
    <RBox size={[w - 0.07, 0.0012, d - 0.07]} radius={0.0005} position={[cx, r.h + 0.0006, cz]} material={CLAY.sandLight} />
  </group>;
}

/** Floor plant: tall sand pot, broad leaves in olive and forest that sway slowly. */
function FloorPlant({ clk }: { clk: number }) {
  const { x, z } = PROPS.floorPlant, h = 0.24;
  // [azimuth, tilt from vertical, length, width, stem]; the tallest tip stays ≈ 8 cm below the desk top, where the
  // left arm passes with the cup (scripts/check.ts)
  const leaves = [
    [0.2, 0.75, 0.24, 0.11, 0.22], [1.4, 0.9, 0.22, 0.1, 0.26], [2.6, 0.7, 0.24, 0.11, 0.2], [3.7, 0.95, 0.21, 0.1, 0.28],
    [4.8, 0.8, 0.23, 0.11, 0.24], [5.7, 1.05, 0.2, 0.09, 0.3], [0.9, 0.35, 0.2, 0.09, 0.34], [3.1, 0.4, 0.2, 0.09, 0.36],
  ] as const;
  return <group>
    <Contact at={[x, 0, z]} size={[0.26, 0.26]} opacity={0.28} spread={1.5} />
    <mesh position={[x, h / 2, z]} material={CLAY.sand} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.105, h, 40]} /></mesh>
    <mesh position={[x, h - 0.006, z]} material={CLAY.ink}><cylinderGeometry args={[0.118, 0.118, 0.01, 36]} /></mesh>
    {leaves.map(([a, tilt, len, width, stem], i) => {
      const sway = 0.025 * Math.sin((2 * Math.PI * clk) / 180 + i * 0.9); // 180 divides 720
      const base: [number, number, number] = [x + 0.03 * Math.cos(a), h + stem * 0.55, z + 0.03 * Math.sin(a)];
      return <group key={i}>
        <mesh position={[x + 0.015 * Math.cos(a), h + stem * 0.27, z + 0.015 * Math.sin(a)]} material={CLAY.olive}><cylinderGeometry args={[0.005, 0.006, stem * 0.55, 8]} /></mesh>
        <Leaf at={base} yaw={-a} tilt={Math.PI / 2 - tilt + sway} len={len} width={width} material={i % 3 === 1 ? CLAY.forest : CLAY.olive} />
      </group>;
    })}
  </group>;
}

export function Props({ t }: { t: number }) {
  const clk = frameOf(((t % 720) + 720) % 720);
  return <group>
    <DeskMat /><Notebook /><Lamp /><DeskPlant clk={clk} /><StickyNotes /><Tray /><Rug /><FloorPlant clk={clk} />
  </group>;
}
