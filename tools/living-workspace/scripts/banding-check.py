"""Banding / blocking check in the soft shadow gradients.
usage: python scripts/banding-check.py FRAMES_DIR OUT_PNG VIDEO [VIDEO ...]
For sampled frames, the 'smooth' mask is where the lossless source is a soft gradient (low local std, no edges).
Per video it reports, inside that mask: abs error p99/max (8-bit levels), and blockiness = mean |step| across
8-px block boundaries divided by mean |step| elsewhere (decoded luma), next to the same ratio for the source
(1.0 = no block structure). Also writes contrast-stretched crops (x8) of the shadow regions: source | each video."""
import sys, subprocess, numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter
frames, out, vids = sys.argv[1], sys.argv[2], sys.argv[3:]
W, H = 1200, 1000
SAMPLE = [0, 180, 365, 460, 516, 575]
# v6 camera and slab (v5: base-shadow (300, 560, 760, 720), page-shadow-right (960, 540, 1200, 720), under-base (440, 760, 960, 880))
REGIONS = {'base-shadow': (560, 600, 900, 760), 'page-shadow-right': (820, 690, 1080, 780), 'under-base': (180, 770, 520, 900)}
DEC = 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24'
luma = lambda a: a @ np.array([0.2126, 0.7152, 0.0722], np.float32)

def decode(v):
    sel = '+'.join(f'eq(n,{n})' for n in SAMPLE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='{sel}',{DEC}", '-vsync', '0', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(len(SAMPLE), H, W, 3).astype(np.float32)

def blockiness(y, m):
    dx = np.abs(np.diff(y, axis=1)); mx = m[:, 1:] & m[:, :-1]
    b = np.zeros_like(mx); b[:, 7::8] = True  # step between column 8k+7 and 8k+8
    return dx[mx & b].mean() / max(dx[mx & ~b].mean(), 1e-6)

src = np.stack([np.asarray(Image.open(f'{frames}/element-{n:03d}.png').convert('RGB')).astype(np.float32) for n in SAMPLE])
masks = []
for s in src:
    y = luma(s); m = uniform_filter(y, 7); sd = np.sqrt(np.maximum(uniform_filter(y * y, 7) - m * m, 0))
    gy, gx = np.gradient(y)
    masks.append((sd < 1.2) & (np.hypot(gx, gy) < 1.0) & (y < 238))  # soft gradients darker than the page = shadows
masks = np.stack(masks)
print(f'smooth-shadow pixels per frame: {int(masks.sum() / len(SAMPLE))}')
print(f'source blockiness: {np.mean([blockiness(luma(s), m) for s, m in zip(src, masks)]):.3f}')
dec = {}
for v in vids:
    d = decode(v); dec[v] = d
    e = np.abs(d - src).max(-1)[masks]
    bl = np.mean([blockiness(luma(a), m) for a, m in zip(d, masks)])
    print(f'{v}: err p99 {np.percentile(e, 99):.1f}  p99.9 {np.percentile(e, 99.9):.1f}  max {e.max():.0f}  mean {e.mean():.2f}  blockiness {bl:.3f}')
# contrast-stretched crops, frame 0 and 365
rows = []
for fi in (0, 2):
    for (x0, y0, x1, y1) in REGIONS.values():
        tiles = [src[fi]] + [dec[v][fi] for v in vids]
        mu = src[fi][y0:y1, x0:x1].mean((0, 1))
        rows.append(np.concatenate([np.clip((t[y0:y1, x0:x1] - mu) * 8 + 128, 0, 255) for t in tiles], 1))
wmax = max(r.shape[1] for r in rows)
sheet = np.concatenate([np.pad(r, ((0, 6), (0, wmax - r.shape[1]), (0, 0)), constant_values=255) for r in rows], 0)
Image.fromarray(sheet.astype(np.uint8)).save(out)
print('crops:', out, '(columns: source, ' + ', '.join(v.split('/')[-2] + '/' + v.split('/')[-1] for v in vids) + ')')
