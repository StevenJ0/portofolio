import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Color, HalfFloatType, Vector2, WebGLRenderTarget, type Scene } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { Character } from './Character';
import { KEY_LIGHT } from './clay';
import { Contact } from './contact';
import { Cup } from './Cup';
import { rig } from './rig';
import { Chair, CoffeeStream, Set } from './Set';
import { cupAt, cupFrame, poseAt, streamAt, timeOf } from './timeline';

export const CANVAS = '#f6f4ef';
/** v4 lighting: soft key from the upper left, weaker warm fill (v3: hemi 2.05, key 1.22, floor shadow 0.11). */
export const LIGHT = { sky: '#fbf7f1', ground: '#b4aa9b', hemi: 1.6, key: 1.6, keyColor: '#fff7ee', fill: 0.4, shadowRadius: 22, floorShadow: 0.24 };
/** Camera looks along a fixed direction (same as v1); only the target moved with the re-centred base. */
export const CAMERA = { target: [-0.82, 0.24, -0.45] as const, offset: [10.1, 7.05, 10.1] as const, zoom: 0.215 };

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
export const AO = { radius: 0.2, distanceExponent: 1.6, thickness: 0.6, scale: 1.0, samples: 16, intensity: 0.85 };
/**
 * Hides helper meshes (the invisible shadow-catcher floor, transparent contact pads) while the AO pass draws its
 * depth/normal buffer, so they neither occlude nor receive AO; shows them again afterwards. Tag: userData.noAO.
 */
class AOVisibility extends Pass {
  constructor(private scene: Scene, private visible: boolean) { super(); this.needsSwap = false; }
  render() { this.scene.traverse(o => { if (o.userData.noAO) o.visible = this.visible; }); }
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
    ao.blendIntensity = AO.intensity;
    ao.updateGtaoMaterial({ radius: AO.radius, distanceExponent: AO.distanceExponent, thickness: AO.thickness, scale: AO.scale, samples: AO.samples });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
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
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, -0.28, -0.4]} receiveShadow userData={{ noAO: true }}><planeGeometry args={[7, 7]} /><shadowMaterial opacity={LIGHT.floorShadow} color="#5f5243" /></mesh>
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
