import json, os
from PIL import Image
H = json.load(open('pose/heads.json'))
SRC = {}
for k in 'A07 A08 A09 A10 A11 A12 A17 A19 A24 A29 B06 B19 B20 B21 B24'.split(): SRC[k] = f'pose/fix/{k}.png'
for k in 'B09 B10 B17'.split(): SRC[k] = f'pose/fix3q/{k}.png'
for k in 'B11 B12'.split(): SRC[k] = f'pose/fixside/{k}.png'
SRC['A28'] = 'pose/fixA28/A28.png'
for k in 'A06 A21 A23 A26 B15 B18 B22'.split(): SRC[k] = H[k]['file']
# bouche : (x, y du pli des lèvres, largeur) lus sur les planches quadrillées
M = {'A06': (298, 562, 220), 'A07': (372, 272, 110), 'A08': (362, 284, 105), 'A09': (280, 318, 100), 'A10': (520, 328, 120), 'A11': (442, 292, 110),
     'A12': (425, 307, 105), 'A17': (465, 315, 115), 'A19': (403, 193, 55), 'A21': (402, 222, 75), 'A23': (342, 268, 60), 'A29': (455, 432, 180),
     'B06': (336, 184, 62), 'B09': (520, 318, 85), 'B10': (628, 325, 80), 'B15': (278, 205, 50), 'B18': (378, 258, 70), 'B19': (615, 342, 100),
     'B21': (650, 182, 78), 'B22': (345, 327, 110)}
# poses bouche ouverte sur les dents : pli placé sous les dents (pas de bande de dents ajoutée) ; autres : pli abaissé de 1,5 % de tête
TEETH = {'A11': 298, 'A29': 445, 'B19': 346, 'B21': 188, 'B22': 333, 'B10': 333}
def mouth(k, m, hw):
    if not m: return None
    if k in TEETH: return [m[0], TEETH[k], m[2], 1]
    return [m[0], round(m[1] + 0.015 * hw), m[2], 0]
OUT = 'resy/remotion9/public/img/poses'; os.makedirs(OUT, exist_ok=True)
data = {}
for k, f in SRC.items():
    im = Image.open(f).convert('RGBA')
    im.save(f'{OUT}/{k}.webp', 'WEBP', quality=92, method=6)
    h = H[k]; m = M.get(k)
    data[k] = dict(w=im.width, h=im.height, hx=round(h['cx'], 1), ht=h['top'], hw=h['w'], mouth=mouth(k, m, h['w']))
json.dump(data, open('resy/remotion9/src/poses.json', 'w'), indent=1)
print(len(data), sum(os.path.getsize(f'{OUT}/{k}.webp') for k in data) / 1e6, 'MB')
