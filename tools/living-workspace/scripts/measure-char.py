# Character tones at pixels picked on the v5 frame and mapped to the v4 frame (same view direction, so the mapping
# between the two orthographic cameras is an exact 2D pan + zoom). usage: python measure-char.py V4_IMG V5_IMG
import sys, numpy as np
from PIL import Image
O = np.array([10.1, 7.05, 10.1]); z = O / np.linalg.norm(O); X = np.cross([0, 1, 0], z); X /= np.linalg.norm(X); Y = np.cross(z, X)
T4, Z4 = np.array([-0.82, 0.24, -0.45]), 0.215
T5, Z5 = np.array([-0.70, 0.29, -0.61]), 0.245
def to_v4(px, py):
    sx = (px - 600) / (1200 * Z5) + T5 @ X; sy = -(py - 500) / (1200 * Z5) + T5 @ Y
    return 600 + 1200 * Z4 * (sx - T4 @ X), 500 - 1200 * Z4 * (sy - T4 @ Y)
P = {  # v5 pixel, patch radius
    'rambut': ((530, 320), 3), 'kulit (telinga)': ((492, 343), 1), 'kulit (tengkuk)': ((515, 362), 1),
    'kulit (punggung tangan)': ((457, 382), 1), 'kerah': ((530, 369), 1), 'ujung lengan (kaus dalam)': ((410, 405), 1), 'baju (punggung)': ((530, 430), 3),
    'baju (bahu, terkena cahaya)': ((570, 380), 2), 'celana (paha atas)': ((440, 490), 2), 'celana (tulang kering)': ((430, 560), 2),
    'sepatu': ((410, 605), 1), 'kursi sandaran': ((595, 445), 3), 'kursi dudukan': ((590, 530), 2),
}
def lab(rgb):
    c = np.asarray(rgb, float) / 255.0; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    x, y, zz = M @ c; x, zz = x / 0.95047, zz / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return 116 * f(y) - 16, ((500 * (f(x) - f(y))) ** 2 + (200 * (f(y) - f(zz))) ** 2) ** 0.5
a, b = (np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:3])
def s(im, px, py, r):
    px, py = int(round(px)), int(round(py)); m = np.median(im[py - r:py + r + 1, px - r:px + r + 1].reshape(-1, 3), axis=0)
    L, C = lab(m); return '#%02x%02x%02x L%5.1f C%4.1f' % (*[int(v) for v in m], L, C)
for k, ((x, y), r) in P.items():
    x4, y4 = to_v4(x, y)
    print(k.ljust(30), '|', s(a, x4, y4, r), '|', s(b, x, y, r))
