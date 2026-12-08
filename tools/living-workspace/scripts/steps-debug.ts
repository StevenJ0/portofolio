import { STEP_PLAN, poseAt, timeOf } from '../src/scene/timeline';
for (const s of STEP_PLAN) {
  const p = poseAt(Math.max(0, s.t0 - 0.01));
  const y0 = s.side === 'L' ? p.footYawL : p.footYawR;
  console.log(s.side, s.t0.toFixed(1), s.t1.toFixed(1), 'from', y0.toFixed(2), 'to', s.to.yaw.toFixed(2), 'd', Math.hypot(s.to.p[0] - (s.side === 'L' ? p.footL : p.footR)[0], s.to.p[2] - (s.side === 'L' ? p.footL : p.footR)[2]).toFixed(3));
}
void timeOf;
