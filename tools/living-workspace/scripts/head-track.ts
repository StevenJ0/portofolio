// Per-frame head data for motion checks: projected head centre (1200×1000, v5 camera), head radius in px, and how much
// the face turns toward the camera (dot of the facing direction with the direction to the camera, −1…1).
import { CAMERA } from '../src/scene/LivingWorkspace';
import { BODY, rig } from '../src/scene/rig';
import { LOOP_FRAMES, poseAt, timeOf } from '../src/scene/timeline';
import { forward } from '../src/scene/vec';

const o = CAMERA.offset, ol = Math.hypot(o[0], o[1], o[2]);
const z = [o[0] / ol, o[1] / ol, o[2] / ol];
const xl = Math.hypot(z[2], z[0]), x = [z[2] / xl, 0, -z[0] / xl];
const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
const ppm = 1200 * CAMERA.zoom, t = CAMERA.target;
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const out = [];
for (let f = 0; f < LOOP_FRAMES; f++) {
  const p = poseAt(timeOf(f)), j = rig(p);
  const d = [j.head[0] - t[0], j.head[1] - t[1], j.head[2] - t[2]];
  const fw = forward(p.yaw + p.headYaw);
  const horiz = Math.hypot(z[0], z[2]);
  out.push({ f, px: 600 + ppm * dot(d, x), py: 500 - ppm * dot(d, y), r: BODY.headR * ppm, face: (fw[0] * z[0] + fw[2] * z[2]) / horiz });
}
console.log(JSON.stringify(out));
