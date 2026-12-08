// Print joints and reach for given frames: tsx scripts/debug-frame.ts 314 428 ...
import { BODY, rig } from '../src/scene/rig';
import { poseAt, timeOf } from '../src/scene/timeline';
const r = (v: readonly number[]) => v.map(x => x.toFixed(3)).join(', ');
const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
for (const f of process.argv.slice(2).map(Number)) {
  const p = poseAt(timeOf(f)); const j = rig(p);
  const reach = BODY.upperArm + BODY.foreArm;
  console.log({ frame: f, pelvis: r(p.pelvis), yaw: p.yaw.toFixed(3), lean: p.lean.toFixed(2),
    handL: `target ${r(p.handL)} got ${r(j.handL.palm)} shoulder→target ${d(j.shoulderL, p.handL).toFixed(3)}/${reach}`,
    handR: `target ${r(p.handR)} got ${r(j.handR.palm)} shoulder→target ${d(j.shoulderR, p.handR).toFixed(3)}/${reach}`,
    chair: p.chair, feet: `${r(p.footL)} | ${r(p.footR)}` });
}
