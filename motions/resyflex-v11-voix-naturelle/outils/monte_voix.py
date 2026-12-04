"""Montage de la voix off v11 : chaque ligne du script a été générée en plusieurs prises (kyutai_lignes.py).
Chaque prise est découpée en phrases (Whisper + silence le plus bas entre deux phrases), chaque phrase est notée
(texte bien prononcé, durée qui tient dans sa place, montée de voix sur les questions), la meilleure prise de chaque
phrase est posée au début exact de la phrase d'origine (voix/phrases.json) : les animations restent calées.
Une phrase trop longue pour sa place est légèrement accélérée (Rubber Band, hauteur conservée).

usage : python3 monte_voix.py <dossier des prises> <phrases.json d'origine> <script.txt> <dossier de sortie>
sortie : voix_off.wav (48 kHz), phrases.json (nouveaux débuts et fins), mots_whisper.json, choix.json
"""
import sys, os, json, re, glob, difflib, unicodedata, subprocess
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

TAKES, PHR, SCRIPT, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
SR = 24000; OSR = 48000; DUR = 88.0
phr = json.load(open(PHR)); lines = open(SCRIPT).read().strip().split('\n')
CUTS = [0.95, 5.45, 12.2, 21.08, 28.36, 34.22, 41.82, 45.9, 46.3, 52.47, 58.76, 68.5, 72.17, 77.25]   # débuts des plans animés (segments.json)
wm = WhisperModel('small', device='cpu', compute_type='int8')


def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if unicodedata.category(c) != 'Mn')
    x = x.replace('resiflex', 'resyflex').replace('resy-flex', 'resyflex').replace('30', 'trente').replace('%', 'pourcent').replace('10', 'dix')
    x = x.replace('qr code', 'qrcode').replace('q r code', 'qrcode').replace('s m s', 'sms')
    return re.sub(r'[^a-z]', '', x)


def words(y):
    segs, _ = wm.transcribe(y.astype(np.float32) if SR == 16000 else librosa.resample(y, orig_sr=SR, target_sr=16000).astype(np.float32),
                            language='fr', beam_size=5, word_timestamps=True)
    return [dict(w=w.word.strip(), s=w.start, e=w.end) for s in segs for w in s.words]


def errors(ref, hyp):
    a, b = norm(ref), norm(hyp); sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal') / max(1, len(a))


def rms_db(y, hop=240):
    n = len(y) // hop; e = np.sqrt((y[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12); return 20 * np.log10(e)


def trim(y):
    """Silence retiré au début et à la fin (seuil relatif au maximum), petites marges et fondus."""
    db = rms_db(y, 120); on = np.where(db > db.max() - 42)[0]
    if not len(on): return y
    a = max(0, on[0] * 120 - int(0.03 * SR)); b = min(len(y), (on[-1] + 1) * 120 + int(0.07 * SR)); y = y[a:b].copy()
    fi, fo = int(0.004 * SR), int(0.025 * SR); y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    return y


def squeeze(y, target):
    """Raccourcit les pauses internes (> 0,22 s) jusqu'à 0,16 s, la plus longue d'abord, tant que la phrase dépasse target (s)."""
    for _ in range(8):
        if len(y) / SR <= target: break
        db = rms_db(y, 120); sil = db < db.max() - 38; best = None; i = 0
        while i < len(sil):
            if sil[i]:
                j = i
                while j < len(sil) and sil[j]: j += 1
                if i > 0 and j < len(sil) and (j - i) * 120 > 0.22 * SR and (best is None or j - i > best[1] - best[0]): best = (i, j)
                i = j
            else: i += 1
        if best is None: break
        a, b = best[0] * 120, best[1] * 120
        cut = min((b - a) - int(0.16 * SR), int((len(y) / SR - target) * SR) + 1)
        m = (a + b) // 2; x = int(0.01 * SR); l, r = y[:m - cut // 2].copy(), y[m - cut // 2 + cut:]
        f = np.linspace(1, 0, x); l[-x:] = l[-x:] * f + r[:x] * (1 - f); y = np.concatenate([l, r[x:]])
    return y


