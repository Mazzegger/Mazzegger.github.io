"""Vrai logo ResyFlex sur la poitrine (détection du symbole, effacement complet, pose du logo) + baskets sans virgule.
usage: logo3.py <logo-mark.png> <wordmark.png> <outdir> <keys...>"""
import sys, os, json
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage
MARK, WORD, OUT = sys.argv[1:4]; KEYS = sys.argv[4:]
os.makedirs(OUT, exist_ok=True)
H = json.load(open('pose/heads.json'))
OVR = json.load(open('pose/logo_override.json')) if os.path.exists('pose/logo_override.json') else {}
mark = Image.open(MARK).convert('RGBA'); mark = mark.crop(mark.getbbox())
word = Image.open(WORD).convert('RGBA'); word = word.crop((0, 0, word.width, int(word.height * 0.66))); word = word.crop(word.getbbox())
def two_tone(img, resy, flex):
    a = np.array(img).astype(np.float32); o = a.copy(); orng = (a[..., 0] > 150) & (a[..., 2] < 120)
    o[..., :3][orng] = flex; o[..., :3][~orng] = resy; return Image.fromarray(o.astype(np.uint8), 'RGBA')
def tint(img, col):
    a = np.array(img).astype(np.float32); a[..., :3] = col; return Image.fromarray(a.astype(np.uint8), 'RGBA')
