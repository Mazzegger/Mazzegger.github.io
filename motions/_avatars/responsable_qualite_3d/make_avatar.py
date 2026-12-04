"""Prépare l'avatar 3D du Responsable Qualité à partir de l'image fournie :
détourage du fond jaune, suppression du faux logo et de la virgule des baskets, vrai logo ResyFlex,
tenues (blanc / orange / noir), versions miroir et yeux fermés (clignement), médaillon de tête.
usage: python3 make_avatar.py <image source> <logo-mark.png> <wordmark.png> <dossier de sortie>
"""
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter

SRC, MARK, WORD, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
im = np.array(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W, _ = im.shape

# ------------------------------------------------------------------ 1. effacer le faux logo et la virgule (inpainting)
def color_mask(box, cond):
    x0, y0, x1, y1 = box; m = np.zeros((H, W), np.uint8)
    sub = im[y0:y1, x0:x1]; r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
    m[y0:y1, x0:x1] = cond(r, g, b).astype(np.uint8) * 255
    return m
lum = im.mean(2)
logo_m = color_mask((618, 358, 714, 433), lambda r, g, b: (np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b) > 28) | ((r + g + b) / 3 < 170))
sw_m = color_mask((545, 1155, 616, 1205), lambda r, g, b: (g > r + 25) & (g > b + 5)) | color_mask((708, 1168, 762, 1220), lambda r, g, b: (g > r + 25) & (g > b + 5))
mask = cv2.dilate(logo_m | sw_m, np.ones((5, 5), np.uint8), iterations=2)
clean = cv2.inpaint(im.astype(np.uint8)[..., ::-1], mask, 7, cv2.INPAINT_TELEA)[..., ::-1].astype(np.float32)
# adoucir la zone retouchée pour retrouver le grain lisse du tissu
blur = cv2.GaussianBlur(clean, (0, 0), 3.0); mk = cv2.GaussianBlur((mask > 0).astype(np.float32), (0, 0), 4)[..., None]
clean = clean * (1 - mk * 0.85) + blur * (mk * 0.85)

# ------------------------------------------------------------------ 2. détourage du fond jaune (avec « dé-mélange » des bords)
r, g, b = clean[..., 0], clean[..., 1], clean[..., 2]
yel = np.minimum(r, g) - b                      # très élevé sur le fond jaune
alpha = np.clip(1 - (yel - 70) / (150 - 70), 0, 1)
alpha = cv2.GaussianBlur(alpha, (0, 0), 0.7)
bgcol = np.array([np.median(clean[:40, :40, i]) for i in range(3)], np.float32)
a3 = np.maximum(alpha, 1e-3)[..., None]
fg = np.clip((clean - (1 - a3) * bgcol) / a3, 0, 255)
fg = np.where(alpha[..., None] > 0.02, fg, 0)
# boîte englobante
ys, xs = np.where(alpha > 0.1); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 6, ys.min() - 6, ys.max() + 6
print('bbox', x0, y0, x1, y1)

# ------------------------------------------------------------------ 3. masques : polo (blanc), liserés (vert)
sat = (np.max(clean, 2) - np.min(clean, 2)); val = clean.max(2)
torso = np.zeros((H, W), bool); torso[290:690, 430:800] = True
shirt = torso & (sat < 40) & (val > 150) & (alpha > 0.5)
shirt = cv2.morphologyEx(shirt.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool) & (alpha > 0.5)
trim = torso & (clean[..., 1] > clean[..., 0] + 25) & (clean[..., 1] > clean[..., 2] + 5) & (alpha > 0.5)
shade = np.clip(clean.mean(2) / 238.0, 0, 1.15)     # ombrage du tissu blanc

lumc = clean.mean(2)
def recolor(base, sel, col, dark=False):
    out = base.copy(); c = np.array(col, np.float32)
    sh = np.clip(lumc / max(1.0, np.percentile(lumc[sel], 92)), 0, 1.15)[..., None]   # ombrage propre à la zone
    if dark: v = c[None, None] * (0.55 + 0.75 * sh) + 40 * np.clip(sh - 0.95, 0, 1)
    else: v = c[None, None] * np.clip(sh ** 1.4 * 1.06, 0, 1.2)
    out[sel] = np.clip(v[sel], 0, 255); return out

# ------------------------------------------------------------------ 4. le vrai logo ResyFlex (symbole + nom), qui suit les plis du tissu
mark = Image.open(MARK).convert('RGBA'); word = Image.open(WORD).convert('RGBA')
word = word.crop((0, 0, word.width, int(word.height * 0.66)))   # seulement « ResyFlex »
def tint(img, col):
    a = np.array(img).astype(np.float32); rgb = np.zeros_like(a[..., :3]); rgb[:] = col
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).astype(np.uint8), 'RGBA')
def word_two_tone(c_resy, c_flex):
    a = np.array(word).astype(np.float32); out = a.copy()
    is_orange = (a[..., 0] > 150) & (a[..., 2] < 120)
    out[..., :3][is_orange] = c_flex; out[..., :3][~is_orange] = c_resy
    return Image.fromarray(out.astype(np.uint8), 'RGBA')
