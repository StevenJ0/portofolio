import { useMemo } from 'react';
import { DataTexture, MeshBasicMaterial, RGBAFormat, Color } from 'three';
import type { V3 } from './vec';

/** Procedural soft rounded-rectangle falloff (no image assets). */
function falloff(size = 128): DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = Math.abs((x + 0.5) / size * 2 - 1), w = Math.abs((y + 0.5) / size * 2 - 1);
    const qx = Math.max(u - 0.45, 0), qy = Math.max(w - 0.45, 0);
    const d = Math.hypot(qx, qy) / 0.55; // 0 inside core → 1 at edge
    const a = Math.pow(Math.max(0, 1 - d), 2.2) * (u > 0.999 || w > 0.999 ? 0 : 1);
    const i = (y * size + x) * 4; data[i] = data[i + 1] = data[i + 2] = Math.round(a * 255); data[i + 3] = 255; // alphaMap samples the green channel
  }
  const t = new DataTexture(data, size, size, RGBAFormat); t.needsUpdate = true; return t;
}
const TEX = falloff();
/** v4: contact pads are deepened uniformly (the brief asked for stronger contact shadows); still soft-edged. */
export const CONTACT_GAIN = 1.3;
const materials = new Map<number, MeshBasicMaterial>();
const matFor = (opacity: number) => {
  const key = Math.round(opacity * 100);
  if (!materials.has(key)) materials.set(key, new MeshBasicMaterial({ color: new Color('#6e6253'), alphaMap: TEX, transparent: true, opacity: key / 100, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return materials.get(key)!;
};

/** Soft occlusion pad on a horizontal surface; `size` is the occluder footprint (x, z). */
export function Contact({ at, size, opacity = 0.22, spread = 1.5, yaw = 0 }: { at: V3; size: [number, number]; opacity?: number; spread?: number; yaw?: number }) {
  const material = useMemo(() => matFor(Math.min(0.5, opacity * CONTACT_GAIN)), [opacity]);
  return <mesh position={[at[0], at[1] + 0.0015, at[2]]} rotation={[-Math.PI / 2, 0, yaw]} material={material} renderOrder={1} userData={{ noAO: true }}>
    <planeGeometry args={[size[0] * spread, size[1] * spread]} />
  </mesh>;
}