def rise(y):
    """Montée de la voix (demi-tons) sur la dernière demi-seconde : intonation de question."""
    z = librosa.resample(y, orig_sr=SR, target_sr=16000)[-8000:]
    f0, _, _ = librosa.pyin(z, fmin=60, fmax=400, sr=16000, frame_length=1024, hop_length=160); g = f0[~np.isnan(f0)]
    if len(g) < 8: return 0.0
    n = max(2, len(g) // 4); return float(12 * np.log2(np.median(g[-n:]) / np.median(g[:n])))


# phrases de chaque ligne du script (dans l'ordre)
groups = []; k = 0
for li, line in enumerate(lines):
    g = []; rest = norm(line)
    while k < len(phr) and rest.startswith(norm(phr[k]['text'])):
        rest = rest[len(norm(phr[k]['text'])):]; g.append(k); k += 1
    assert not rest, (li, rest); groups.append(g)
assert k == len(phr)

cands = {i: [] for i in range(len(phr))}
for li, g in enumerate(groups):
    for f in sorted(glob.glob(os.path.join(TAKES, f'l{li + 1:02d}_p*.wav'))):
        y, sr = sf.read(f); assert sr == SR; y = y if y.ndim == 1 else y.mean(1)
        ww = words(y); hyp = ''.join(norm(w['w']) for w in ww)
        # position (en caractères normalisés) de chaque fin de phrase dans la transcription
        ref = ''.join(norm(phr[i]['text']) for i in g); sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
        mp = {}
        for blk in sm.get_matching_blocks():
            for j in range(blk.size): mp[blk.a + j] = blk.b + j
        cum = np.cumsum([0] + [len(norm(w['w'])) for w in ww])
        cuts = [0]; c = 0
        db = rms_db(y)
        for i in g[:-1]:
            c += len(norm(phr[i]['text']))
            hb = next((mp[j] for j in range(c - 1, -1, -1) if j in mp), None)    # dernier caractère de la phrase dans la transcription
            wi = int(np.searchsorted(cum, hb, 'right')) - 1 if hb is not None else None
            if wi is None or wi + 1 >= len(ww): cuts.append(None); continue
            a, b = ww[wi]['e'] - 0.05, ww[wi + 1]['s'] + 0.05                    # entre la fin du dernier mot et le début du suivant
            fa, fb = int(a * SR / 240), max(int(a * SR / 240) + 1, int(b * SR / 240))
            m = fa + int(np.argmin(db[fa:fb])); cuts.append(m * 240)
        cuts.append(len(y))
        if None in cuts: print('découpe impossible', f); continue
        for j, i in enumerate(g):
            seg = trim(y[cuts[j]:cuts[j + 1]])
            cands[i].append(dict(file=os.path.basename(f), y=seg, dur=len(seg) / SR))
        print(os.path.basename(f), 'découpée', [round(cands[i][-1]['dur'], 2) for i in g], flush=True)

# notation de chaque phrase
choice = []
for i, p in enumerate(phr):
    nxt = phr[i + 1]['s'] if i + 1 < len(phr) else 85.4
    avail = nxt - p['s'] - 0.14
    for b in CUTS:                                       # une coupe entre deux plans animés ne doit pas tomber dans la phrase
        if p['s'] < b < nxt: avail = min(avail, b - 0.05 - p['s'])
    best = None
    for c in cands[i]:
        ww = words(c['y']); txt = ' '.join(w['w'] for w in ww)
        c['err'] = errors(p['text'], txt); c['txt'] = txt
        c['rise'] = rise(c['y']) if p['text'].strip().endswith('?') else 0.0
        if c['dur'] > avail:                              # trop longue : on raccourcit d'abord les pauses internes
            c['y'] = squeeze(c['y'], avail); c['dur'] = len(c['y']) / SR
        over = max(0.0, c['dur'] / avail - 1)
        q = c['rise']
        c['cost'] = 4 * c['err'] + 6 * over + (0.25 if over > 0.12 else 0) - (0.04 * min(q, 10) if q > 0 else 0.03 * q)   # question : bonus si la voix monte
        if best is None or c['cost'] < best['cost']: best = c
    print(f"{i:2d} {p['text'][:46]:46s}", ' | '.join(f"{c['file'][-6:-4]} {c['dur']:.2f}s e{c['err']:.2f} r{c['rise']:+.0f} → {c['cost']:.2f}" for c in cands[i]), f"(place {avail:.2f}s)", flush=True)
    choice.append((best, avail))

# pose sur la ligne de temps (48 kHz)
vo = np.zeros(int(DUR * OSR)); out_phr = []; rep = []
levels = [np.sqrt(np.mean(c['y'][np.abs(c['y']) > 0.02] ** 2)) for c, _ in choice]; ref_lvl = float(np.median(levels))
for i, ((c, avail), p) in enumerate(zip(choice, phr)):
    y = c['y'] * (ref_lvl / max(1e-6, levels[i])) ** 0.7                     # niveaux rapprochés d'une phrase à l'autre
    tmp_in = os.path.join(OUT, '_in.wav'); tmp_out = os.path.join(OUT, '_out.wav'); sf.write(tmp_in, y, SR, subtype='FLOAT')
    start = p['s']
    if c['dur'] > avail and i > 0:                        # encore trop longue : elle peut commencer un peu plus tôt, dans le silence qui précède
        early = max(out_phr[-1]['e'] + 0.35, max(b for b in CUTS if b <= p['s']) + 0.1, p['s'] - 0.4)
        shift = max(0.0, min(p['s'] - early, c['dur'] - avail)); start = round(p['s'] - shift, 3); avail += shift
    tempo = 1.0; old_len = p['e'] - p['s']
    if c['dur'] > avail: tempo = min(1.14, c['dur'] / avail)                       # trop longue : un peu plus vite
    elif c['dur'] < 0.88 * old_len: tempo = max(0.93, c['dur'] / (0.95 * old_len))  # nettement plus courte que l'ancienne : un peu plus posée
    af = f'aresample={OSR}' + (f',rubberband=tempo={tempo:.4f}:pitchq=quality:window=standard' if abs(tempo - 1) > 0.004 else '')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp_in, '-af', af, '-ar', str(OSR), '-c:a', 'pcm_f32le', tmp_out], check=True)
    z, _ = sf.read(tmp_out); a = int(round(start * OSR)); n = min(len(z), len(vo) - a); vo[a:a + n] += z[:n]
    out_phr.append(dict(section=p.get('section'), text=p['text'], s=start, e=round(start + len(z) / OSR, 3)))
    rep.append(dict(i=i, debut=start, prise=c['file'], duree=round(len(z) / OSR, 3), place=round(avail, 3), tempo=round(tempo, 3), erreurs=round(c['err'], 3), montee=round(c['rise'], 1), whisper=c['txt']))
