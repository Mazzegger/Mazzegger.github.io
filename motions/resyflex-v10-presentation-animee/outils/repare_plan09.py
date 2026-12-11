"""Réparation du plan 9 (téléphone) : l'image de départ n'a pas d'épaule gauche (fond vert entre le col et la main).
Quand la main descend, le modèle y fait apparaître des éclaboussures orange et blanches (le logo qui se défait).
Ce script repeint l'épaule dans chaque image, avant le détourage : poitrine blanche et haut de manche orange, contour
arrondi, suivi du léger mouvement du torse (position du col). La main et le téléphone restent devant.

usage : python3 repare_plan09.py plans_ia/wan_09.mp4 plans_ia/wan_09_repare.mp4   (key_clips.py prend ensuite le plan réparé)
"""
import sys, subprocess, json
import numpy as np, cv2

SRC, DST = sys.argv[1:3]
W, H = 720, 1280

# géométrie dans la première image (pixels du clip 720×1280)
OUTLINE = [(404, 613), (430, 620), (458, 630), (483, 642), (503, 655), (517, 671), (525, 690), (528, 712), (527, 735),
           (525, 755), (525, 775), (527, 795)]                       # haut de l'épaule puis bord extérieur du bras
ZONE = [(398, 622), (404, 600), (440, 582), (562, 582), (562, 800), (392, 800), (392, 640)]   # zone repeinte : épaule + éclaboussures autour
SEAM = [(470, 636), (482, 670), (493, 705), (500, 735), (503, 760), (502, 800)]   # couture blanc / orange
WHITE = np.array([255, 255, 252], np.float32)                         # RGB, mesuré sur la poitrine
ORANGE = np.array([251, 116, 7], np.float32)                          # RGB, mesuré sur la manche visible


def frames(p):
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while True:
        b = pr.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    pr.wait()


def collar(f, mask=False):
    """Centre du col orange (repère du torse) ; mask=True : masque du col (gardé devant la zone repeinte)."""
    hsv = cv2.cvtColor(f[560:650, 320:440], cv2.COLOR_RGB2HSV)
    m = ((hsv[..., 0] >= 4) & (hsv[..., 0] <= 20) & (hsv[..., 1] > 200) & (hsv[..., 2] > 120)).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    i = 1 + int(np.argmax(st[1:, 4]))
    if mask:
        out = np.zeros((H, W), np.float32); out[560:650, 320:440] = lab == i; out[:, 418:] = 0
        return cv2.GaussianBlur(out, (3, 3), 0)
    return cen[i] + [320, 560]


def poly_mask(pts, d):
    m = np.zeros((H * 4, W * 4), np.uint8)
    cv2.fillPoly(m, [np.round((np.array(pts, np.float32) + d) * 4).astype(np.int32)], 255, cv2.LINE_AA)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def keep_mask(f):
    """Main (peau) et téléphone (sombre) : ce qui reste devant l'épaule repeinte."""
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV).astype(np.int16)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    skin = (h >= 5) & (h <= 13) & (s >= 125) & (s <= 224) & (v > 45)
    dark = (v < 110) & ~((h > 40) & (h < 85) & (s > 100))
    k = (skin | dark).astype(np.uint8)
    k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(k)
    big = np.zeros(n, bool); big[1:] = st[1:, 4] >= 600                 # les éclaboussures sont petites
    k = big[lab].astype(np.uint8)
    ff = k.copy(); cv2.floodFill(ff, None, (0, 0), 1)                   # trous (reflets des ongles…) bouchés
    k = k | (1 - ff)
    rim = ((s < 70) & (v > 110)).astype(np.uint8)                       # liseré clair du téléphone
    k = np.maximum(k, cv2.dilate(k, np.ones((5, 5), np.uint8)) & rim)
    return cv2.GaussianBlur(k.astype(np.float32), (3, 3), 0)


def green_alpha(f):
    ycc = cv2.cvtColor(f, cv2.COLOR_RGB2YCrCb).astype(np.float32)
    d = np.hypot(ycc[..., 1] - float(kc[1]), ycc[..., 2] - float(kc[2]))
    return np.clip((d - 18) / 28, 0, 1)


fs = list(frames(SRC)); n = len(fs)
c = np.array([collar(f) for f in fs]); c -= c[0]
c = np.stack([cv2.GaussianBlur(np.array([np.median(c[max(0, i - 4):i + 5, j]) for i in range(n)], np.float32).reshape(-1, 1), (1, 9), 0).ravel()
              for j in range(2)], 1)                                     # mouvement du torse lissé
key = np.median(np.concatenate([fs[0][:20].reshape(-1, 3)]), 0)
kc = cv2.cvtColor(key.reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2YCrCb)[0, 0]
print('fond', key, 'YCrCb', kc, 'déplacement max', np.abs(c).max(0).round(1))

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-i', SRC, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '10', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                        '-c:a', 'copy', DST], stdin=subprocess.PIPE)
for i, f in enumerate(fs):
    d = c[i]
    zone = poly_mask(ZONE, d)
    zone *= np.clip((xx - (392 + d[0])) / 12, 0, 1) * np.clip(((800 + d[1]) - yy) / 26, 0, 1)   # fondu côté poitrine et vers le bas
    zone *= np.clip(((550 + d[0]) - xx) / 14, 0, 1) * np.clip((yy - (582 + d[1])) / 10, 0, 1)    # fondu à droite et en haut
    shoulder = poly_mask(OUTLINE + [(392, 800), (392, 613)], d)
    orange = poly_mask(SEAM + [(560, 800), (560, 600)], d)
    dist = cv2.distanceTransform((shoulder > 0.5).astype(np.uint8), cv2.DIST_L2, 5)               # distance au contour
    shade_w = 1 - 0.06 * np.exp(-dist / 7)
    shade_o = 1 - 0.14 * np.exp(-dist / 9) - 0.05 * np.exp(-np.abs(xx - np.interp(yy, [p[1] + d[1] for p in SEAM], [p[0] + d[0] for p in SEAM])) / 3)
    fill = (WHITE * shade_w[..., None]) * (1 - orange[..., None]) + (ORANGE * shade_o[..., None]) * orange[..., None]
    fill = fill * shoulder[..., None] + np.array(key, np.float32) * (1 - shoulder[..., None])     # hors de l'épaule : fond vert
    fl = f.astype(np.float32)
    r, g, b = fl[..., 0], fl[..., 1], fl[..., 2]
    desp = np.stack([r, np.minimum(g, np.maximum(r, b) + 6), b], -1)                             # main sans reflet vert
    k = np.maximum(keep_mask(f), collar(f, True)) * green_alpha(f)
    # bord de la main : les pixels mêlés de vert prennent la couleur de la main juste à côté (pas de liseré sombre)
    rel = cv2.erode((k > 0.97).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    den = cv2.GaussianBlur(rel, (9, 9), 0)[..., None]
    prop = cv2.GaussianBlur(desp * rel[..., None], (9, 9), 0) / np.maximum(den, 1e-3)
    desp = np.where((rel[..., None] > 0) | (den < 0.02), desp, prop)
    k = cv2.GaussianBlur(k, (3, 3), 0)
    inner = k[..., None] * desp + (1 - k[..., None]) * fill
    out = fl * (1 - zone[..., None]) + inner * zone[..., None]
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait()
print('réparé', n, 'images →', DST)
