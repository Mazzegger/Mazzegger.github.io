"""Détecte tête (cheveux+barbe), yeux et bouche pour chaque pose. usage: detect.py out.json dir1:prefix dir2:prefix"""
import sys, glob, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
res = {}
for arg in sys.argv[2:]:
    d, p = arg.split(':')
    for f in sorted(glob.glob(d + '/c*.png')):
        key = p + os.path.basename(f)[1:3]
        a = np.array(Image.open(f).convert('RGBA')).astype(np.float32)
        rgb = a[..., :3]; al = a[..., 3] > 128; H, W = al.shape
        val = rgb.max(2); sat = rgb.max(2) - rgb.min(2)
        dark = (val < 75) & al
        dark = ndimage.binary_opening(dark, iterations=2)
        lab, n = ndimage.label(dark)
        best = None
        for i in range(1, n + 1):
            ys, xs = np.where(lab == i)
            if len(ys) < 0.002 * H * W: continue
            score = ys.min()  # le plus haut
            if best is None or score < best[0]: best = (score, i)
        if best is None: print(key, 'no head'); continue
        comp = lab == best[1]; ys, xs = np.where(comp)
        top = ys.min()
        # largeur de la tête : largeur max du composant sur les 40 % supérieurs
        hh = ys.max() - top
        rows = [(r, xs[ys == r]) for r in range(top, top + int(0.45 * hh)) if (ys == r).any()]
        wmax = max(r[1].max() - r[1].min() for r in rows)
        x0 = min(r[1].min() for r in rows); x1 = max(r[1].max() for r in rows)
        res[key] = dict(file=f, size=[W, H], top=int(top), bottom=int(ys.max()), x0=int(x0), x1=int(x1), cx=float((x0 + x1) / 2), w=int(wmax))
        print(key, res[key])
json.dump(res, open(sys.argv[1], 'w'), indent=1)
