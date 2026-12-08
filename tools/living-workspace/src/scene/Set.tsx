import { BASE, CABINET, DESK, DESK_END, KEYBOARD, MACHINE, MONITOR, MOUSE, SAUCER, SEAT_TOP, SPOUT } from './layout';
import { CLAY, RBox } from './clay';
import { Contact } from './contact';
import { Screen } from './screen';
import { Props } from './Props';

const deskCx = (DESK.x0 + DESK.x1) / 2, deskD = DESK.x1 - DESK.x0;

function Keyboard() {
  const K = KEYBOARD, y = DESK.top + K.base + K.keyH / 2 - 0.0015;
  const keys = [];
  for (let row = 0; row < K.rows; row++) for (let col = 0; col < K.cols; col++) {
    const x = K.rowX0 + row * K.rowStep, z = K.colZ0 + col * K.colStep;
    if (row === K.rows - 1 && col >= 3 && col <= 8) { // space bar in the row nearest the typist
      if (col === 3) keys.push(<RBox key="space" size={[K.keyX, K.keyH, 5 * K.colStep + K.keyZ]} radius={0.0035} material={CLAY.key} position={[x, y, K.colZ0 + 5.5 * K.colStep]} />);
      continue;
    }
    keys.push(<RBox key={`${row}-${col}`} size={[K.keyX, K.keyH, K.keyZ]} radius={0.0035} material={CLAY.key} position={[x, y, z]} />);
  }
  return <group>
    <RBox size={[K.sx, K.base, K.sz]} radius={0.006} position={[K.cx, DESK.top + K.base / 2, K.cz]} material={CLAY.kbDeck} />
    {keys}
  </group>;
}

/** Thin flat monitor with a narrow, slightly darker bezel on a slim stand. No logos. */
function Monitor({ t }: { t: number }) {
  const M = MONITOR, cy = M.bottom + M.h / 2;
  return <group>
    <RBox size={[0.17, 0.012, 0.24]} radius={0.006} position={[M.x - 0.035, DESK.top + 0.006, M.z]} material={CLAY.monitor} />
    <RBox size={[0.016, 0.32, 0.065]} radius={0.0075} position={[M.x - 0.05, DESK.top + 0.17, M.z]} rotation={[0, 0, M.tilt]} material={CLAY.monitor} />
    <group position={[M.x, cy, M.z]} rotation={[0, 0, M.tilt]}>
      <RBox size={[M.depth, M.h, M.w]} radius={0.014} material={CLAY.monitor} />
      <RBox size={[0.03, M.h * 0.5, M.w * 0.42]} radius={0.014} position={[-M.depth / 2 - 0.01, -0.02, 0]} material={CLAY.monitor} />
      <RBox size={[0.006, M.h - 0.003, M.w - 0.003]} radius={0.013} position={[M.depth / 2 - 0.0015, 0, 0]} material={CLAY.bezel} />
      <Screen t={t} width={M.w - 2 * M.bezel} height={M.h - 2 * M.bezel} position={[M.depth / 2 + 0.0018, 0, 0]} />
    </group>
  </group>;
}

function Mouse() {
  return <mesh position={[MOUSE[0], MOUSE[1] + 0.014, MOUSE[2]]} scale={[1.55, 0.52, 1]} material={CLAY.mouse} castShadow receiveShadow><sphereGeometry args={[0.031, 32, 20]} /></mesh>;
}

/** Book stack near the front-left end of the desk (follows the desk end). */
const BOOKS_Z = DESK.z1 - 0.29;
function Books() {
  const sizes: [number, number, number][] = [[0.34, 0.07, 0.27], [0.32, 0.065, 0.25], [0.35, 0.07, 0.26], [0.31, 0.06, 0.24]];
  let y = DESK.top;
  return <group>{sizes.map((s, i) => { const p = y + s[1] / 2; y += s[1] + 0.004; return <RBox key={i} size={s} radius={0.02} position={[-1.36 + (i % 2) * 0.012, p, BOOKS_Z - i * 0.008]} rotation={[0, [0.05, -0.08, 0.1, -0.03][i], 0]} material={CLAY.books[i]} />; })}</group>;
}

