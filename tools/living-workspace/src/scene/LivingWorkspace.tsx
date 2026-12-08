import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Color, DataTexture, HalfFloatType, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector2, WebGLRenderTarget, type Scene } from 'three';
import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { Character } from './Character';
import { KEY_LIGHT } from './clay';
import { Contact, SlabShadow } from './contact';
import { Cup } from './Cup';
import { BASE } from './layout';
import { rig } from './rig';
import { Chair, CoffeeStream, Set } from './Set';
import { cupAt, cupFrame, poseAt, streamAt, timeOf } from './timeline';

export const CANVAS = '#f6f4ef';
/** v4 lighting: soft key from the upper left, weaker warm fill (v3: hemi 2.05, key 1.22, floor shadow 0.11). */
export const LIGHT = { sky: '#fbf7f1', ground: '#b4aa9b', hemi: 1.6, key: 1.6, keyColor: '#fff7ee', fill: 0.62, shadowRadius: 30 };
/**
 * Camera looks along a fixed direction (same as v1). v5 only pans the target to re-centre the tighter scene and
 * zooms in ~14% (v4: target [-0.82, 0.24, -0.45], zoom 0.215); the content box of all beats keeps a margin.
 * v6: re-centred on the thinner slab and zoomed in 9% (v5: target [-0.70, 0.29, -0.61], zoom 0.245). The slab's
 * diagonal sets the width, so the zoom stops where it, with its soft shadow, keeps ≥ 2% of canvas on each side (a non-canvas pixel at the frame edge would show as a seam on the page).
 */
export const CAMERA = { target: [-0.82, 0.36, -0.54] as const, offset: [10.1, 7.05, 10.1] as const, zoom: 0.268 };

/** Fixed orthographic camera, gentle isometric (~28° elevation). Never moves. */
function Camera() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const [tx, ty, tz] = CAMERA.target, [ox, oy, oz] = CAMERA.offset;
    camera.position.set(tx + ox, ty + oy, tz + oz);
    camera.lookAt(tx, ty, tz);
    camera.zoom = size.width * CAMERA.zoom;
    camera.near = 0.1; camera.far = 60;
    camera.updateProjectionMatrix();
  }, [camera, size.width]);
  return null;
}

/** Soft ambient occlusion in creases and where surfaces meet (screen-space GTAO from three's examples; no new dependency). */
export const AO = { radius: 0.2, distanceExponent: 1.6, thickness: 0.6, scale: 1.0, samples: 24, intensity: 0.85 };
/**
 * Hides helper meshes (the invisible shadow-catcher floor, transparent contact pads) while the AO pass draws its
 * depth/normal buffer, so they neither occlude nor receive AO; shows them again afterwards. Tag: userData.noAO.
 */
class AOVisibility extends Pass {
  constructor(private scene: Scene, private visible: boolean) { super(); this.needsSwap = false; }
  render() { this.scene.traverse(o => { if (o.userData.noAO) o.visible = this.visible; }); }
}
/**
 * The denoise noise texture that GTAOPass builds draws from Math.random, so every render tab (Remotion renders in
 * parallel) got a different pattern and consecutive frames flickered. Rebuilt here from a fixed seed, same recipe.
 */
function seededDenoiseNoise(size = 64): DataTexture {
  let s = 0x2f6e2b1;
  const random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const simplex = new SimplexNoise({ random });
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) {
    const k = (i * size + j) * 4;
    data[k] = (simplex.noise(i, j) * 0.5 + 0.5) * 255;
    data[k + 1] = (simplex.noise(i + size, j) * 0.5 + 0.5) * 255;
    data[k + 2] = (simplex.noise(i, j + size) * 0.5 + 0.5) * 255;
    data[k + 3] = (simplex.noise(i + size, j + size) * 0.5 + 0.5) * 255;
  }
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true;
  return t;
}
function Occlusion() {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const px = gl.getDrawingBufferSize(new Vector2());
    const target = new WebGLRenderTarget(px.x, px.y, { type: HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    c.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, px.x, px.y);
    ao.output = GTAOPass.OUTPUT.Default;
    ao.pdNoiseTexture.dispose();
    ao.pdNoiseTexture = seededDenoiseNoise();
    ao.pdMaterial.uniforms.tNoise.value = ao.pdNoiseTexture;
    ao.blendIntensity = AO.intensity;
    ao.updateGtaoMaterial({ radius: AO.radius, distanceExponent: AO.distanceExponent, thickness: AO.thickness, scale: AO.scale, samples: AO.samples });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 4, normalPhi: 1, radius: 12 * size.width / 1200, rings: 3, samples: 24 }); // v5: smooths across rounded bevels (speckled lines); radius in pixels, so it scales with the render size (v6: 2× supersampled master)
    c.addPass(new AOVisibility(scene, false));
    c.addPass(ao);
    c.addPass(new AOVisibility(scene, true));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame(() => composer.render(), 1);
  return null;
}

function World() {
  const frame = useCurrentFrame();
  const t = timeOf(frame);
  const pose = poseAt(t);
  const cup = cupAt(t);
  const cf = cupFrame(t, pose, rig(pose).handL.palm);
  const stream = streamAt(t);
  const { scene } = useThree();
  useLayoutEffect(() => { scene.background = new Color(CANVAS); }, [scene]);
  return <>
    <Camera />
    <Occlusion />
    {/* v4: less fill, more key, so shadows and form read; ground colour of the sky light darkens undersides warmly */}
    <hemisphereLight args={[LIGHT.sky, LIGHT.ground, LIGHT.hemi]} />
    <directionalLight position={KEY_LIGHT as unknown as [number, number, number]} intensity={LIGHT.key} color={LIGHT.keyColor} castShadow
      shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-radius={LIGHT.shadowRadius} shadow-blurSamples={48} shadow-bias={-0.0006} shadow-normalBias={0.02}
      shadow-camera-left={-3.2} shadow-camera-right={3.2} shadow-camera-top={3.2} shadow-camera-bottom={-3.2} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={LIGHT.fill} color="#fff3e4" />
    <SlabShadow at={[BASE.cx, -BASE.thickness, BASE.cz]} size={[BASE.sx + 2 * BASE.lip, BASE.sz + 2 * BASE.lip]} />
    <Set t={t} />
    <Chair {...pose.chair} />
    <Character pose={pose} />
    {!cup.held && <Contact at={cup.rest} size={[0.12, 0.12]} opacity={0.26} spread={1.6} />}
    <Cup pivot={cf.pivot} yaw={cf.yaw} tilt={cf.tilt} fill={pose.fill} />
    {stream && <CoffeeStream top={stream[0]} bottom={stream[1]} />}
  </>;
}

export function LivingWorkspace() {
  const { width, height } = useVideoConfig();
  return <AbsoluteFill style={{ backgroundColor: CANVAS }}>
    <ThreeCanvas width={width} height={height} orthographic shadows="variance" gl={{ antialias: true }} linear={false} flat>
      <World />
    </ThreeCanvas>
  </AbsoluteFill>;
}
