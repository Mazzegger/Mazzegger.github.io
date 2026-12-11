"""Sous-titres mot à mot (src/captions.json) et ouverture de la bouche (src/mouth_env.json) à partir de la voix off.
À lancer depuis le dossier du projet après avoir changé de voix : transcrire la nouvelle voix avec Whisper
(voix/mots_whisper.json), mettre à jour voix/phrases.json (début et fin de chaque phrase), puis python3 outils/sous_titres_bouche.py."""
import json, re, difflib, unicodedata
import numpy as np, soundfile as sf
segs = json.load(open('voix/mots_whisper.json'))   # transcription Whisper de la voix (mots horodatés)
ww = [dict(w=w['w'].strip(), s=w['s'], e=w['e']) for s in segs for w in s['words']]
script = open('voix/script.txt').read().split()
def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if unicodedata.category(c) != 'Mn')
    x = x.replace('resiflex', 'resyflex').replace('10', 'dix'); return re.sub(r"[^a-z0-9]", '', x)
# découper les mots du script comme whisper (« d'Ivoire », « Laissez-moi »)
toks = []
for t in script:
    if t in ('!', '?', '.', ',', ':'): toks[-1] += t; continue
    toks.append(t)
A = [norm(t) for t in toks]; Bn = [norm(w['w']) for w in ww]
# alignement au niveau caractères pour robustesse
sa = ''.join(A); sb = ''.join(Bn)
posA = []; c = 0
for a in A: posA.append((c, c + len(a))); c += len(a)
posB = []; c = 0
for b in Bn: posB.append((c, c + len(b))); c += len(b)
sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
mapc = {}
for blk in sm.get_matching_blocks():
    for i in range(blk.size): mapc[blk.a + i] = blk.b + i
def btime(cb, end=False):
    for j, (x0, x1) in enumerate(posB):
        if x0 <= cb < x1 or (end and x0 < cb + 1 <= x1):
            w = ww[j]; f = (cb - x0) / max(1, x1 - x0)
            return w['s'] + (w['e'] - w['s']) * f if not end else w['s'] + (w['e'] - w['s']) * ((cb + 1 - x0) / max(1, x1 - x0))
    return None
caps = []
for t, (a0, a1) in zip(toks, posA):
    ins = [mapc[i] for i in range(a0, a1) if i in mapc]
    s = btime(ins[0]) if ins else None; e = btime(ins[-1], True) if ins else None
    caps.append(dict(w=t, s=s, e=e))
# combler les trous
for i, c in enumerate(caps):
    if c['s'] is None:
        prev = next((caps[j]['e'] for j in range(i - 1, -1, -1) if caps[j]['e'] is not None), 0)
        nxt = next((caps[j]['s'] for j in range(i + 1, len(caps)) if caps[j]['s'] is not None), prev + 0.3)
        c['s'] = prev; c['e'] = nxt
# recalage phrase par phrase sur les temps exacts de chaque phrase de la voix (voix/phrases.json)
lines = json.load(open('voix/phrases.json')); i0 = 0
for k, ln in enumerate(lines):
    n = 0; txt = ln['text'].split()
    for t in txt:
        if t not in ('!', '?', '.', ',', ':'): n += 1
    grp = caps[i0:i0 + n]; a, b = grp[0]['s'], max(c['e'] for c in grp)
    for c in grp:
        f = lambda x: ln['s'] + (x - a) / max(1e-6, b - a) * (ln['e'] - ln['s'])
        c['s'], c['e'], c['k'] = f(c['s']), f(c['e']), k
    i0 += n
assert i0 == len(caps), (i0, len(caps))
for c in caps: c['s'] = round(c['s'], 3); c['e'] = round(c['e'], 3)
json.dump(caps, open('src/captions.json', 'w'), ensure_ascii=False, indent=0)
print(len(caps), [(c['w'], c['s']) for c in caps[:12]], [(c['w'], c['s']) for c in caps[-8:]])
# enveloppe de la voix pour la bouche (30 i/s)
y, sr = sf.read('voix/voix_off_piper.flac'); y = y if y.ndim == 1 else y.mean(1)
hop = sr // 30; n = len(y) // hop
rms = np.sqrt((y[:n * hop].reshape(n, hop) ** 2).mean(1))
db = 20 * np.log10(rms + 1e-6); lo, hi = np.percentile(db[db > -60], [20, 97])
env = np.clip((db - lo) / (hi - lo), 0, 1) ** 0.8
env[db < -45] = 0
json.dump([round(float(v), 3) for v in env], open('src/mouth_env.json', 'w'))
print('env', n, len(y) / sr)
