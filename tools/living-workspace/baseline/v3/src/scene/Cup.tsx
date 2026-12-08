import { BackSide, DoubleSide } from 'three';
import { CLAY } from './clay';
import { CUP_GRIP, CUP_H, CUP_REACH } from './layout';
import { groupYaw, type V3 } from './vec';

const WALL = CLAY.object.clone();
WALL.side = DoubleSide;
WALL.shadowSide = BackSide; // avoids self-shadow acne on the double-sided wall
WALL.onBeforeCompile = CLAY.object.onBeforeCompile;
WALL.customProgramCacheKey = () => 'clay-wall';

/**
 * Cup drawn from the gripping palm: `pivot` is the palm centre, `yaw` the facing it was approached from.
 * The palm holds the handle from the figure's left, so the cup axis sits CUP_REACH to the figure's right of the palm
 * and the handle points back at the palm. `fill` 0–1 is the coffee level; `tilt` tips the rim toward the face.
 */
export function Cup({ pivot, yaw, tilt, fill }: { pivot: V3; yaw: number; tilt: number; fill: number }) {
  const h = CUP_H;
  const lvl = Math.min(fill, 0.95);
  const r = 0.05 + 0.01 * lvl - 0.004;
  // group local axes: +Z forward, +X the figure's left
  return <group position={pivot as unknown as [number, number, number]} rotation={[0, groupYaw(yaw), 0]}>
    <group rotation={[-tilt, 0, 0]}>
      <group position={[-CUP_REACH, -CUP_GRIP, 0]}>
        <mesh position={[0, h / 2, 0]} material={WALL} castShadow receiveShadow><cylinderGeometry args={[0.06, 0.05, h, 40, 1, true]} /></mesh>
        <mesh position={[0, 0.004, 0]} material={CLAY.object} castShadow receiveShadow><cylinderGeometry args={[0.05, 0.05, 0.01, 40]} /></mesh>
        <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={CLAY.object} castShadow><torusGeometry args={[0.057, 0.0065, 10, 40]} /></mesh>
        {fill > 0.02 && <mesh position={[0, h * lvl, 0]} material={CLAY.coffee}><cylinderGeometry args={[r, r, 0.004, 40]} /></mesh>}
        <mesh position={[0.056, h * 0.52, 0]} rotation={[0, 0, -Math.PI / 2]} material={CLAY.object} castShadow><torusGeometry args={[0.028, 0.0115, 12, 24, Math.PI]} /></mesh>
      </group>
    </group>
  </group>;
}
