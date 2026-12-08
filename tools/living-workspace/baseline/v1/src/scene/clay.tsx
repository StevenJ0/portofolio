import { useMemo } from 'react';
import { CapsuleGeometry, Color, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { len, norm, sub, type V3 } from './vec';

const mat = (hex: string, roughness = 0.9) => new MeshStandardMaterial({ color: new Color(hex), roughness, metalness: 0 });

// Warm ivory clay family, matte. Small value shifts separate objects without adding colour.
export const CLAY = {
  base: mat('#f1eee8'),
  furniture: mat('#f1eee8'),
  object: mat('#f0ece5'),
  body: mat('#f1ede6'),
  cloth: mat('#ebe7df'),
  hair: mat('#bdb8af'),
  screen: mat('#bcb8b0', 0.7),
  dark: mat('#5d544b', 0.8),
  coffee: mat('#4a3c31', 0.6),
  key: mat('#e9e5dd'),
};

type BoxProps = { size: V3; radius?: number; position?: V3; rotation?: V3; material?: MeshStandardMaterial };
export function RBox({ size, radius = 0.03, position = [0, 0, 0], rotation = [0, 0, 0], material = CLAY.object }: BoxProps) {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, Math.min(radius, Math.min(...size) / 2 - 1e-4)), [size[0], size[1], size[2], radius]);
  return <mesh geometry={geo} material={material} position={position as unknown as [number, number, number]} rotation={rotation as unknown as [number, number, number]} castShadow receiveShadow />;
}

const Y = new Vector3(0, 1, 0);
/** Capsule spanning two world points. */
export function Limb({ a, b, radius, material = CLAY.body }: { a: V3; b: V3; radius: number; material?: MeshStandardMaterial }) {
  const d = sub(b, a);
  const length = Math.max(len(d), 1e-3);
  const n = norm(d);
  const q = new Quaternion().setFromUnitVectors(Y, new Vector3(n[0], n[1], n[2]));
  const geo = useMemo(() => new CapsuleGeometry(radius, Math.round(length * 1000) / 1000, 8, 16), [radius, Math.round(length * 1000)]);
  return <mesh geometry={geo} material={material} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow receiveShadow />;
}

export function Ball({ at, radius, material = CLAY.body, scale = [1, 1, 1] }: { at: V3; radius: number; material?: MeshStandardMaterial; scale?: V3 }) {
  return <mesh material={material} position={at as unknown as [number, number, number]} scale={scale as unknown as [number, number, number]} castShadow receiveShadow><sphereGeometry args={[radius, 32, 24]} /></mesh>;
}