def logo_layer(mark_col, resy_col, flex_col, cx, cy, mirror):
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    m = tint(mark, mark_col).resize((64, int(64 * mark.height / mark.width)), Image.LANCZOS)
    wd = word_two_tone(resy_col, flex_col); ww = 92; wd = wd.resize((ww, int(ww * wd.height / wd.width)), Image.LANCZOS)
    blk = Image.new('RGBA', (110, m.height + wd.height + 4), (0, 0, 0, 0))
    blk.alpha_composite(m, ((110 - m.width) // 2, 0)); blk.alpha_composite(wd, ((110 - ww) // 2, m.height + 4))
    blk = blk.rotate(-4 if not mirror else 4, resample=Image.BICUBIC, expand=True)
    layer.alpha_composite(blk, (int(cx - blk.width / 2), int(cy - blk.height / 2)))
    return np.array(layer).astype(np.float32)

OUTFITS = {
    'blanc': dict(shirt=None, trim=None, mark=(242, 140, 27), resy=(27, 30, 39), flex=(242, 140, 27)),
    'orange': dict(shirt=(242, 140, 27), trim=(255, 255, 255), mark=(255, 255, 255), resy=(255, 255, 255), flex=(255, 243, 224), trim_light=True),
    'noir': dict(shirt=(40, 42, 48), trim=(242, 140, 27), mark=(242, 140, 27), resy=(255, 255, 255), flex=(242, 140, 27), dark=True),
}

def compose(rgb, alpha_, name):
    img = np.clip(np.dstack([rgb, alpha_[..., None] * 255]), 0, 255).astype(np.uint8)[y0:y1, x0:x1]
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name + '.png'), optimize=True)

# ------------------------------------------------------------------ 5. clignement : paupières fermées (peau des paupières + ligne de cils)
EYES = [(552, 168, 22, 15), (634, 165, 23, 15)]     # centre x, centre y, demi-largeur, demi-hauteur (image d'origine)
def blink(rgb, mirror):
    out = rgb.copy()
    for (ex, ey, rx, ry) in EYES:
        if mirror: ex = W - 1 - ex
        lid = rgb[ey - ry - 10:ey - ry - 4, ex - rx:ex + rx].reshape(-1, 3).mean(0)
        low = rgb[ey + ry + 2:ey + ry + 6, ex - rx:ex + rx].reshape(-1, 3).mean(0)
        m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m); d.ellipse((ex - rx - 3, ey - ry - 3, ex + rx + 3, ey + ry + 3), fill=255)
        m = np.array(m.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32)[..., None] / 255
        grad = np.linspace(0, 1, 2 * ry + 12)[:, None]; skin = out.copy()
        ys0 = ey - ry - 6
        for i in range(2 * ry + 12):
            skin[ys0 + i, ex - rx - 6:ex + rx + 6] = lid * (1 - grad[i]) + low * grad[i]
        out = out * (1 - m) + skin * m
        lash = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lash)
        d.arc((ex - rx, ey - ry * 1.2, ex + rx, ey + ry * 0.9), 20, 160, fill=255, width=4)
        lash = np.array(lash.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)[..., None] / 255
        out = out * (1 - lash) + np.array([28, 16, 10], np.float32) * lash
    return out

for name, o in OUTFITS.items():
    base = fg.copy()
    if o['shirt'] is not None: base = recolor(base, shirt, o['shirt'], dark=o.get('dark', False))
    if o['trim'] is not None: base = recolor(base, trim, o['trim'])
    for mirror in (False, True):
        b = base[:, ::-1].copy() if mirror else base.copy(); al = alpha[:, ::-1].copy() if mirror else alpha.copy()
        cx = 666 if not mirror else W - 1 - 666
        lg = logo_layer(o['mark'], o['resy'], o['flex'], cx, 396, mirror)
        la = lg[..., 3:] / 255 * np.clip(shade[:, ::-1] if mirror else shade, 0.6, 1.0)[..., None] ** 0.0
        sh = (shade[:, ::-1] if mirror else shade)[..., None]
        ink = lg[..., :3] * np.clip(0.55 + 0.5 * sh, 0, 1.08)     # le logo prend l'ombrage du tissu
        b = b * (1 - la) + ink * la
        suffix = '_miroir' if mirror else ''
        compose(b, al, f'qa_{name}{suffix}')
        compose(blink(b, mirror), al, f'qa_{name}{suffix}_yeux_fermes')

# ------------------------------------------------------------------ 6. médaillon (tête)
hx0, hy0, hx1, hy1 = 455, 0, 745, 290
head = np.clip(np.dstack([fg, alpha[..., None] * 255]), 0, 255).astype(np.uint8)[hy0:hy1, hx0:hx1]
Image.fromarray(head, 'RGBA').save(os.path.join(OUT, 'qa_tete.png'))
print('ok')