/** v5: the desk top and its end panel run 3 cm into the cabinet, so desk and cabinet meet without a visible gap or groove. */
const JOIN = 0.03;
function Desk({ t }: { t: number }) {
  return <group>
    <RBox size={[deskD + 0.04, DESK.thickness, DESK.z1 - DESK.z0 + JOIN]} radius={0.034} position={[deskCx, DESK.top - DESK.thickness / 2, (DESK.z0 - JOIN + DESK.z1) / 2]} material={CLAY.furniture} />
    <RBox size={[deskD - 0.02, DESK.top - DESK.thickness, 0.48]} radius={0.045} position={[deskCx, (DESK.top - DESK.thickness) / 2, DESK.z1 - 0.25]} material={CLAY.furniture} />
    <RBox size={[deskD - 0.02, DESK.top - DESK.thickness, DESK_END.thickness + JOIN]} radius={0.018} position={[deskCx, (DESK.top - DESK.thickness) / 2, DESK.z0 + (DESK_END.thickness - JOIN) / 2]} material={CLAY.furniture} />
    <Keyboard /><Monitor t={t} /><Mouse /><Books />
    <Contact at={[deskCx, 0, DESK.z1 - 0.25]} size={[deskD - 0.02, 0.48]} opacity={0.26} spread={1.55} />
    <Contact at={[deskCx, 0, DESK.z0 + DESK_END.thickness / 2]} size={[deskD - 0.02, DESK_END.thickness]} opacity={0.24} spread={1.8} />
    <Contact at={[MONITOR.x - 0.035, DESK.top, MONITOR.z]} size={[0.17, 0.24]} opacity={0.22} spread={1.6} />
    <Contact at={[KEYBOARD.cx, DESK.top, KEYBOARD.cz]} size={[KEYBOARD.sx, KEYBOARD.sz]} opacity={0.16} spread={1.35} />
    <Contact at={MOUSE} size={[0.09, 0.06]} opacity={0.18} spread={1.6} />
    <Contact at={[-1.35, DESK.top, BOOKS_Z - 0.01]} size={[0.34, 0.27]} opacity={0.22} spread={1.5} />
  </group>;
}

function Cabinet() {
  const cx = (CABINET.x0 + CABINET.x1) / 2, cz = (CABINET.z0 + CABINET.z1) / 2, w = CABINET.x1 - CABINET.x0, d = CABINET.z1 - CABINET.z0;
  return <group>
    <Contact at={[cx, 0, cz]} size={[w, d]} opacity={0.26} spread={1.45} />
    <RBox size={[w, CABINET.top - 0.04, d]} radius={0.055} position={[cx, (CABINET.top - 0.04) / 2, cz]} material={CLAY.cabinet} />
    <RBox size={[w + 0.05, 0.05, d + 0.05]} radius={0.024} position={[cx, CABINET.top - 0.025, cz]} material={CLAY.cabinet} />
    {/* two doors on the open part of the +z face, beyond the desk front */}
    {(() => { const a = DESK.x1 + 0.03, dw = (CABINET.x1 - 0.03 - a) / 2; return [a + dw / 2, a + 1.5 * dw].map((x, i) => <group key={x}>
      <RBox size={[dw - 0.02, CABINET.top - 0.17, 0.03]} radius={0.014} position={[x, (CABINET.top - 0.04) / 2 + 0.01, CABINET.z1 + 0.012]} material={CLAY.cabinet} />
      <mesh position={[x + (i === 0 ? dw / 2 - 0.05 : -(dw / 2 - 0.05)), CABINET.top * 0.62, CABINET.z1 + 0.035]} material={CLAY.machine} castShadow><sphereGeometry args={[0.016, 16, 12]} /></mesh>
    </group>); })()}
  </group>;
}

