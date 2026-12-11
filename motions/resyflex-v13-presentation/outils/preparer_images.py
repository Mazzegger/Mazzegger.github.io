"""Prépare les images du film à partir des captures du site (outils/capturer_site.cjs) et des photos des annonces.

Captures : resy-flex.com en vue mobile 430 × 932, @3x (1290 × 2796). Photos : api.resy-flex.com (?w=2000).
usage : python3 outils/preparer_images.py <dossier des captures> <dossier des photos> public/img
"""
import sys, os, glob, json
from PIL import Image, ImageDraw
import segno

CAP, PH, OUT = sys.argv[1:4]
img = lambda n: Image.open(os.path.join(CAP, n + '.png')).convert('RGB')

top = img('home_top'); top.save(f'{OUT}/scr_top.jpg', quality=90)
img('home_search').save(f'{OUT}/scr_search.jpg', quality=90)
img('partner_top').save(f'{OUT}/scr_partner.jpg', quality=90)
top.crop((0, 0, 1290, 288)).save(f'{OUT}/hdr.png')                 # en-tête fixe du site (96 px CSS)
top.crop((0, 2623, 1290, 2796)).save(f'{OUT}/nav.png')             # barre de navigation fixe du bas
top.crop((40, 556, 1250, 760)).save(f'{OUT}/bar.png')              # barre de recherche « Où allez-vous ? »
img('home_search').crop((190, 628, 350, 692)).save(f'{OUT}/typed.png')   # « Abidjan » tapé dans la barre
img('home_nonav').crop((0, 288, 1290, 6705)).save(f'{OUT}/page.jpg', quality=88)   # page d'accueil sans la barre fixe
card = img('home_best').crop((48, 334, 622, 1267)).convert('RGBA')               # 1re carte « Meilleures résidences »
m = Image.new('L', card.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=44, fill=255)
card.putalpha(m); card.save(f'{OUT}/card.png')

# photos utilisées : p01 (le-premium), p02 (résidence 9), p03 (résidence 6), p05 (prestige 1), p10 (résidence 7)
for f in sorted(glob.glob(os.path.join(PH, 'p*.jpg'))):
    im = Image.open(f).convert('RGB'); name = os.path.basename(f)[:3]
    if name not in ('p01', 'p02', 'p03', 'p05', 'p10'): continue
    if name != 'p03':                                                # p03 gardée en pleine définition (plein cadre)
        s = 1600 / max(im.size)
        if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.jpg', quality=88)

# QR code d'illustration : il renvoie simplement vers https://resy-flex.com
q = segno.make('https://resy-flex.com', error='m', micro=False)
json.dump([[1 if c else 0 for c in row] for row in q.matrix], open('src/qr.json', 'w'))
print('ok')
