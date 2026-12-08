import { BackSide, DoubleSide } from 'three';
import { CLAY } from './clay';

const WALL = CLAY.object.clone();
WALL.side = DoubleSide;
WALL.shadowSide = BackSide; // avoids self-shadow acne on the double-sided wall
import { CUP_GRIP } from './layout';
import type { V3 } from './vec';

/** Cup described by its bottom centre; `fill` 0–1 sets the visible coffee level. */
export function Cup({ bottom, yaw, tilt, fill }: { bottom: V3; yaw: number; tilt: number; fill: number }) {
  const h = 0.105;
  return <group position={bottom as unknown as [number, number, number]} rotation={[tilt, yaw, 0, 'YXZ']}>
    <group position={[0, CUP_GRIP, 0]} rotation={[0, 0, 0]}>
      <group position={[0, -CUP_GRIP, 0]}>
        <mesh position={[0, h / 2, 0]} material={WALL} castShadow receiveShadow><cylinderGeometry args={[0.06, 0.05, h, 32, 1, true]} /></mesh>
        <mesh position={[0, 0.004, 0]} material={CLAY.object} castShadow receiveShadow><cylinderGeometry args={[0.05, 0.05, 0.01, 32]} /></mesh>
        <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={CLAY.object} castShadow><torusGeometry args={[0.057, 0.0055, 8, 32]} /></mesh>
        {fill > 0.02 && (() => { const lvl = Math.min(fill, 0.95); const r = 0.05 + 0.01 * lvl - 0.004; return <mesh position={[0, h * lvl, 0]} material={CLAY.coffee}><cylinderGeometry args={[r, r, 0.004, 32]} /></mesh>; })()}
        <mesh position={[-0.058, h * 0.52, 0]} rotation={[0, 0, Math.PI / 2]} material={CLAY.object} castShadow><torusGeometry args={[0.028, 0.0105, 12, 24, Math.PI]} /></mesh>
      </group>
    </group>
  </group>;
}
