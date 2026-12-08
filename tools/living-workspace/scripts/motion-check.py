# Motion checks on a rendered PNG sequence (1200×1000, v6 camera).
# usage: python motion-check.py SEQ_DIR HEAD_JSON OUT_DIR   (HEAD_JSON '-' skips section 3)
#  1. flicker: frame-to-frame differences in regions that must stay still, and one-frame spikes anywhere
#     (a pixel that changes by ≥ SPIKE in one frame and returns within 1 level the next frame)
#     v6, motion steps: a frame whose amount of motion (pixels changing by ≥ MOVE) is far larger than both
#     neighbours' — a pose that jumps in one frame (a pop), which the flicker test misses because the pixels do not
#     come back. And stillness: the longest run of frames in which, outside the monitor screen, almost nothing moves.
#  2. content box per frame: distance from non-canvas pixels to each frame edge
#  3. head: hair vs skin lightness inside the projected head disk; paper (collar/cuff) pixels below the head
import sys, os, json, glob, numpy as np
from PIL import Image
seq, head_json, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
files = sorted(glob.glob(os.path.join(seq, '*.png')))
N = len(files); assert N == 720, N
CANVAS = np.array([246, 244, 239])
O = np.array([10.1, 7.05, 10.1]); zc = O / np.linalg.norm(O); X = np.cross([0, 1, 0], zc); X /= np.linalg.norm(X); Y = np.cross(zc, X)
T, ZOOM = np.array([-0.82, 0.36, -0.54]), 0.268  # v6 camera (v5: [-0.70, 0.29, -0.61], 0.245)
if os.environ.get('CAMERA'): *T, ZOOM = map(float, os.environ['CAMERA'].split(',')); T = np.array(T)  # e.g. CAMERA=-0.70,0.29,-0.61,0.245 for a v5 sequence
def proj(p): d = np.asarray(p) - T; return int(round(600 + 1200 * ZOOM * d @ X)), int(round(500 - 1200 * ZOOM * d @ Y))
def box(c, r): x, y = c; return (slice(y - r, y + r), slice(x - r, x + r))
STATIC = {
  'latar, sudut kiri atas': (slice(0, 150), slice(0, 150)), 'latar, sudut kanan atas': (slice(0, 150), slice(1050, 1200)),
  'latar, sudut kiri bawah': (slice(850, 1000), slice(0, 150)), 'latar, sudut kanan bawah': (slice(850, 1000), slice(1050, 1200)),
  'meja, sisi laci +x': box(proj([-0.915, 0.36, 0.51]), 18), 'meja, sisi laci +z': box(proj([-1.3, 0.36, 0.75]), 18),
  'meja atas dekat buku': box(proj([-1.0, 0.74, 0.62]), 14), 'buku': box(proj([-1.36, 0.95, 0.47]), 12),
  'lemari, sisi +x': box(proj([-0.08, 0.36, -1.6]), 18), 'lemari atas (belakang)': box(proj([-0.95, 0.75, -1.6]), 14),
  'alas, sudut belakang kiri': box(proj([-1.75, 0.0, 0.7]), 14),
}
load = lambda i: np.asarray(Image.open(files[i % N]).convert('RGB')).astype(np.int16)
static_max = {k: 0 for k in STATIC}; static_frames = {k: 0 for k in STATIC}
SPIKE = 3
spikes = []; spike_px_total = 0; spike_boxes = []
MOVE, STEP_MIN, STEP_RATIO, STILL = 6, 400, 2.5, 120  # level, px, ×, px (1200×1000)
sc = [proj([-1.40, y, z]) for y in (0.89, 1.32) for z in (-0.43, 0.29)]  # monitor screen corners
SCREEN = (slice(min(p[1] for p in sc) - 8, max(p[1] for p in sc) + 8), slice(min(p[0] for p in sc) - 8, max(p[0] for p in sc) + 8))
motion = []; motion_off_screen = []
margins = []
prev, cur = load(N - 1), load(0)
for i in range(N):
    nxt = load(i + 1)
    d = np.abs(cur - prev).max(axis=2)
    for k, s in STATIC.items():
        m = int(d[s].max()); static_max[k] = max(static_max[k], m); static_frames[k] += m > 0
    a = (cur - prev); b = (cur - nxt)
    sp = (np.abs(a).max(axis=2) >= SPIKE) & (np.abs(b).max(axis=2) >= SPIKE) & (np.sign(a).sum(axis=2) * np.sign(b).sum(axis=2) > 0) & (np.abs(nxt - prev).max(axis=2) <= 1)
    n = int(sp.sum()); spike_px_total += n; spikes.append(n)
    mv = d >= MOVE; motion.append(int(mv.sum())); mv[SCREEN] = False; motion_off_screen.append(int(mv.sum()))
    if n:
        ys, xs = np.where(sp); spike_boxes.append((i, n, int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())))
    m = np.abs(cur - CANVAS).max(axis=2) > 0; ys, xs = np.where(m)
    margins.append((i, int(xs.min()), int(1199 - xs.max()), int(ys.min()), int(999 - ys.max())))
    prev, cur = cur, nxt
