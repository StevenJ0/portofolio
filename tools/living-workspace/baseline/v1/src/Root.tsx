import { Composition } from 'remotion';
import { LivingWorkspace } from './scene/LivingWorkspace';
import { FPS, LOOP_FRAMES } from './scene/timeline';

export const Root = () => (
  <>
    <Composition id="LivingWorkspace" component={LivingWorkspace} durationInFrames={LOOP_FRAMES} fps={FPS} width={1200} height={1000} />
    <Composition id="LivingWorkspaceTest" component={LivingWorkspace} durationInFrames={LOOP_FRAMES} fps={FPS} width={600} height={500} />
  </>
);