blkM = tint(mark, (242, 140, 27)); blkW = two_tone(word, (27, 30, 39), (242, 140, 27))
MR = blkM.height / blkM.width
def logo_block(width):
    mw = int(width * 0.5); m = blkM.resize((mw, max(1, int(mw * MR))), Image.LANCZOS)
    wd = blkW.resize((width, max(1, int(width * blkW.height / blkW.width))), Image.LANCZOS)
    gap = int(width * 0.05); b = Image.new('RGBA', (width, m.height + gap + wd.height), (0, 0, 0, 0))
    b.alpha_composite(m, ((width - mw) // 2, 0)); b.alpha_composite(wd, (0, m.height + gap)); return b, m.height
def polyfill(img, region, sample):
    ys, xs = np.where(sample); out = img.copy()
    if len(ys) < 30: return out
    X = np.stack([np.ones_like(xs), xs, ys, xs * xs, xs * ys, ys * ys], 1).astype(np.float64)
    sc = np.array([1, 1e-2, 1e-2, 1e-4, 1e-4, 1e-4]); X = X * sc
    ry, rx = np.where(region); Xr = np.stack([np.ones_like(rx), rx, ry, rx * rx, rx * ry, ry * ry], 1).astype(np.float64) * sc
    for ch in range(3):
        coef, *_ = np.linalg.lstsq(X, img[ys, xs, ch].astype(np.float64), rcond=None)
        out[ry, rx, ch] = np.clip(Xr @ coef, 0, 255)
    return out
report = {}; dbg = []
for k in KEYS:
    h = H[k]; f = h['file']; w = h['w']; top = h['top']
    a = np.array(Image.open(f).convert('RGBA')).astype(np.float32); rgb = a[..., :3].copy(); al = a[..., 3] / 255; A = al > 0.5
    Hh, Ww = A.shape
    Rr, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]; val = rgb.max(2); sat = val - rgb.min(2)
    whiteL = (val > 175) & (sat < 60) & A
    orange = (Rr > 180) & (G > 60) & (G < 215) & (B < 140) & (sat > 120) & A
    band = np.zeros_like(A); band[int(top + 1.1 * w):int(min(Hh, top + 4.2 * w))] = True
    o = OVR.get(k, 'auto'); info = None
    if o is None: report[k] = None
    else:
        lab, n = ndimage.label(orange & band); comps = []
        for i in range(1, n + 1):
            c = lab == i; area = c.sum()
            if area < 0.0006 * w * w or area > 0.05 * w * w: continue
            ring = cv2.dilate(c.astype(np.uint8), np.ones((int(0.05 * w) | 1,) * 2, np.uint8)).astype(bool) & ~c
            wr = whiteL[ring].mean()
            if wr < 0.5: continue
            ys, xs = np.where(c); comps.append(dict(wr=wr, cx=xs.mean(), cy=ys.mean(), x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max(), area=area))
        if o != 'auto' and isinstance(o, dict) and 'mark' in o:
            mx0, my0, mx1, my1 = o['mark']; comps = [1]
        if comps:
            if not (isinstance(o, dict) and 'mark' in o):
                comps.sort(key=lambda d: -d['area'] * d['wr']); seed = comps[0]
                grp = [d for d in comps if abs(d['cx'] - seed['cx']) < 0.22 * w and abs(d['cy'] - seed['cy']) < 0.12 * w]
                mx0 = min(d['x0'] for d in grp); mx1 = max(d['x1'] for d in grp); my0 = min(d['y0'] for d in grp); my1 = max(d['y1'] for d in grp)
            mw_, mh_ = mx1 - mx0 + 1, my1 - my0 + 1; mcx = (mx0 + mx1) / 2
            comp_f = float(np.clip(MR * mw_ / mh_, 0.5, 1.0))   # compression horizontale (corps de trois-quarts)
            full_w = mh_ / MR                                   # largeur du symbole sans compression
            tw = 2.0 * full_w * comp_f                          # largeur du texte d'origine
            ex = 0.62 if comp_f > 0.8 else 0.85; rx0, rx1 = int(mcx - ex * tw), int(mcx + ex * tw); ry0, ry1 = int(my0 - 0.12 * mh_), int(my1 + (0.95 if comp_f > 0.8 else 1.15) * mh_)
            if isinstance(o, dict) and 'region' in o: rx0, ry0, rx1, ry1 = o['region']
            rx0 = max(0, rx0); ry0 = max(0, ry0); rx1 = min(Ww, rx1); ry1 = min(Hh, ry1)
            R = np.zeros_like(A); R[ry0:ry1, rx0:rx1] = True
            # protéger manches, bras, mains, montre : grandes composantes non blanches qui touchent le bord de la zone
            nonw = R & A & ~whiteL
            lab2, n2 = ndimage.label(nonw); protect = np.zeros_like(A)
            for i in range(1, n2 + 1):
                c = lab2 == i; ys, xs = np.where(c)
                touch = ys.min() <= ry0 or ys.max() >= ry1 - 1 or xs.min() <= rx0 or xs.max() >= rx1 - 1
                if not (touch and c.sum() > 0.003 * w * w): continue
                if comp_f <= 0.8:
                    mv = val[c].mean(); ms = sat[c].mean()
                    if mv < 120 and c.sum() < 0.02 * w * w: continue   # encre du faux logo
                    if ms > 120 and c.sum() < 0.012 * w * w: continue  # orange du faux logo
                protect |= c
            protect = cv2.dilate(protect.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~(orange & ~protect & R)
            region = R & A & ~protect
            ring = cv2.dilate(R.astype(np.uint8), np.ones((31, 31), np.uint8)).astype(bool) & ~R & whiteL
            ring |= R & whiteL & ~cv2.dilate((nonw & ~protect).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
            filled = polyfill(rgb, region, ring)
            # bord doux entre zone remplie et protégée
            rgb = np.where(region[..., None], filled, rgb)
            # angle : encre foncée de « Resy »
            ink = R & (val < 110) & A & ~protect; ang = 0.0
            if isinstance(o, dict) and 'angle' in o: ang = o['angle']
            elif ink.sum() > 40:
                ys, xs = np.where(ink)
                if xs.max() - xs.min() > 0.25 * tw:
                    p = np.polyfit(xs, ys, 1); ang = float(np.clip(np.degrees(np.arctan(p[0])), -14, 14))
            blk, mh_blk = logo_block(max(10, int(1.72 * full_w)))
            blk = blk.resize((max(6, int(blk.width * comp_f)), blk.height), Image.LANCZOS)
            scale_fix = mh_ / max(1, mh_blk); blk = blk.resize((max(6, int(blk.width * scale_fix)), max(6, int(blk.height * scale_fix))), Image.LANCZOS)
            bcx, bcy = mcx, my0 + blk.height / 2
            blk = blk.rotate(-ang, resample=Image.BICUBIC, expand=True)
            lay = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0)); lay.alpha_composite(blk, (int(bcx - blk.width / 2), int(bcy - blk.height / 2)))
            lg = np.array(lay).astype(np.float32); la = lg[..., 3:] / 255 * (A & ~protect)[..., None]
            shade = np.clip(cv2.GaussianBlur(rgb.mean(2), (0, 0), 6) / 238, 0.55, 1.05)[..., None]
            rgb = rgb * (1 - la) + np.clip(lg[..., :3] * shade, 0, 255) * la
            info = dict(mark=[int(mx0), int(my0), int(mx1), int(my1)], region=[rx0, ry0, rx1, ry1], angle=round(ang, 1), comp=round(comp_f, 2))
        report[k] = info
    if Hh > 6.5 * w:   # baskets : virgule orange effacée
        foot = np.zeros_like(A); foot[int(Hh * 0.86):] = True
        sw = cv2.dilate((orange & foot).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & A
        if sw.sum():
            fixed = cv2.inpaint(np.clip(rgb, 0, 255).astype(np.uint8)[..., ::-1], sw.astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)[..., ::-1].astype(np.float32)
            rgb = np.where(sw[..., None], fixed, rgb)
    outp = np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)
    Image.fromarray(outp, 'RGBA').save(os.path.join(OUT, k + '.png'))
    im0 = Image.open(f).convert('RGBA'); im1 = Image.fromarray(outp, 'RGBA')
    if info: bx = info['region']; cx = (bx[0] + bx[2]) / 2; cy = (bx[1] + bx[3]) / 2; s0 = max(bx[2] - bx[0], bx[3] - bx[1]) * 0.9 + 20
    else: cx = h['cx']; cy = top + 2.2 * w; s0 = 0.8 * w
    box = (int(cx - s0), int(cy - s0 * 0.75), int(cx + s0), int(cy + s0 * 0.75)); pair = []
    for im in (im0, im1):
        bg = Image.new('RGB', im.size, (110, 160, 200)); bg.paste(im, (0, 0), im); c = bg.crop(box); pair.append(c.resize((200, int(c.height * 200 / c.width))))
    t = Image.new('RGB', (404, pair[0].height + 14), 'white'); t.paste(pair[0], (0, 14)); t.paste(pair[1], (204, 14)); ImageDraw.Draw(t).text((2, 1), f"{k} {info['angle'] if info else '-'} {info['comp'] if info else ''}", fill=(0, 0, 0)); dbg.append(t)
json.dump(report, open(os.path.join(OUT, '_logo.json'), 'w'), indent=1)
cols = 4; th = max(t.height for t in dbg)
S = Image.new('RGB', (cols * 408, ((len(dbg) + cols - 1) // cols) * (th + 4)), 'white')
for i, t in enumerate(dbg): S.paste(t, ((i % cols) * 408, (i // cols) * (th + 4)))
S.save(os.path.join(OUT, '_debug.jpg'), quality=85)
print(json.dumps(report))