print('== 1. kedip ==')
for k in STATIC: print(f'  {k:28s} selisih maks antar frame berurutan {static_max[k]:3d}  (frame berubah: {static_frames[k]})')
print(f'  lonjakan satu frame (>= {SPIKE} level lalu kembali): total {spike_px_total} piksel di {sum(1 for s in spikes if s)} frame, maks {max(spikes)} piksel/frame')
for b in sorted(spike_boxes, key=lambda b: -b[1])[:8]: print('    frame %d: %d px, x %d-%d y %d-%d' % b)
mo, ms = np.array(motion), np.array(motion_off_screen)  # mo[i]: change from frame i-1 to i (mo[0] crosses the seam)
steps = [(i, int(mo[i]), int(mo[i - 1]), int(mo[(i + 1) % N])) for i in range(N)
         if mo[i] >= STEP_MIN and mo[i] > STEP_RATIO * max(mo[i - 1], mo[(i + 1) % N])]
print(f'  lompatan gerak (>= {STEP_MIN} px berubah >= {MOVE} level dan > {STEP_RATIO}x kedua tetangga): {len(steps) or "tidak ada"}')
for st in steps[:12]: print('    frame %d: %d px (tetangga %d / %d)' % st)
print(f'  gerak per frame (px berubah >= {MOVE}): median {int(np.median(mo))}, p5 {int(np.percentile(mo, 5))}, maks {int(mo.max())}; di sambungan 719->0: {int(mo[0])}')
run = best = 0; end = 0
for i in range(2 * N):  # cyclic
    run = run + 1 if ms[i % N] < STILL else 0
    if run > best: best, end = run, i % N
best = min(best, N)
sec = np.array([ms[np.arange(k, k + 30) % N].sum() for k in range(N)])
print(f'  diam (di luar layar monitor < {STILL} px berubah): rangkaian terpanjang {best} frame ({best / 30:.2f} s, berakhir di frame {end}); jendela 1 s paling sepi {int(sec.min())} px (mulai frame {int(sec.argmin())})')
np.save(os.path.join(out, 'motion.npy'), np.stack([mo, ms]))
print('== 2. jarak konten ke tepi (px, 1200x1000) ==')
M = np.array(margins)
for j, name in enumerate(['kiri', 'kanan', 'atas', 'bawah'], start=1):
    k = int(M[:, j].argmin()); print(f'  {name:6s} minimum {M[k, j]} px (frame {M[k, 0]})')
# 3. head
if head_json == '-': sys.exit(0)
H = json.load(open(head_json))
def lab(img):
    c = img / 255.0; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    Mx = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ Mx.T; xyz[..., 0] /= 0.95047; xyz[..., 2] /= 1.08883
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])
rows = []
for h in H:
    if h['f'] % 4: continue
    img = load(h['f']).astype(float); cx, cy, r = h['px'], h['py'], h['r'] * 1.2
    yy, xx = np.mgrid[0:1000, 0:1200]
    disk = (xx - cx) ** 2 + (yy - cy) ** 2 < r * r
    sub = img[disk]; L, A, B = lab(sub); C = np.hypot(A, B)
    hair = (L < 38) & (C < 12); skin = (L > 40) & (L < 78) & (C >= 12) & (B > 5)
    below = (((xx - cx) / (1.2 * h['r'])) ** 2 + ((yy - (cy + 1.1 * h['r'])) / (0.45 * h['r'])) ** 2 < 1)  # neckline band
    Lb, Ab, Bb = lab(img[below]); paper = int(((Lb > 72) & (np.hypot(Ab, Bb) < 12)).sum())
    rows.append((h['f'], round(h['face'], 2), int(hair.sum()), float(np.median(L[hair])) if hair.any() else None,
                 int(skin.sum()), float(np.median(L[skin])) if skin.any() else None, paper))
both = [r for r in rows if r[2] > 30 and r[4] > 30]
gaps = [r[5] - r[3] for r in both]
print('== 3. kepala (tiap 4 frame) ==')
print(f'  frame dengan rambut & kulit terlihat: {len(both)}/{len(rows)}; selisih L* kulit - rambut: min {min(gaps):.1f}, median {np.median(gaps):.1f}, maks {max(gaps):.1f}')
print(f'  L* rambut (median per frame): {min(r[3] for r in rows if r[3]):.1f} - {max(r[3] for r in rows if r[3]):.1f}; L* kulit: {min(r[5] for r in both):.1f} - {max(r[5] for r in both):.1f}')
fac = [r for r in rows if r[1] > 0.2]
print('  menghadap kamera (dot > 0,2): frame', [r[0] for r in fac])
print('  piksel paper (kerah/ujung lengan) di bawah kepala saat menghadap kamera:', [(r[0], r[6]) for r in fac])
json.dump(rows, open(os.path.join(out, 'head-rows.json'), 'w'))
