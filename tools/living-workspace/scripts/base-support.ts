// Checks that feet and chair wheels stay on the flat top of the base (inside the rounded edge) for every frame.
import { BASE } from '../src/scene/layout';
import { rig } from '../src/scene/rig';
import { LOOP_FRAMES, poseAt, timeOf } from '../src/scene/timeline';
import { forward } from '../src/scene/vec';

const R = BASE.radius; // base edge radius: the top is flat only this far inside the outline
const lim = { x0: BASE.cx - BASE.sx / 2 + R, x1: BASE.cx + BASE.sx / 2 - R, z0: BASE.cz - BASE.sz / 2 + R, z1: BASE.cz + BASE.sz / 2 - R };
const worst = { x0: Infinity, x1: Infinity, z0: Infinity, z1: Infinity };
const note = (x: number, z: number) => {
  worst.x0 = Math.min(worst.x0, x - lim.x0); worst.x1 = Math.min(worst.x1, lim.x1 - x);
  worst.z0 = Math.min(worst.z0, z - lim.z0); worst.z1 = Math.min(worst.z1, lim.z1 - z);
};
for (let f = 0; f < LOOP_FRAMES; f++) {
  const p = poseAt(timeOf(f)), j = rig(p);
  for (const [a, yaw] of [[j.legL.end, p.footYawL], [j.legR.end, p.footYawR]] as const) {
    const fw = forward(yaw);
    for (const k of [-0.07, 0.17]) note(a[0] + fw[0] * k, a[2] + fw[2] * k);
  }
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3 + p.chair.yaw;
    note(p.chair.x + 0.28 * Math.cos(ang), p.chair.z - 0.28 * Math.sin(ang));
  }
}
console.log('margin to the flat-top edge (m, negative = over the rounded edge):', Object.fromEntries(Object.entries(worst).map(([k, v]) => [k, +v.toFixed(3)])));
