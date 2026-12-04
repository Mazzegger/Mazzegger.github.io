"""Poses de profil (marche B11, course B12) : logo de poitrine refait à la main (zone d'effacement bornée par la manche),
vrai logo ResyFlex compressé et incliné comme le torse, virgule de basket effacée.
usage: fix_side.py <logo-mark.png> <wordmark.png> <dossier fix3q (pieds déjà sans virgule)> <sortie>
La poitrine part de l'image d'origine (pose/heads.json), les pieds de la version fix3q."""
import sys, os, json
import numpy as np, cv2
from PIL import Image
MARK, WORD, SRC, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
mark = Image.open(MARK).convert('RGBA'); mark = mark.crop(mark.getbbox())
word = Image.open(WORD).convert('RGBA'); word = word.crop((0, 0, word.width, int(word.height * 0.66))); word = word.crop(word.getbbox())
def recolor(img, resy, flex):
    a = np.array(img).astype(np.float32); orng = (a[..., 0] > 150) & (a[..., 2] < 120)
    a[..., :3][orng] = flex; a[..., :3][~orng] = resy; return Image.fromarray(a.astype(np.uint8), 'RGBA')
blkM = recolor(mark, (242, 140, 27), (242, 140, 27)); blkW = recolor(word, (27, 30, 39), (242, 140, 27))
def block(width):
    mw = int(width * 0.5); m = blkM.resize((mw, max(1, int(mw * blkM.height / blkM.width))), Image.LANCZOS)
    wd = blkW.resize((width, max(1, int(width * blkW.height / blkW.width))), Image.LANCZOS)
    gap = int(width * 0.05); b = Image.new('RGBA', (width, m.height + gap + wd.height), (0, 0, 0, 0))
    b.alpha_composite(m, ((width - mw) // 2, 0)); b.alpha_composite(wd, (0, m.height + gap)); return b
def polyfill(img, region, sample):
    ys, xs = np.where(sample); out = img.copy(); sc = np.array([1, 1e-2, 1e-2, 1e-4, 1e-4, 1e-4])
    X = np.stack([np.ones_like(xs), xs, ys, xs * xs, xs * ys, ys * ys], 1) * sc
    ry, rx = np.where(region); Xr = np.stack([np.ones_like(rx), rx, ry, rx * rx, rx * ry, ry * ry], 1) * sc
    for ch in range(3):
        coef, *_ = np.linalg.lstsq(X, img[ys, xs, ch].astype(np.float64), rcond=None); out[ry, rx, ch] = np.clip(Xr @ coef, 0, 255)
    return out
# zone à effacer (boîte + bord de manche : x < x0 + pente * (y - y0)), logo : centre x, haut y, largeur, compression, angle
CFG = {
    'B11': dict(box=(508, 428, 600, 524), edge=((569, 420), (572, 530)), cx=545, top=446, width=74, comp=0.6, ang=10),
    'B12': dict(box=(474, 326, 600, 418), edge=((582, 340), (533, 430)), cx=512, top=340, width=80, comp=0.7, ang=24, inpaint=True,
                swoosh=((60, 806), (112, 898))),
}
for k, c in CFG.items():
    im = np.array(Image.open(json.load(open('pose/heads.json'))[k]['file']).convert('RGBA')).astype(np.float32)
    feet = np.array(Image.open(os.path.join(SRC, k + '.png')).convert('RGBA')).astype(np.float32)
    im[int(im.shape[0] * 0.8):] = feet[int(im.shape[0] * 0.8):]
    rgb = im[..., :3].copy(); al = im[..., 3]; A = al > 128; Hh, Ww = A.shape
    yy, xx = np.mgrid[0:Hh, 0:Ww]; val = rgb.max(2); sat = val - rgb.min(2)
    (ex0, ey0), (ex1, ey1) = c['edge']; edge_x = ex0 + (ex1 - ex0) * (yy - ey0) / (ey1 - ey0)
    shirt = A & (xx < edge_x - 2)
    x0, y0, x1, y1 = c['box']; R = shirt & (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
    white = (val > 185) & (sat < 45)
    M = cv2.dilate((R & ~white).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & R   # seulement l'ancien logo
    cloth = (val > 120) & (sat < 40)                                                           # tissu blanc, ombres comprises
    near = cv2.dilate(R.astype(np.uint8), np.ones((31, 31), np.uint8)).astype(bool) & shirt & cloth
    sample = near & ~cv2.dilate(M.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    rgb = polyfill(rgb, M, sample)
    if c.get('inpaint'):                                                                       # ombre marquée : propagation locale
        rgb = np.where(M[..., None], cv2.inpaint(np.clip(rgb * ~M[..., None] + 0, 0, 255).astype(np.uint8)[..., ::-1], M.astype(np.uint8) * 255, 9, cv2.INPAINT_NS)[..., ::-1].astype(np.float32), rgb)
    b = block(c['width']); b = b.resize((int(b.width * c['comp']), b.height), Image.LANCZOS)
    b = b.rotate(-c['ang'], resample=Image.BICUBIC, expand=True)
    lay = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0)); lay.alpha_composite(b, (int(c['cx'] - b.width / 2), int(c['top'])))
    lg = np.array(lay).astype(np.float32); la = lg[..., 3:] / 255 * shirt[..., None]
    shade = np.clip(cv2.GaussianBlur(rgb.mean(2), (0, 0), 5) / 238, 0.6, 1.05)[..., None]
    rgb = rgb * (1 - la) + np.clip(lg[..., :3] * shade, 0, 255) * la
    if 'swoosh' in c:
        (sx0, sy0), (sx1, sy1) = c['swoosh']; box = np.zeros_like(A); box[sy0:sy1, sx0:sx1] = True
        orange = (rgb[..., 0] > 170) & (rgb[..., 2] < 150) & (sat > 90) & A
        m = cv2.dilate((orange & box).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & box & A
        rgb = np.where(m[..., None], cv2.inpaint(np.clip(rgb, 0, 255).astype(np.uint8)[..., ::-1], m.astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA)[..., ::-1].astype(np.float32), rgb)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al]).astype(np.uint8), 'RGBA').save(os.path.join(OUT, k + '.png'))
    print(k, 'ok')
