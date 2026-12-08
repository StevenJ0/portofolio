// Debug-only close-up renders for before/after evidence (not part of the video).
// A perspective camera looks at one detail of the v2 (baseline) or v3 (current) scene at a given loop frame.
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { Color, PerspectiveCamera } from 'three';
import { Character as C2 } from '../../baseline/v2/src/scene/Character';
import { Cup as Cup2 } from '../../baseline/v2/src/scene/Cup';
import { rig as rig2 } from '../../baseline/v2/src/scene/rig';
import { Chair as Chair2, CoffeeStream as Stream2, Set as Set2 } from '../../baseline/v2/src/scene/Set';
import { cupFrame as cupFrame2, poseAt as pose2, streamAt as stream2, timeOf as time2 } from '../../baseline/v2/src/scene/timeline';
import { Character as C3 } from '../../src/scene/Character';
import { Cup as Cup3 } from '../../src/scene/Cup';
import { rig as rig3 } from '../../src/scene/rig';
import { Chair as Chair3, CoffeeStream as Stream3, Set as Set3 } from '../../src/scene/Set';
import { cupFrame as cupFrame3, poseAt as pose3, streamAt as stream3, timeOf as time3 } from '../../src/scene/timeline';
import { KEY_LIGHT } from '../../src/scene/clay';

type Shot = { frame: number; eye: [number, number, number]; target: [number, number, number]; fov: number };
type Props = { version: 'v2' | 'v3'; shots: Shot[] };

function Cam({ eye, target, fov }: Omit<Shot, 'frame'>) {
  const { camera, scene } = useThree();
  useLayoutEffect(() => {
    const c = camera as PerspectiveCamera;
    c.position.set(...eye); c.lookAt(...target); c.fov = fov; c.near = 0.01; c.far = 50; c.updateProjectionMatrix();
    scene.background = new Color('#f6f4ef');
  }, [camera, scene, eye, target, fov]);
  return null;
}

/** Same lights for both versions (unchanged between v2 and v3). */
function Lights() {
  return <>
    <hemisphereLight args={['#fffcf7', '#ece5da', 2.05]} />
    <directionalLight position={KEY_LIGHT as unknown as [number, number, number]} intensity={1.22} color="#fff6ea" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-radius={26} shadow-blurSamples={40} shadow-bias={-0.0004} shadow-normalBias={0.015} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={1} shadow-camera-far={20} />
    <directionalLight position={[6, 3, 7]} intensity={0.3} color="#fff3e4" />
  </>;
}
function V2({ frame }: { frame: number }) {
  const t = time2(frame), pose = pose2(t), cf = cupFrame2(t, pose, rig2(pose).handL.palm), stream = stream2(t);
  return <><Lights /><Set2 /><Chair2 {...pose.chair} /><C2 pose={pose} />
    <Cup2 pivot={cf.pivot} yaw={cf.yaw} tilt={cf.tilt} fill={pose.fill} />{stream && <Stream2 top={stream[0]} bottom={stream[1]} />}</>;
}
function V3({ frame }: { frame: number }) {
  const t = time3(frame), pose = pose3(t), cf = cupFrame3(t, pose, rig3(pose).handL.palm), stream = stream3(t);
  return <><Lights /><Set3 t={t} /><Chair3 {...pose.chair} /><C3 pose={pose} />
    <Cup3 pivot={cf.pivot} yaw={cf.yaw} tilt={cf.tilt} fill={pose.fill} />{stream && <Stream3 top={stream[0]} bottom={stream[1]} />}</>;
}

/** Composition frame i renders shot i (its own loop frame and camera). */
function Closeup({ version, shots }: Props) {
  const shot = shots[Math.min(useCurrentFrame(), shots.length - 1)];
  return <AbsoluteFill style={{ backgroundColor: '#f6f4ef' }}>
    <ThreeCanvas width={800} height={600} shadows="variance" gl={{ antialias: true }} linear={false} flat camera={{ fov: shot.fov }}>
      <Cam eye={shot.eye} target={shot.target} fov={shot.fov} />
      {version === 'v2' ? <V2 frame={shot.frame} /> : <V3 frame={shot.frame} />}
    </ThreeCanvas>
  </AbsoluteFill>;
}

const defaults: Props = { version: 'v3', shots: [{ frame: 60, eye: [-1.0, 0.92, -0.95], target: [-0.97, 0.8, -0.12], fov: 24 }] };
registerRoot(() => <Composition id="Closeup" component={Closeup} durationInFrames={1} fps={30} width={800} height={600} defaultProps={defaults}
  calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.shots.length) })} />);
