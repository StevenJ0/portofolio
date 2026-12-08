# usage: python measure.py img1 [img2 ...]  -> median sRGB hex and CIELAB L*, C* per named point (9x9 patch)
import sys, numpy as np
from PIL import Image
P = {
 'latar (pojok)': (40, 40),
 'alas atas, terang': (500, 680),
 'alas atas, terang 2': (780, 560),
 'alas tepi bulat depan': (560, 745),
 'alas atas, bayangan meja': (420, 640),
 'alas sisi depan': (520, 792),
 'meja atas': (250, 440),
 'meja atas 2': (520, 290),
 'meja sisi +x (teduh)': (280, 560),
 'meja sisi +z': (385, 560),
 'lemari atas': (760, 292),
 'lemari pintu': (770, 420),
 'lemari sisi kanan': (940, 450),
 'mesin kopi': (905, 285),
 'kursi sandaran': (652, 440),
 'kursi dudukan': (560, 515),
 'baju (punggung)': (592, 400),
 'celana': (505, 552),
 'rambut': (588, 312),
 'kulit (wajah samping)': (556, 345),
 'bayangan lantai luar alas': (1100, 580),
}
def lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    x, y, z = M @ c
    x, z = x / 0.95047, z / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    L = 116 * f(y) - 16; a = 500 * (f(x) - f(y)); b = 200 * (f(y) - f(z))
    return L, (a * a + b * b) ** 0.5
ims = [np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:]]
for k, (x, y) in P.items():
    row = [k.ljust(28)]
    for im in ims:
        m = np.median(im[y - 4:y + 5, x - 4:x + 5].reshape(-1, 3), axis=0)
        L, C = lab(m)
        row.append('#%02x%02x%02x L%5.1f C%4.1f' % (int(m[0]), int(m[1]), int(m[2]), L, C))
    print(' | '.join(row))
for p, im in zip(sys.argv[1:], ims):
    mx = im.max(axis=2); mn = im.min(axis=2)
    print(p.split('/')[-1], 'max channel', int(im.max()), 'pure white px', int(((im >= 254).all(axis=2)).sum()), 'max sat (max-min)', int((mx - mn).max()))
