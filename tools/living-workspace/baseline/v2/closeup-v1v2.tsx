// Debug-only close-up renders for before/after evidence (not part of the video).
// A perspective camera looks at one detail of the v1 (baseline) or v2 (current) scene at a given loop frame.
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { Color, PerspectiveCamera } from 'three';
import { Character as C1, rig as rig1 } from '../../baseline/v1/src/scene/Character';
import { Cup as Cup1 } from '../../baseline/v1/src/scene/Cup';
import { CUP_GRIP as GRIP1 } from '../../baseline/v1/src/scene/layout';
import { Chair as Chair1, Set as Set1 } from '../../baseline/v1/src/scene/Set';
import { cupAt as cupAt1, poseAt as pose1, timeOf as time1 } from '../../baseline/v1/src/scene/timeline';
import { groupYaw as gy1, sub as sub1 } from '../../baseline/v1/src/scene/vec';
import { Character as C2 } from '../../src/scene/Character';
import { Cup as Cup2 } from '../../src/scene/Cup';
import { rig as rig2 } from '../../src/scene/rig';
import { Chair as Chair2, CoffeeStream, Set as Set2 } from '../../src/scene/Set';
import { cupAt as cupAt2, cupFrame, poseAt as pose2, streamAt, timeOf as time2 } from '../../src/scene/timeline';
import { KEY_LIGHT } from '../../src/scene/clay';

type Shot = { frame: number; eye: [number, number, number]; target: [number, number, number]; fov: number };
type Props = { version: 'v1' | 'v2'; shots: Shot[] };

function Cam({ eye, target, fov }: Omit<Shot, 'frame'>) {
  const { camera, scene } = useThree();
  useLayoutEffect(() => {
    const c = camera as PerspectiveCamera;
    c.position.set(...eye); c.lookAt(...target); c.fov = fov; c.near = 0.01; c.far = 50; c.updateProjectionMatrix();
    scene.background = new Color('#f6f4ef');
  }, [camera, scene, eye, target, fov]);
  return null;
}

function V1({ frame }: { frame: number }) {
  const t = time1(frame), pose = pose1(t), cup = cupAt1(t);
  const hand = rig1(pose).armL.end;
  const bottom = cup.held ? sub1(hand, [0, GRIP1, 0]) : cup.bottom!;
  const yaw = Math.PI + (cup.held ? gy1(pose.yaw) : gy1(t >= 462 && t < 486 ? (3 * Math.PI) / 2 : Math.PI - 0.2));
  return <>
    <hemisphereLight args={['#fffefb', '#e9e3d8', 2.1]} />
    <directionalLight position={[-3.2, 7, 1.6]} intensity={1.3} color="#fff8ee" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-radius={20} shadow-blurSamples={32} shadow-bias={-0.0004} shadow-normalBias={0.015} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={0.28} color="#fff8ee" />
    <Set1 /><Chair1 {...pose.chair} /><C1 pose={pose} />
    <Cup1 bottom={bottom} yaw={yaw} tilt={cup.held ? pose.cupTilt : 0} fill={pose.fill} />
  </>;
}
function V2({ frame }: { frame: number }) {
  const t = time2(frame), pose = pose2(t), cup = cupAt2(t);
  const cf = cupFrame(t, pose, rig2(pose).handL.palm), stream = streamAt(t);
  void cup;
  return <>
    <hemisphereLight args={['#fffcf7', '#ece5da', 2.05]} />
    <directionalLight position={KEY_LIGHT as unknown as [number, number, number]} intensity={1.22} color="#fff6ea" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-radius={26} shadow-blurSamples={40} shadow-bias={-0.0004} shadow-normalBias={0.015} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={0.3} color="#fff3e4" />
    <Set2 /><Chair2 {...pose.chair} /><C2 pose={pose} />
    <Cup2 pivot={cf.pivot} yaw={cf.yaw} tilt={cf.tilt} fill={pose.fill} />
    {stream && <CoffeeStream top={stream[0]} bottom={stream[1]} />}
  </>;
}

/** Composition frame i renders shot i (its own loop frame and camera). */
function Closeup({ version, shots }: Props) {
  const shot = shots[Math.min(useCurrentFrame(), shots.length - 1)];
  return <AbsoluteFill style={{ backgroundColor: '#f6f4ef' }}>
    <ThreeCanvas width={800} height={600} shadows="variance" gl={{ antialias: true }} linear={false} flat camera={{ fov: shot.fov }}>
      <Cam eye={shot.eye} target={shot.target} fov={shot.fov} />
      {version === 'v1' ? <V1 frame={shot.frame} /> : <V2 frame={shot.frame} />}
    </ThreeCanvas>
  </AbsoluteFill>;
}

const defaults: Props = { version: 'v2', shots: [{ frame: 60, eye: [-1.0, 0.92, -0.95], target: [-0.97, 0.8, -0.12], fov: 24 }] };
registerRoot(() => <Composition id="Closeup" component={Closeup} durationInFrames={1} fps={30} width={800} height={600} defaultProps={defaults}
  calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.shots.length) })} />);
