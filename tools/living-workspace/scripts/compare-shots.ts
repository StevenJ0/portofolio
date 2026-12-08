// Prints the close-up shot list for one version as JSON (consumed by scripts/compare-v3.sh).
// Zoom shots look along the main camera direction (nearly orthographic: far eye, narrow fov),
// so before/after framing matches what the video shows. Targets come from each version's own rig.
// usage: tsx scripts/compare-shots.ts v2|v3
import { rig as rig2 } from '../baseline/v2/src/scene/rig';
import { poseAt as pose2, timeOf as time2 } from '../baseline/v2/src/scene/timeline';
import { rig as rig3 } from '../src/scene/rig';
import { poseAt as pose3, timeOf as time3 } from '../src/scene/timeline';
import { MONITOR } from '../src/scene/layout';

type V3 = [number, number, number];
const version = process.argv[2] as 'v2' | 'v3';
const D: V3 = (() => { const d = [10.1, 7.05, 10.1]; const l = Math.hypot(...d); return d.map(x => x / l) as V3; })();
const DIST = 8;
/** Main-direction zoom: `half` is half the visible height in metres. */
const zoom = (frame: number, target: V3, half: number) => ({ frame, target, eye: target.map((x, i) => x + D[i] * DIST) as V3, fov: (2 * Math.atan(half / DIST) * 180) / Math.PI });
const j = (f: number) => (version === 'v2' ? rig2(pose2(time2(f))) : rig3(pose3(time3(f))));
const pelvis = (f: number): V3 => [...(version === 'v2' ? pose2(time2(f)) : pose3(time3(f))).pelvis] as V3;
const down = (p: readonly number[], dy: number): V3 => [p[0], p[1] - dy, p[2]];
/** View from behind-left of the head, a little above, to show the nape and the hairline. */
const nape = (f: number) => { const h = j(f).head, b = j(f).f; const eye: V3 = [h[0] - b[0] * 0.9 + 0.25, h[1] + 0.25, h[2] - b[2] * 0.9 + 0.35]; return { frame: f, target: [h[0], h[1] - 0.02, h[2]] as V3, eye, fov: 22 }; };

const F = version === 'v2' ? { stand: 420, walk: 390, sip: 516 } : { stand: 422, walk: 392, sip: 516 };
const screen: V3 = version === 'v2' ? [-1.21, 1.14, -0.08] : [MONITOR.x, MONITOR.bottom + MONITOR.h / 2, MONITOR.z];
const shots = [
  zoom(0, screen, 0.24),                                             // 0  computer + screen, close
  zoom(0, [-1.25, 0.95, -0.05], 0.55),                               // 1  desk, computer, keyboard
  zoom(60, down(j(60).handL.palm, 0.02), 0.13),                      // 2  hands typing (video direction)
  zoom(60, [-0.98, 0.8, -0.1], 0.26),                                // 3  both hands on the keyboard
  zoom(F.sip, down(j(F.sip).handL.palm, 0.0), 0.16),                 // 4  hand holding the cup
  zoom(F.stand, down(pelvis(F.stand), -0.12), 0.78),                 // 5  standing posture
  zoom(F.walk, down(pelvis(F.walk), -0.12), 0.78),                   // 6  walking posture
  zoom(0, down(j(0).head, 0.0), 0.2),                                // 7  hair from the video direction (typing)
  zoom(150, down(j(150).head, 0.0), 0.2),                            // 8  hair, glance (profile)
  nape(0),                                                           // 9  nape and hairline from behind
];
console.log(JSON.stringify({ version, shots }));
