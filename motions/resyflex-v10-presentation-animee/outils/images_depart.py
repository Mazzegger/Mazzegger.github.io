"""Images de départ des plans Veo (Google Flow, « Frames to video ») : l'avatar posé sur fond d'incrustation uni, 9:16.
usage : python3 outils/images_depart.py <dossier des poses webp> <poses.json> <photo du salon> <sortie>"""
import sys, os, json
from PIL import Image, ImageDraw, ImageFilter
POSES, PJ, SALON, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
P = json.load(open(PJ)); W, H = 1080, 1920
GREEN, BLUE = (0, 177, 64), (0, 71, 187)
# plan : pose, fond (vert, bleu pour le panneau au bouclier vert, ou photo du salon)
PLANS = {1: 'A07', 2: 'A12', 3: 'A19', 4: 'A23', 5: 'B09', 6: 'B18', 7: 'A08', 8: 'B10', 9: 'B15', 10: 'A17', 11: 'B11', 12: 'A21', 13: 'B06'}
def place(k, bottom=H):
    """Cadrage plan moyen : la tête la plus haute possible (place pour les gestes), le corps sort par le bas,
    et toute la pose (mains, accessoires) tient dans la largeur."""
    p = P[k]; im = Image.open(os.path.join(POSES, k + '.webp')).convert('RGBA'); bb = im.getbbox()
    s = min((W - 40) / (bb[2] - bb[0]), 340 / p['hw'])            # toute la pose dans la largeur, tête de 340 px au plus
    head_top = max(300, bottom + 24 - s * (p['h'] - p['ht']))     # le corps doit sortir par le bas
    if head_top > 700:                                            # pose coupée haut : on agrandit, quitte à rogner les côtés
        head_top = 700; s = (bottom + 24 - head_top) / (p['h'] - p['ht'])
    head_top = round(head_top); x = W / 2 - p['hx'] * s
    l, r = x + bb[0] * s, x + bb[2] * s
    if r - l <= W - 20: x += max(0, 20 - l) - max(0, r - (W - 20))
    else: x += (W - (l + r)) / 2
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    GEO[k] = dict(head_top=head_top, head_w=round(p['hw'] * s), head_x=round(x + p['hx'] * s))
    return im, round(x), round(head_top - p['ht'] * s)
GEO = {}
for n, k in PLANS.items():
    if n == 11:   # visite : il marche dans le salon (photo réelle d'une résidence)
        bg = Image.open(SALON).convert('RGB'); s = max(W / bg.width, H / bg.height)
        bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
        bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H)).convert('RGBA')
        im = Image.open(os.path.join(POSES, k + '.webp')).convert('RGBA'); sc = 1350 / im.height
        im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS); x, y = 300 - im.width // 2 + 150, 1800 - im.height
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((x + im.width * 0.15, 1770, x + im.width * 0.85, 1830), fill=(0, 0, 0, 110))
        bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14))); bg.alpha_composite(im, (x, y)); out = bg
    else:
        out = Image.new('RGBA', (W, H), BLUE if n == 12 else GREEN)
        im, x, y = place(k); out.alpha_composite(im, (x, y))
    out.convert('RGB').save(os.path.join(OUT, f'plan_{n:02d}.png'))
    print(n, k)
# géométrie de la tête dans chaque image de départ : sert à recaler les clips Veo au montage
json.dump({f'plan_{n:02d}': dict(pose=k, **GEO.get(k, {})) for n, k in PLANS.items()}, open(os.path.join(OUT, 'plans_geometrie.json'), 'w'), indent=1)
