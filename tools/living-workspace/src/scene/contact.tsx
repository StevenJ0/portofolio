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

/**
 * v6: soft shadow of the thin slab on the page, replacing the shadow-catching floor. With the slab only 5 cm thick,
 * that floor also caught the long shadows of the figure and the chair past the slab's edge, which read as smudges on
 * the page. This pad hugs the outline instead: darkest at the edge, gone `reach` metres out, shifted a little away
 * from the key light so the slab still sits in the same light as everything on it.
 */
export function SlabShadow({ at, size, reach = 0.11, shift = [0.018, -0.009], opacity = 0.3 }: { at: V3; size: [number, number]; reach?: number; shift?: [number, number]; opacity?: number }) {
  const [w, d] = [size[0] + 2 * reach, size[1] + 2 * reach];
  const material = useMemo(() => {
    const nx = 512, nz = Math.round(512 * d / w), data = new Uint8Array(nx * nz * 4);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = Math.abs(((i + 0.5) / nx - 0.5) * w) - size[0] / 2, z = Math.abs(((j + 0.5) / nz - 0.5) * d) - size[1] / 2;
      const out = Math.hypot(Math.max(x, 0), Math.max(z, 0)) / reach; // 0 at the slab outline → 1 at the pad edge
      const a = Math.pow(Math.max(0, 1 - out), 2.6);
      const k = (j * nx + i) * 4; data[k] = data[k + 1] = data[k + 2] = Math.round(a * 255); data[k + 3] = 255;
    }
    const tex = new DataTexture(data, nx, nz, RGBAFormat); tex.needsUpdate = true;
    return new MeshBasicMaterial({ color: new Color('#6e6253'), alphaMap: tex, transparent: true, opacity, depthWrite: false });
  }, [w, d, size[0], size[1], reach, opacity]);
  // plane local y maps to −z after the rotation; texture row j runs along local +y
  return <mesh position={[at[0] + shift[0], at[1] + 0.0005, at[2] + shift[1]]} rotation={[-Math.PI / 2, 0, 0]} material={material} userData={{ noAO: true }}>
    <planeGeometry args={[w, d]} />
  </mesh>;
}

/** Soft occlusion pad on a horizontal surface; `size` is the occluder footprint (x, z). */
export function Contact({ at, size, opacity = 0.22, spread = 1.5, yaw = 0 }: { at: V3; size: [number, number]; opacity?: number; spread?: number; yaw?: number }) {
  const material = useMemo(() => matFor(Math.min(0.5, opacity * CONTACT_GAIN)), [opacity]);
  return <mesh position={[at[0], at[1] + 0.0015, at[2]]} rotation={[-Math.PI / 2, 0, yaw]} material={material} renderOrder={1} userData={{ noAO: true }}>
    <planeGeometry args={[size[0] * spread, size[1] * spread]} />
  </mesh>;
}
