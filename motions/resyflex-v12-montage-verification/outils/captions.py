"""Sous-titres mot à mot à partir de la transcription Whisper (large-v3).
Pages découpées à la main par idée (PAGES), mots horodatés par Whisper, « ResyFlex » réécrit
(Whisper entend « Résiflex »), élisions recollées. Les mots précédés de * sont mis en évidence.
usage : python3 captions.py <mots_large.json> <captions.json>
"""
import sys, json, re
SRC, OUT = sys.argv[1:3]
PAGES = """Comment ResyFlex s'assure
de la *conformité des annonces
sur sa plateforme ?
Pour assurer la conformité
des annonces sur sa plateforme,
ResyFlex fait des *vérifications.
Il y a *deux types de vérifications.
La vérification *en *ligne,
qui consiste à contrôler
la conformité des *équipements
de l'annonce.
Et la vérification *physique,
qui va encore *plus *loin
en visitant la résidence
de manière physique
pour contrôler l'état général,
l'environnement immédiat,
les équipements et tout.
Une résidence qui a été
vérifiée *en *ligne
a un *badge *jaune
de *pré-vérification.
Une résidence qui a été
vérifiée *physiquement
a un *badge *vert.
Avec ResyFlex,
ce que vous *voyez
est ce que vous *trouvez.""".split('\n')
segs = json.load(open(SRC))
ws = []
for s in segs:
    for w in s['words']:
        t = w['w'].strip()
        if ws and (t.startswith("'") or t.startswith('-')) and w['s'] - ws[-1]['e'] < 0.05:
            ws[-1]['w'] += t; ws[-1]['e'] = w['e']; continue
        ws.append(dict(w=t, s=w['s'], e=w['e']))
norm = lambda x: re.sub(r'[^a-zàâçéèêëîïôûùüÿœ\-]', '', x.lower().replace('résiflex', 'resyflex'))
out, i = [], 0
for k, line in enumerate(PAGES):
    toks = [t for t in line.split() if t != '?']
    words = []
    for t in toks:
        key = t.startswith('*'); t = t.lstrip('*')
        w = ws[i]; assert norm(w['w']) == norm(t), (k, t, w['w']); i += 1
        words.append(dict(w=t, s=round(w['s'], 3), e=round(w['e'], 3), key=key))
    if line.endswith('?'): words[-1]['w'] += ' ?'
    for w in words: w['w'] = re.sub(r'[,.]$', '', w['w'])
    out.append(dict(s=words[0]['s'], e=words[-1]['e'], words=words, tag=('tagline' if k >= len(PAGES) - 3 else None)))
assert i == len(ws), (i, len(ws))
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
for p in out: print(f"{p['s']:6.2f}-{p['e']:6.2f}  " + ' '.join(('*' + w['w'] if w['key'] else w['w']) for w in p['words']))
