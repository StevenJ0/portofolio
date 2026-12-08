// World-space sample points for tone measurements at frame 0 (pose is the same in v4 and v5; layout values given per version).
// Prints JSON: { name: [x, y, z] } for the layout passed as argv[2] ('v4' | 'v5').
import * as v4Layout from '../baseline/v4/src/scene/layout';
import * as v5Layout from '../src/scene/layout';
import { rig } from '../src/scene/rig';
import { poseAt, timeOf } from '../src/scene/timeline';
import { add, forward, norm, scale, sub, type V3 } from '../src/scene/vec';

const L = process.argv[2] === 'v4' ? v4Layout : v5Layout;
const p = poseAt(timeOf(0)), j = rig(p);
const back = scale(forward(p.yaw), -1);
const up: V3 = [0, 1, 0];
const ch = p.chair, cy = Math.cos(ch.yaw), sy = Math.sin(ch.yaw);
const chair = (lx: number, y: number, lz: number): V3 => [ch.x + lx * cy + lz * sy, y, ch.z - lx * sy + lz * cy];
const D = L.DESK, C = L.CABINET;
const neck = norm(sub(j.head, j.chest));
const fw = (y: number) => forward(y);
const out: Record<string, V3> = {
  'meja atas': [-1.1, D.top, -1.05],
  'meja sisi +x (laci)': [D.x1 - 0.02, 0.36, D.z1 - 0.25],
  'meja sisi +z (laci)': [-1.3, 0.36, D.z1 - 0.01],
  'lemari atas': [-0.6, C.top, -1.36],
  'lemari pintu': [-0.72, 0.36, C.z1 + 0.028],
  'lemari sisi +x': [C.x1, 0.36, -1.6],
  'kursi sandaran': chair(0.29, L.SEAT_TOP + 0.36, 0),
  'kursi dudukan': chair(0.02, L.SEAT_TOP, -0.19),
  'baju (punggung)': add(add(j.chest, scale(back, 0.15)), scale(up, -0.02)),
  'celana (tulang kering)': add(scale(add(j.legR.mid, j.legR.end), 0.5), scale(back, 0.07)),
  'rambut': add(add(j.head, scale(up, 0.07)), scale(back, 0.1)),
  'kulit (punggung tangan kanan)': add(j.handR.palm, scale(j.handR.y, 0.02)),
  'kulit (telinga kiri)': add(j.head, [-0.012 * Math.cos(p.yaw), -0.012, 0]),
  'sepatu': add(add(j.legR.end, scale(fw(p.footYawR), 0.13)), [0, -0.005, 0]),
  'kerah': add(add(j.chest, scale(neck, 0.106)), scale(back, 0.093)),
};
// left ear: head-local (+0.146, −0.012, −0.012) turned by the head yaw (+x = the figure's left)
const yaw = p.yaw + p.headYaw, f = forward(yaw), left: V3 = [f[2], 0, -f[0]];
out['kulit (telinga kiri)'] = add(add(j.head, scale(left, 0.146 + 0.012)), add(scale(f, -0.012), [0, -0.012, 0]));
console.log(JSON.stringify(out));
