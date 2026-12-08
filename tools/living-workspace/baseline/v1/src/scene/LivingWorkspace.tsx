import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Color } from 'three';
import { Character, rig } from './Character';
import { Cup } from './Cup';
import { Contact } from './contact';
import { CUP_GRIP } from './layout';
import { Chair, Set } from './Set';
import { cupAt, poseAt, timeOf } from './timeline';
import { groupYaw, sub } from './vec';

export const CANVAS = '#f6f4ef';

/** Fixed orthographic camera, gentle isometric (~28° elevation). Never moves. */
function Camera() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.position.set(10, 7.5, 10);
    camera.lookAt(-0.1, 0.45, -0.1);
    camera.zoom = size.width * 0.168;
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
  const hand = rig(pose).armL.end;
  const cupBottom = cup.held ? sub(hand, [0, CUP_GRIP, 0]) : cup.bottom!;
  // Handle points away from the carrying (left) hand; rest yaw equals the yaw at pick-up/put-down so nothing pops.
  const cupYaw = Math.PI + (cup.held ? groupYaw(pose.yaw) : groupYaw(t >= 462 && t < 486 ? (3 * Math.PI) / 2 : Math.PI - 0.2));
  const { scene } = useThree();
  useLayoutEffect(() => { scene.background = new Color(CANVAS); }, [scene]);
  return <>
    <Camera />
    <hemisphereLight args={['#fffefb', '#e9e3d8', 2.1]} />
    <directionalLight position={[-3.2, 7, 1.6]} intensity={1.3} color="#fff8ee" castShadow
      shadow-mapSize-width={1536} shadow-mapSize-height={1536} shadow-radius={20} shadow-blurSamples={32} shadow-bias={-0.0004} shadow-normalBias={0.015}
      shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={0.28} color="#fff8ee" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]} receiveShadow><planeGeometry args={[7, 7]} /><shadowMaterial opacity={0.12} color="#6b5d4c" /></mesh>
    <Set />
    <Chair {...pose.chair} x={pose.chair.x} z={pose.chair.z} />
    <Character pose={pose} />
    {!cup.held && <Contact at={cupBottom} size={[0.12, 0.12]} opacity={0.28} spread={1.5} />}
    <Cup bottom={cupBottom} yaw={cupYaw} tilt={cup.held ? pose.cupTilt : 0} fill={pose.fill} />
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
