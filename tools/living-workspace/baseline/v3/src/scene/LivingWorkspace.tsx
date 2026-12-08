import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Color } from 'three';
import { Character } from './Character';
import { KEY_LIGHT } from './clay';
import { Contact } from './contact';
import { Cup } from './Cup';
import { rig } from './rig';
import { Chair, CoffeeStream, Set } from './Set';
import { cupAt, cupFrame, poseAt, streamAt, timeOf } from './timeline';

export const CANVAS = '#f6f4ef';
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
    <hemisphereLight args={['#fffcf7', '#ece5da', 2.05]} />
    <directionalLight position={KEY_LIGHT as unknown as [number, number, number]} intensity={1.22} color="#fff6ea" castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-radius={26} shadow-blurSamples={40} shadow-bias={-0.0004} shadow-normalBias={0.015}
      shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={0.3} color="#fff3e4" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, -0.28, -0.4]} receiveShadow><planeGeometry args={[7, 7]} /><shadowMaterial opacity={0.11} color="#6b5d4c" /></mesh>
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
