"""Page-background match: the frame's border vs the site canvas #f6f4ef.
usage: python scripts/background-check.py FILE [FILE ...]   (PNG/JPG/WebP, or a video: every frame is decoded
with the BT.709 TV-range matrix, as the files are tagged). Reports per file the mean RGB of the four 24x24 corners,
of the 8-px outer edge band, and the largest per-pixel deviation from #f6f4ef anywhere in that band (all frames)."""
import sys, subprocess, numpy as np
from PIL import Image
T = np.array([0xf6, 0xf4, 0xef], np.float32)
W, H, C, B = 1200, 1000, 24, 8
DEC = 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24'

def frames(f):
    if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        yield np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', DEC, '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(W * H * 3)) == W * H * 3:
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)

band = np.zeros((H, W), bool); band[:B] = band[-B:] = True; band[:, :B] = band[:, -B:] = True
for f in sys.argv[1:]:
    corners = []; edge = []; dev = 0; n = 0
    for a in frames(f):
        corners.append([a[:C, :C].mean((0, 1)), a[:C, -C:].mean((0, 1)), a[-C:, :C].mean((0, 1)), a[-C:, -C:].mean((0, 1))])
        edge.append(a[band].mean(0)); dev = max(dev, np.abs(a[band] - T).max()); n += 1
    c = np.mean(corners, 0); e = np.mean(edge, 0)
    hexs = lambda v: '#' + ''.join(f'{int(round(x)):02x}' for x in v)
    print(f'{f.split("/")[-1]} ({n} frame): corners TL {hexs(c[0])} TR {hexs(c[1])} BL {hexs(c[2])} BR {hexs(c[3])} | '
          f'edge mean {np.round(e, 2)} (delta {np.round(e - T, 2)}) | max |delta| any edge px {dev:.0f}')
