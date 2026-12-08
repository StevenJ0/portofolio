import { Composition } from 'remotion';
import { LivingWorkspace } from './scene/LivingWorkspace';
import { FPS, LOOP_FRAMES } from './scene/timeline';

export const Root = () => (
  <>
    <Composition id="LivingWorkspace" component={LivingWorkspace} durationInFrames={LOOP_FRAMES} fps={FPS} width={1200} height={1000} />
    {/* v6 master: rendered at 2× and downscaled (lanczos) in encode-final.sh, so edges are supersampled */}
    <Composition id="LivingWorkspace2x" component={LivingWorkspace} durationInFrames={LOOP_FRAMES} fps={FPS} width={2400} height={2000} />
    <Composition id="LivingWorkspaceTest" component={LivingWorkspace} durationInFrames={LOOP_FRAMES} fps={FPS} width={600} height={500} />
    {/* check only: one frame past the loop, to prove frame 720 renders identically to frame 0 (never part of the video) */}
    <Composition id="LivingWorkspaceLoopCheck" component={LivingWorkspace} durationInFrames={LOOP_FRAMES + 1} fps={FPS} width={1200} height={1000} />
  </>
);
