// Scan the loop for hand/foot targets the limbs cannot reach: tsx scripts/reach-scan.ts
import { BODY, rig } from '../src/scene/rig';
import { poseAt, timeOf } from '../src/scene/timeline';
const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const arm = BODY.upperArm + BODY.foreArm, leg = BODY.thigh + BODY.shin;
const runs: Record<string, [number, number, number]> = {};
for (let f = 0; f < 720; f++) {
  const p = poseAt(timeOf(f)); const j = rig(p);
  const items: [string, number][] = [
    ['arm L', d(j.shoulderL, p.handL) - arm], ['arm R', d(j.shoulderR, p.handR) - arm],
    ['leg L', d(j.hipL, j.ankleL) - leg], ['leg R', d(j.hipR, j.ankleR) - leg],
  ];
  for (const [k, s] of items) if (s > 0.003) { const r = runs[k]; if (!r || f > r[1] + 1) { if (r) console.log(k, `${r[0]}–${r[1]}`, `max ${(r[2] * 1000).toFixed(0)} mm`); runs[k] = [f, f, s]; } else { r[1] = f; r[2] = Math.max(r[2], s); } }
}
for (const [k, r] of Object.entries(runs)) console.log(k, `${r[0]}–${r[1]}`, `max ${(r[2] * 1000).toFixed(0)} mm`);