function CoffeeMachine() {
  const y = CABINET.top, { x, z } = MACHINE;
  return <group>
    <Contact at={[x, y, z]} size={[0.32, 0.36]} opacity={0.26} spread={1.45} />
    <RBox size={[0.32, 0.04, 0.32]} radius={0.016} position={[x, y + 0.02, z + 0.03]} material={CLAY.machine} />
    <RBox size={[0.32, 0.44, 0.15]} radius={0.05} position={[x, y + 0.22, z - 0.06]} material={CLAY.machine} />
    <RBox size={[0.32, 0.13, 0.3]} radius={0.05} position={[x, y + 0.385, z + 0.02]} material={CLAY.machine} />
    <mesh position={[SPOUT[0], y + 0.305, SPOUT[2]]} material={CLAY.dark} castShadow><cylinderGeometry args={[0.018, 0.022, 0.035, 20]} /></mesh>
    {[-0.08, -0.02, 0.06].map(dx => <mesh key={dx} position={[x + dx, y + 0.39, z + 0.175]} rotation={[Math.PI / 2, 0, 0]} material={CLAY.monitor} castShadow><cylinderGeometry args={[0.022, 0.022, 0.02, 20]} /></mesh>)}
  </group>;
}

/** Thin, soft-edged stream between two heights under the spout, in the same clay colour as the coffee in the cup. */
const STREAM = CLAY.coffee;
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
  return <><Contact at={SAUCER} size={[0.2, 0.2]} opacity={0.22} spread={1.5} /><mesh position={[SAUCER[0], SAUCER[1] + 0.009, SAUCER[2]]} material={CLAY.saucer} castShadow receiveShadow><cylinderGeometry args={[0.115, 0.095, 0.018, 40]} /></mesh></>;
}

export function Chair({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  const legs = [0, 1, 2, 3, 4].map(i => (i / 5) * Math.PI * 2 + 0.3);
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <Contact at={[0, 0, 0]} size={[0.5, 0.5]} opacity={0.18} spread={1.4} />
    {legs.map(a => <group key={a} rotation={[0, a, 0]}>
      <RBox size={[0.27, 0.035, 0.05]} radius={0.017} position={[0.13, 0.075, 0]} material={CLAY.chair} />
      <mesh position={[0.25, 0.03, 0]} material={CLAY.chair} castShadow receiveShadow><sphereGeometry args={[0.03, 16, 12]} /></mesh>
    </group>)}
    <mesh position={[0, 0.26, 0]} material={CLAY.chair} castShadow><cylinderGeometry args={[0.03, 0.035, 0.34, 16]} /></mesh>
    <RBox size={[0.46, 0.075, 0.46]} radius={0.037} position={[0, SEAT_TOP - 0.038, 0]} material={CLAY.chair} />
    <RBox size={[0.05, 0.2, 0.06]} radius={0.022} position={[0.21, SEAT_TOP + 0.08, 0]} material={CLAY.chair} />
    <RBox size={[0.07, 0.4, 0.44]} radius={0.034} position={[0.25, SEAT_TOP + 0.33, 0]} rotation={[0, 0, -0.12]} material={CLAY.chair} />
  </group>;
}

export function Set({ t }: { t: number }) {
  return <group>
    {/* notebook slab: page block on a darker cover board that shows as a thin line along the bottom edge */}
    <RBox size={[BASE.sx, BASE.thickness - BASE.cover, BASE.sz]} radius={BASE.radius} position={[BASE.cx, -(BASE.thickness - BASE.cover) / 2, BASE.cz]} material={CLAY.base} />
    <RBox size={[BASE.sx + 2 * BASE.lip, BASE.cover, BASE.sz + 2 * BASE.lip]} radius={BASE.cover / 2 - 0.001} position={[BASE.cx, -BASE.thickness + BASE.cover / 2, BASE.cz]} material={CLAY.cover} />
    <Desk t={t} /><Cabinet /><CoffeeMachine /><Saucer /><Props t={t} />
  </group>;
}
