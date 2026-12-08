import { Color, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { BASE, CABINET, DESK, MACHINE, SAUCER, SEAT_TOP, SPOUT } from './layout';
import { CLAY, RBox } from './clay';
import { Contact } from './contact';
import { crtTexture } from './screen';

const deskCx = (DESK.x0 + DESK.x1) / 2, deskD = DESK.x1 - DESK.x0;

function Keyboard() {
  const keys = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) keys.push(<RBox key={`${row}-${col}`} size={[0.03, 0.016, 0.032]} radius={0.0075} material={CLAY.key} position={[-1.06 + row * 0.038, DESK.top + 0.034, -0.31 + col * 0.04]} />);
  return <group><RBox size={[0.19, 0.03, 0.52]} radius={0.014} position={[-1.0, DESK.top + 0.016, -0.09]} />{keys}</group>;
}

const SCREEN = { w: 0.36, h: 0.3 };
const screenMat = new MeshBasicMaterial({ map: crtTexture(SCREEN.w / SCREEN.h), transparent: true, toneMapped: false });
function Crt() {
  const x = -1.47, z = -0.08, y0 = DESK.top + 0.16;
  const vents = [0, 1, 2, 3, 4, 5].map(i => <RBox key={i} size={[0.18, 0.008, 0.012]} radius={0.004} material={CLAY.key} position={[x - 0.1, y0 + 0.505, z - 0.12 + i * 0.024]} />);
  return <group>
    <RBox size={[0.5, 0.16, 0.56]} radius={0.045} position={[-1.42, DESK.top + 0.08, z]} />
    <RBox size={[0.012, 0.03, 0.18]} radius={0.005} position={[-1.165, DESK.top + 0.1, z + 0.12]} material={CLAY.key} />
    <mesh position={[-1.168, DESK.top + 0.06, z - 0.17]} rotation={[0, 0, Math.PI / 2]} material={CLAY.key} castShadow><cylinderGeometry args={[0.012, 0.012, 0.01, 16]} /></mesh>
    <RBox size={[0.46, 0.46, 0.5]} radius={0.06} position={[x + 0.04, y0 + 0.24, z]} />
    <RBox size={[0.3, 0.34, 0.38]} radius={0.08} position={[x - 0.24, y0 + 0.22, z]} />
    {vents}
    {/* recessed bezel and the glass face */}
    <RBox size={[0.02, SCREEN.h + 0.04, SCREEN.w + 0.04]} radius={0.05} position={[x + 0.262, y0 + 0.245, z]} material={CLAY.bezel} />
    <mesh position={[x + 0.2735, y0 + 0.245, z]} rotation={[0, Math.PI / 2, 0]} material={screenMat}><planeGeometry args={[SCREEN.w, SCREEN.h]} /></mesh>
  </group>;
}

function Books() {
  const sizes: [number, number, number][] = [[0.34, 0.07, 0.27], [0.32, 0.065, 0.25], [0.35, 0.07, 0.26], [0.31, 0.06, 0.24]];
  let y = DESK.top;
  return <group>{sizes.map((s, i) => { const p = y + s[1] / 2; y += s[1] + 0.004; return <RBox key={i} size={s} radius={0.02} position={[-1.36 + (i % 2) * 0.012, p, 0.66 - i * 0.008]} rotation={[0, [0.05, -0.08, 0.1, -0.03][i], 0]} />; })}</group>;
}

function Desk() {
  return <group>
    <RBox size={[deskD + 0.04, DESK.thickness, DESK.z1 - DESK.z0]} radius={0.034} position={[deskCx, DESK.top - DESK.thickness / 2, (DESK.z0 + DESK.z1) / 2]} material={CLAY.furniture} />
    <RBox size={[deskD - 0.02, DESK.top - DESK.thickness, 0.48]} radius={0.045} position={[deskCx, (DESK.top - DESK.thickness) / 2, DESK.z1 - 0.25]} material={CLAY.furniture} />
    <RBox size={[deskD - 0.06, DESK.top - DESK.thickness, 0.06]} radius={0.028} position={[deskCx, (DESK.top - DESK.thickness) / 2, DESK.z0 + 0.05]} material={CLAY.furniture} />
    <Keyboard /><Crt /><Books />
    <Contact at={[deskCx, 0, DESK.z1 - 0.25]} size={[deskD - 0.02, 0.48]} opacity={0.26} spread={1.55} />
    <Contact at={[deskCx, 0, DESK.z0 + 0.05]} size={[deskD - 0.06, 0.08]} opacity={0.22} spread={2.1} />
    <Contact at={[-1.42, DESK.top, -0.08]} size={[0.5, 0.56]} opacity={0.26} spread={1.45} />
    <Contact at={[-1.0, DESK.top, -0.09]} size={[0.19, 0.52]} opacity={0.2} spread={1.55} />
    <Contact at={[-1.35, DESK.top, 0.65]} size={[0.34, 0.27]} opacity={0.22} spread={1.5} />
  </group>;
}

