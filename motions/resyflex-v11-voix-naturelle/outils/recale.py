"""Après le montage de la nouvelle voix :
1. sous-titres mot à mot (captions.json) : mots du script alignés sur la transcription Whisper de la voix montée,
   puis recalés phrase par phrase sur les débuts et fins exacts (phrases.json) ;
2. warp.json : pour chaque mot, [temps dans la nouvelle voix, temps dans la voix d'origine]. Le film s'en sert pour
   recaler chaque animation sur son mot ; build_audio s'en sert pour recaler les effets sonores.

usage : python3 recale.py <dossier voix v11 (phrases.json, mots_whisper.json)> <script.txt> <captions.json d'origine> <dossier src du film>
"""
import sys, os, json, re, difflib, unicodedata

VD, SCRIPT, OLDCAP, SRC = sys.argv[1:5]
segs = json.load(open(os.path.join(VD, 'mots_whisper.json')))
ww = [dict(w=w['w'].strip(), s=w['s'], e=w['e']) for s in segs for w in s['words']]
script = open(SCRIPT).read().split()


def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if unicodedata.category(c) != 'Mn')
    x = x.replace('resiflex', 'resyflex').replace('resy-flex', 'resyflex').replace('30', 'trente').replace('%', 'pourcent').replace('10', 'dix')
    return re.sub(r'[^a-z]', '', x)


toks = []
for t in script:
    if t in ('!', '?', '.', ',', ':'): toks[-1] += t; continue
    toks.append(t)
A = [norm(t) for t in toks]; Bn = [norm(w['w']) for w in ww]
sa, sb = ''.join(A), ''.join(Bn)
posA, posB, c = [], [], 0
for a in A: posA.append((c, c + len(a))); c += len(a)
c = 0
for b in Bn: posB.append((c, c + len(b))); c += len(b)
mapc = {}
for blk in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_matching_blocks():
    for i in range(blk.size): mapc[blk.a + i] = blk.b + i


def btime(cb, end=False):
    for j, (x0, x1) in enumerate(posB):
        if x0 <= cb < x1:
            w = ww[j]; f = ((cb + 1 if end else cb) - x0) / max(1, x1 - x0)
            return w['s'] + (w['e'] - w['s']) * f
    return None


caps = []
for t, (a0, a1) in zip(toks, posA):
    ins = [mapc[i] for i in range(a0, a1) if i in mapc]
    caps.append(dict(w=t, s=btime(ins[0]) if ins else None, e=btime(ins[-1], True) if ins else None))
for i, c in enumerate(caps):
    if c['s'] is None:
        prev = next((caps[j]['e'] for j in range(i - 1, -1, -1) if caps[j]['e'] is not None), 0)
        nxt = next((caps[j]['s'] for j in range(i + 1, len(caps)) if caps[j]['s'] is not None), prev + 0.3)
        c['s'], c['e'] = prev, nxt
lines = json.load(open(os.path.join(VD, 'phrases.json'))); i0 = 0
for k, ln in enumerate(lines):
    n = sum(1 for t in ln['text'].split() if t not in ('!', '?', '.', ',', ':'))
    grp = caps[i0:i0 + n]; a, b = grp[0]['s'], max(c['e'] for c in grp)
    # Whisper place souvent le premier mot un peu tôt ou tard : on recale sur les vrais bords de la phrase posée (silences retirés)
    for c in grp:
        f = lambda x: ln['s'] + 0.03 + (x - a) / max(1e-6, b - a) * (ln['e'] - 0.07 - ln['s'] - 0.03)
        c['s'], c['e'], c['k'] = round(f(c['s']), 3), round(f(c['e']), 3), k
    i0 += n
assert i0 == len(caps), (i0, len(caps))
json.dump(caps, open(os.path.join(SRC, 'captions.json'), 'w'), ensure_ascii=False, indent=0)

old = json.load(open(OLDCAP)); assert len(old) == len(caps), (len(old), len(caps))
pairs = [(0.0, 0.0)]
for o, n in zip(old, caps):
    for a, b in ((n['s'], o['s']), (n['e'], o['e'])):
        if a > pairs[-1][0] + 0.01 and b > pairs[-1][1] + 0.01: pairs.append((round(a, 3), round(b, 3)))
pairs.append((88.0, 88.0))
json.dump(pairs, open(os.path.join(SRC, 'warp.json'), 'w'))
dev = max(abs(a - b) for a, b in pairs)
print(len(caps), 'mots ;', len(pairs), 'points de recalage ; écart maximal', round(dev, 2), 's')
