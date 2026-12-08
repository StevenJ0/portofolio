import { useMemo } from 'react';
import { CapsuleGeometry, Color, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { len, norm, sub, type V3 } from './vec';

/** Direction toward the key light (upper left of the frame). Shared with the scene's directional light. */
export const KEY_LIGHT: V3 = [-3.2, 7, 1.6];

const GLSL_NOISE = /* glsl */ `
varying vec3 vClayWorld;
uniform vec3 uKeyDir;
uniform float uSSS, uWarm, uBump, uTone;
float clayHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float clayNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(clayHash(i), clayHash(i + vec3(1, 0, 0)), f.x), mix(clayHash(i + vec3(0, 1, 0)), clayHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(clayHash(i + vec3(0, 0, 1)), clayHash(i + vec3(1, 0, 1)), f.x), mix(clayHash(i + vec3(0, 1, 1)), clayHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float clayFbm(vec3 p) { return 0.62 * clayNoise(p) + 0.38 * clayNoise(p * 2.17 + 3.1); }
`;

/**
 * Turns a standard material into soft clay:
 *  - soft procedural surface noise (world-space, so every object shares one scale): ~3.5 cm undulation in the normal
 *    (v3: larger and weaker than v2's 1.6 cm, which read as bumpy up close),
 *    very low-frequency tone variation in the colour;
 *  - fake subsurface: the lit side brightens warmly toward silhouettes instead of ending in a hard edge;
 *  - the shadow side is warmed slightly, as light bleeding through clay would.
 */
const shared = {
  uKeyDir: { value: new Vector3(...KEY_LIGHT).normalize() },
  uSSS: { value: 0.22 }, uWarm: { value: 0.045 }, uBump: { value: 0.045 }, uTone: { value: 0.035 },
};
function clayify(m: MeshStandardMaterial, bump = 1): MeshStandardMaterial {
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared, { uBump: { value: shared.uBump.value * bump } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClayWorld;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvClayWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + uTone * (clayNoise(vClayWorld * 6.0) - 0.5);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec3 q = vClayWorld * 28.0; float e = 0.35; float c = clayFbm(q);
  vec3 g = vec3(clayFbm(q + vec3(e, 0, 0)) - c, clayFbm(q + vec3(0, e, 0)) - c, clayFbm(q + vec3(0, 0, e)) - c) / e;
  vec3 gv = (viewMatrix * vec4(g, 0.0)).xyz;
  normal = normalize(normal - uBump * (gv - dot(gv, normal) * normal));
}`)
      .replace('#include <opaque_fragment>', `{
  vec3 V = normalize(vViewPosition);
  vec3 Lv = normalize((viewMatrix * vec4(uKeyDir, 0.0)).xyz);
  float ndl = dot(normal, Lv);
  float rim = pow(1.0 - saturate(dot(normal, V)), 2.4);
  outgoingLight += uSSS * rim * smoothstep(-0.3, 0.7, ndl) * vec3(1.0, 0.95, 0.88) * diffuseColor.rgb;
  outgoingLight += uWarm * (1.0 - smoothstep(-0.2, 0.6, ndl)) * vec3(1.0, 0.9, 0.8) * diffuseColor.rgb;
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `clay-${bump}`;
  return m;
}
const mat = (hex: string, roughness = 0.92, bump = 1) => clayify(new MeshStandardMaterial({ color: new Color(hex), roughness, metalness: 0 }), bump);

/**
 * v4 palette, derived from the site palette (canvas #f6f4ef, paper #faf8f2, line #c8c2b7, muted #656057,
 * olive #4b5944, forest #26382f, ink #282822, warm clay #c7b39c). These are albedos: the values the eye reads in
 * the frame come out of the lighting, so they were tuned against renders (see the v4 notes), not copied 1:1.
 * Low saturation throughout; nothing reaches pure white.
 */
export const PALETTE = {
  base: '#e6e1d7',      // one step below the page canvas
  desk: '#f3eee5',      // ivory, light
  cabinet: '#e3dbce',   // ivory, one level darker than the desk
  machine: '#efeae2',   // paper-ivory appliance on the darker cabinet
  chair: '#c9c1b3',     // line / sand: darker than the desk, lighter than the shirt
  shirt: '#737f64',     // olive #4b5944 lifted so it reads as soft clay
  pants: '#968e82',     // warm taupe from muted #656057
  shoe: '#6e675d',
  skin: '#e0ccb8',
  hair: '#dad3c8',      // unchanged: light warm grey
  monitor: '#c6bfb2',   // monitor shell, stand, keyboard deck: a step darker than the furniture
  bezel: '#9a9386',
  key: '#e6e0d4',
  mouse: '#cfc8bb',
  cup: '#c7b39c',       // warm clay
  coffee: '#987a60',    // cup contents and the stream (same material)
  saucer: '#d6c8b3',
  books: ['#dac9ae', '#c7b39c', '#66745c', '#e4d8c4'],
} as const;

// Matte warm clay. Value steps (not hue) separate furniture; the olive shirt is the one colour accent.
export const CLAY = {
  base: mat(PALETTE.base),
  furniture: mat(PALETTE.desk),
  cabinet: mat(PALETTE.cabinet),
  machine: mat(PALETTE.machine),
  chair: mat(PALETTE.chair),
  object: mat(PALETTE.machine),
  shirt: mat(PALETTE.shirt),
  skin: mat(PALETTE.skin),
  cloth: mat(PALETTE.pants),
  shoe: mat(PALETTE.shoe),
  hair: mat(PALETTE.hair, 0.95, 1.2),
  monitor: mat(PALETTE.monitor, 0.88),
  bezel: mat(PALETTE.bezel, 0.85),
  dark: mat('#5d544b', 0.8),
  coffee: mat(PALETTE.coffee, 0.8, 0.3),
  cup: mat(PALETTE.cup, 0.88),
  saucer: mat(PALETTE.saucer),
  key: mat(PALETTE.key),
  mouse: mat(PALETTE.mouse),
  books: PALETTE.books.map(c => mat(c)),
};

type BoxProps = { size: V3; radius?: number; position?: V3; rotation?: V3; material?: MeshStandardMaterial };
export function RBox({ size, radius = 0.03, position = [0, 0, 0], rotation = [0, 0, 0], material = CLAY.object }: BoxProps) {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 6, Math.min(radius, Math.min(...size) / 2 - 1e-4)), [size[0], size[1], size[2], radius]);
  return <mesh geometry={geo} material={material} position={position as unknown as [number, number, number]} rotation={rotation as unknown as [number, number, number]} castShadow receiveShadow />;
}