function Cabinet() {
  const cx = (CABINET.x0 + CABINET.x1) / 2, cz = (CABINET.z0 + CABINET.z1) / 2, w = CABINET.x1 - CABINET.x0, d = CABINET.z1 - CABINET.z0;
  return <group>
    <Contact at={[cx, 0, cz]} size={[w, d]} opacity={0.26} spread={1.45} />
    <RBox size={[w, CABINET.top - 0.04, d]} radius={0.055} position={[cx, (CABINET.top - 0.04) / 2, cz]} material={CLAY.furniture} />
    <RBox size={[w + 0.05, 0.05, d + 0.05]} radius={0.024} position={[cx, CABINET.top - 0.025, cz]} material={CLAY.furniture} />
    {[cx - w / 4, cx + w / 4].map(x => <group key={x}>
      <RBox size={[w / 2 - 0.06, CABINET.top - 0.17, 0.03]} radius={0.014} position={[x, (CABINET.top - 0.04) / 2 + 0.01, CABINET.z1 + 0.012]} material={CLAY.furniture} />
      <mesh position={[x + (x < cx ? w / 4 - 0.07 : -(w / 4 - 0.07)), CABINET.top * 0.62, CABINET.z1 + 0.035]} material={CLAY.object} castShadow><sphereGeometry args={[0.016, 16, 12]} /></mesh>
    </group>)}
  </group>;
}

function CoffeeMachine() {
  const y = CABINET.top, { x, z } = MACHINE;
  return <group>
    <Contact at={[x, y, z]} size={[0.32, 0.36]} opacity={0.26} spread={1.45} />
    <RBox size={[0.32, 0.04, 0.32]} radius={0.016} position={[x, y + 0.02, z + 0.03]} />
    <RBox size={[0.32, 0.44, 0.15]} radius={0.05} position={[x, y + 0.22, z - 0.06]} />
    <RBox size={[0.32, 0.13, 0.3]} radius={0.05} position={[x, y + 0.385, z + 0.02]} />
    <mesh position={[SPOUT[0], y + 0.305, SPOUT[2]]} material={CLAY.dark} castShadow><cylinderGeometry args={[0.018, 0.022, 0.035, 20]} /></mesh>
    {[-0.08, -0.02, 0.06].map(dx => <mesh key={dx} position={[x + dx, y + 0.39, z + 0.175]} rotation={[Math.PI / 2, 0, 0]} material={CLAY.object} castShadow><cylinderGeometry args={[0.022, 0.022, 0.02, 20]} /></mesh>)}
  </group>;
}

/** Thin, soft-edged stream (clay, a little darker than ivory) between two heights under the spout. */
const STREAM = new MeshStandardMaterial({ color: new Color('#c7b39c'), roughness: 0.85, metalness: 0 });
export function CoffeeStream({ top, bottom }: { top: number; bottom: number }) {
  const l = top - bottom;
  if (l < 0.003) return null;
  const rTop = 0.0058, rBot = 0.0044;
  return <group position={[SPOUT[0], 0, SPOUT[2]]}>
    <mesh material={STREAM} position={[0, (top + bottom) / 2, 0]}><cylinderGeometry args={[rTop, rBot, l, 20, 1]} /></mesh>
    <mesh material={STREAM} position={[0, top, 0]}><sphereGeometry args={[rTop, 16, 10]} /></mesh>
    <mesh material={STREAM} position={[0, bottom, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[rBot, 16, 10]} /></mesh>
  </group>;
}

export function Saucer() {
  return <><Contact at={SAUCER} size={[0.2, 0.2]} opacity={0.22} spread={1.5} /><mesh position={[SAUCER[0], SAUCER[1] + 0.009, SAUCER[2]]} material={CLAY.object} castShadow receiveShadow><cylinderGeometry args={[0.115, 0.095, 0.018, 40]} /></mesh></>;
}

export function Chair({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  const legs = [0, 1, 2, 3, 4].map(i => (i / 5) * Math.PI * 2 + 0.3);
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <Contact at={[0, 0, 0]} size={[0.5, 0.5]} opacity={0.18} spread={1.4} />
    {legs.map(a => <group key={a} rotation={[0, a, 0]}>
      <RBox size={[0.27, 0.035, 0.05]} radius={0.017} position={[0.13, 0.075, 0]} material={CLAY.furniture} />
      <mesh position={[0.25, 0.03, 0]} material={CLAY.furniture} castShadow receiveShadow><sphereGeometry args={[0.03, 16, 12]} /></mesh>
    </group>)}
    <mesh position={[0, 0.26, 0]} material={CLAY.furniture} castShadow><cylinderGeometry args={[0.03, 0.035, 0.34, 16]} /></mesh>
    <RBox size={[0.46, 0.075, 0.46]} radius={0.037} position={[0, SEAT_TOP - 0.038, 0]} material={CLAY.furniture} />
    <RBox size={[0.05, 0.2, 0.06]} radius={0.022} position={[0.21, SEAT_TOP + 0.08, 0]} material={CLAY.furniture} />
    <RBox size={[0.07, 0.4, 0.44]} radius={0.034} position={[0.25, SEAT_TOP + 0.33, 0]} rotation={[0, 0, -0.12]} material={CLAY.furniture} />
  </group>;
}

export function Set() {
  return <group>
    <RBox size={[BASE.size, BASE.thickness, BASE.size]} radius={0.13} position={[BASE.cx, -BASE.thickness / 2, BASE.cz]} material={CLAY.base} />
    <Desk /><Cabinet /><CoffeeMachine /><Saucer />
  </group>;
}
