# Tone measurement at world-space points projected through each version's camera (the v5 camera differs from v4).
# usage: python measure-world.py IMG_A CAM_A PTS_A IMG_B CAM_B PTS_B [markers_prefix]
#   CAM = "tx,ty,tz,zoom"; PTS = JSON from scripts/tone-points.ts
import sys, json, numpy as np
from PIL import Image, ImageDraw
O = np.array([10.1, 7.05, 10.1])
def cam(spec):
    tx, ty, tz, zoom = map(float, spec.split(','))
    z = O / np.linalg.norm(O); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    return np.array([tx, ty, tz]), x, y, zoom
def proj(c, p, W=1200, H=1000):
    t, x, y, zoom = c; d = np.asarray(p) - t; ppm = W * zoom
    return W / 2 + ppm * d @ x, H / 2 - ppm * d @ y
def unproj_y(c, px, py, yplane, W=1200, H=1000):
    t, x, y, zoom = c; ppm = W * zoom; z = np.cross(x, y)
    base = t + x * (px - W / 2) / ppm - y * (py - H / 2) / ppm
    k = (yplane - base[1]) / z[1]; return base + z * k
def lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    X, Y, Z = M @ c; X, Z = X / 0.95047, Z / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    L = 116 * f(Y) - 16; a = 500 * (f(X) - f(Y)); b = 200 * (f(Y) - f(Z)); return L, (a * a + b * b) ** 0.5
a_img, a_cam, a_pts, b_img, b_cam, b_pts = sys.argv[1:7]
prefix = sys.argv[7] if len(sys.argv) > 7 else None
ca, cb = cam(a_cam), cam(b_cam)
pa, pb = json.load(open(a_pts, encoding='utf-8')), json.load(open(b_pts, encoding='utf-8'))
# base points: chosen on the v4 frame (lit floor, and the shadow in front-left of the figure), as world points on y = 0
base_pts = {'alas atas, terang': unproj_y(ca, 500, 680, 0.0), 'alas tepi bulat depan (sisi)': None}
shadow_c = unproj_y(ca, 330, 650, 0.0)
imgs = [np.asarray(Image.open(p).convert('RGB')).astype(float) for p in (a_img, b_img)]
def sample(im, px, py, r):
    px, py = int(round(px)), int(round(py)); return np.median(im[py - r:py + r + 1, px - r:px + r + 1].reshape(-1, 3), axis=0)
def fmt(m): L, C = lab(m); return '#%02x%02x%02x L%5.1f C%4.1f' % (*[int(v) for v in m], L, C)
rows = []
marks = [[], []]
for k in ['alas atas, terang']:
    vals = []
    for i, c in enumerate((ca, cb)):
        px, py = proj(c, base_pts[k]); marks[i].append((px, py)); vals.append(fmt(sample(imgs[i], px, py, 4)))
    rows.append((k, vals))
# shadow patch: 0.36 × 0.36 m on the floor, mean and 10th percentile L*
vals = []
for i, c in enumerate((ca, cb)):
    Ls = []
    for dx in np.linspace(-0.18, 0.18, 13):
        for dz in np.linspace(-0.18, 0.18, 13):
            px, py = proj(c, shadow_c + [dx, 0, dz]); Ls.append(lab(sample(imgs[i], px, py, 1))[0])
    px, py = proj(c, shadow_c); marks[i].append((px, py))
    vals.append('rata L%5.1f, p10 L%5.1f' % (np.mean(Ls), np.percentile(Ls, 10)))
rows.append(('alas, bayangan depan-kiri (petak 36 cm)', vals))
for k in pa:
    vals = []
    for i, (c, P) in enumerate(((ca, pa), (cb, pb))):
        px, py = proj(c, P[k]); marks[i].append((px, py))
        r = 2 if any(s in k for s in ('kulit', 'kerah', 'sepatu')) else 4
        vals.append(fmt(sample(imgs[i], px, py, r)) + ' @%d,%d' % (px, py))
    rows.append((k, vals))
for k, v in rows: print(k.ljust(40), '|', ' | '.join(v))
for p, im in zip((a_img, b_img), imgs):
    print(p.replace(chr(92), '/').split('/')[-1], 'max channel', int(im.max()), 'pure white px', int((im >= 254.5).all(axis=2).sum()))
if prefix:
    for i, p in enumerate((a_img, b_img)):
        im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im)
        for (x, y) in marks[i]: d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=(220, 30, 30), width=2)
        im.save(f'{prefix}-{i}.png')