const Y = new Vector3(0, 1, 0);
const capsules = new Map<string, BufferGeometry>();
const capsule = (radius: number, length: number) => {
  const key = `${radius.toFixed(4)}:${length.toFixed(3)}`;
  if (!capsules.has(key)) capsules.set(key, new CapsuleGeometry(radius, length, 10, 20));
  return capsules.get(key)!;
};
/** Capsule spanning two world points. */
export function Limb({ a, b, radius, material = CLAY.shirt }: { a: V3; b: V3; radius: number; material?: MeshStandardMaterial }) {
  const d = sub(b, a);
  const length = Math.max(len(d), 1e-3);
  const n = norm(d);
  const q = new Quaternion().setFromUnitVectors(Y, new Vector3(n[0], n[1], n[2]));
  return <mesh geometry={capsule(radius, Math.round(length * 1000) / 1000)} material={material} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow receiveShadow />;
}

export function Ball({ at, radius, material = CLAY.shirt, scale = [1, 1, 1] }: { at: V3; radius: number; material?: MeshStandardMaterial; scale?: V3 }) {
  return <mesh material={material} position={at as unknown as [number, number, number]} scale={scale as unknown as [number, number, number]} castShadow receiveShadow><sphereGeometry args={[radius, 32, 24]} /></mesh>;
}