for f in ('_in.wav', '_out.wav'): os.remove(os.path.join(OUT, f))
# couleur de voix « studio » : coupe des graves inutiles, présence, compression douce ; niveau de l'ancienne voix (-17,8 LUFS)
sf.write(os.path.join(OUT, '_raw.wav'), vo, OSR, subtype='FLOAT')
chain = 'highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2.0,equalizer=f=9000:t=q:w=1.4:g=1.2,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=1'
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', os.path.join(OUT, '_raw.wav'), '-af', chain + ',loudnorm=I=-17.8:TP=-2:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
ln = (f"loudnorm=I=-17.8:TP=-2:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, '_raw.wav'), '-af', chain + ',' + ln, '-ar', str(OSR), '-c:a', 'pcm_s16le', os.path.join(OUT, 'voix_off.wav')], check=True)
os.remove(os.path.join(OUT, '_raw.wav'))
json.dump(out_phr, open(os.path.join(OUT, 'phrases.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(rep, open(os.path.join(OUT, 'choix.json'), 'w'), ensure_ascii=False, indent=1)
# mots horodatés de la voix montée (pour les sous-titres)
y, _ = librosa.load(os.path.join(OUT, 'voix_off.wav'), sr=16000)
segs, _ = wm.transcribe(y.astype(np.float32), language='fr', beam_size=5, word_timestamps=True)
json.dump([dict(words=[dict(w=w.word, s=round(w.start, 3), e=round(w.end, 3)) for w in s.words]) for s in segs],
          open(os.path.join(OUT, 'mots_whisper.json'), 'w'), ensure_ascii=False, indent=0)
print('voix montée →', os.path.join(OUT, 'voix_off.wav'))
