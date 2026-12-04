"""Image de départ du plan 9 (téléphone) : l'épaule gauche manque (fond vert entre le col et la main).
Ce script la repeint (poitrine blanche, haut de manche orange, contour arrondi) pour que le modèle anime une épaule complète,
au lieu d'inventer des éclaboussures quand la main descend. Même géométrie que repare_plan09.py, à l'échelle de l'image.

usage : python3 repare_depart09.py kit_flow/plan_09.png kit_flow/plan_09.png
"""
import sys
import numpy as np, cv2

SRC, DST = sys.argv[1:3]
f = cv2.cvtColor(cv2.imread(SRC), cv2.COLOR_BGR2RGB)
H, W = f.shape[:2]; S = W / 720                                   # géométrie mesurée sur la vidéo 720 × 1280
D = np.array([3.8, 0.8])                                          # décalage image de départ → vidéo (position du col)
OUTLINE = [(404, 613), (430, 620), (458, 630), (483, 642), (503, 655), (517, 671), (525, 690), (528, 712), (527, 735),
           (525, 755), (525, 775), (527, 795)]
ZONE = [(398, 622), (404, 600), (440, 582), (562, 582), (562, 740), (392, 740), (392, 640)]   # au-dessus du bas de la main
SEAM = [(470, 636), (482, 670), (493, 705), (500, 735), (503, 760), (502, 800)]
WHITE = np.array([255, 255, 252], np.float32); ORANGE = np.array([251, 116, 7], np.float32)


def P(pts): return (np.array(pts, np.float32) + D) * S


def poly(pts):
    m = np.zeros((H * 4, W * 4), np.uint8)
    cv2.fillPoly(m, [np.round(P(pts) * 4).astype(np.int32)], 255, cv2.LINE_AA)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV).astype(np.int16); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
key = np.median(f[:30].reshape(-1, 3), 0); kc = cv2.cvtColor(key.reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2YCrCb)[0, 0].astype(np.float32)
ycc = cv2.cvtColor(f, cv2.COLOR_RGB2YCrCb).astype(np.float32)
galpha = np.clip((np.hypot(ycc[..., 1] - kc[1], ycc[..., 2] - kc[2]) - 18) / 28, 0, 1)

# main (peau) et téléphone (sombre) restent devant ; col orange conservé
skin = (h >= 5) & (h <= 13) & (s >= 125) & (s <= 224) & (v > 45)
dark = (v < 110) & ~((h > 40) & (h < 85) & (s > 100))
k = cv2.morphologyEx((skin | dark).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
n, lab, st, _ = cv2.connectedComponentsWithStats(k); big = np.zeros(n, bool); big[1:] = st[1:, 4] >= 1400; k = big[lab].astype(np.uint8)
ff = k.copy(); cv2.floodFill(ff, None, (0, 0), 1); k = k | (1 - ff)
rim = ((s < 70) & (v > 110)).astype(np.uint8); k = np.maximum(k, cv2.dilate(k, np.ones((7, 7), np.uint8)) & rim)
col = ((h >= 4) & (h <= 20) & (s > 200) & (v > 120)).astype(np.uint8)
y0, y1, x0, x1 = int(560 * S), int(650 * S), int(320 * S), int(440 * S)
n, lab, st, _ = cv2.connectedComponentsWithStats(col[y0:y1, x0:x1]); cm = np.zeros((H, W), np.uint8)
cm[y0:y1, x0:x1] = lab == 1 + int(np.argmax(st[1:, 4])); cm[:, int((418 + D[0]) * S):] = 0
keep = cv2.GaussianBlur(np.maximum(k, cm).astype(np.float32), (3, 3), 0) * galpha

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
zone = poly(ZONE) * np.clip((xx - (392 + D[0]) * S) / (12 * S), 0, 1) * np.clip(((740 + D[1]) * S - yy) / (20 * S), 0, 1)
zone *= np.clip(((550 + D[0]) * S - xx) / (14 * S), 0, 1) * np.clip((yy - (582 + D[1]) * S) / (10 * S), 0, 1)
shoulder = poly(OUTLINE + [(527, 840), (392, 840), (392, 613)]); orange = poly(SEAM + [(502, 840), (560, 840), (560, 600)])
dist = cv2.distanceTransform((shoulder > 0.5).astype(np.uint8), cv2.DIST_L2, 5) / S
sx = np.interp(yy, [p[1] * S + D[1] * S for p in SEAM], [p[0] * S + D[0] * S for p in SEAM])
shade_w = 1 - 0.06 * np.exp(-dist / 7)
shade_o = 1 - 0.14 * np.exp(-dist / 9) - 0.05 * np.exp(-np.abs(xx - sx) / (3 * S))
fill = WHITE * shade_w[..., None] * (1 - orange[..., None]) + ORANGE * shade_o[..., None] * orange[..., None]
fill = fill * shoulder[..., None] + key.astype(np.float32) * (1 - shoulder[..., None])
fl = f.astype(np.float32); r, g, b = fl[..., 0], fl[..., 1], fl[..., 2]
desp = np.stack([r, np.minimum(g, np.maximum(r, b) + 6), b], -1)
rel = cv2.erode((keep > 0.97).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
den = cv2.GaussianBlur(rel, (13, 13), 0)[..., None]
prop = cv2.GaussianBlur(desp * rel[..., None], (13, 13), 0) / np.maximum(den, 1e-3)
desp = np.where((rel[..., None] > 0) | (den < 0.02), desp, prop)
inner = keep[..., None] * desp + (1 - keep[..., None]) * fill
out = fl * (1 - zone[..., None]) + inner * zone[..., None]
cv2.imwrite(DST, cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
print('image de départ réparée →', DST)
