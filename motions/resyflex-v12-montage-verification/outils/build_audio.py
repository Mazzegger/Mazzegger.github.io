"""Bande son du montage « Comment ResyFlex vérifie ses annonces » (v12).

Voix : la prise d'origine, isolée de la musique CapCut (Demucs), nettoyée (voice_proc.wav).
Musique : « Close Up » (Mixkit, 103 BPM), démarrée de façon que sa vraie fin tombe juste avant l'impact du logo.
Elle descend automatiquement sous la voix (ducking) et remonte pour la carte finale.
Sound design discret, calé sur les animations de Film.tsx (repères en secondes du film).

usage : python3 build_audio.py <voice_proc.wav> <musique.mp3> <dossier des sons Mixkit WAV 48 kHz> <sortie.wav>
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf

VO, MUS, SND, OUT = sys.argv[1:5]
SR = 48000; DUR = 40.0; N = int((DUR + 1) * SR)
MUS_OFF = 55.11          # seconde du morceau jouée au début du film : la fin du morceau (91,47 s) tombe à 36,36 s
MUS_END = 91.47 - MUS_OFF


def decode(path, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR), '-ac', str(ch), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, ch).astype(np.float64)


def load(name):
    y, sr = sf.read(os.path.join(SND, f'{name}.wav'), always_2d=True); assert sr == SR, name
    return y[:, :2] if y.shape[1] >= 2 else np.repeat(y, 2, 1)


def sync_offset(y, mode):
    """Instant du son à caler sur le repère : début, attaque principale (hit), maximum (peak) ou fin."""
    if mode == 'start': return 0.0
    if mode == 'end': return len(y) / SR
    m = np.abs(y).max(1); h = 96; n = len(m) // h
    db = 20 * np.log10(np.sqrt((m[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    if mode == 'peak': k = np.convolve(10 ** (db / 20), np.ones(9) / 9, 'same'); return int(np.argmax(k)) * h / SR
    pad = np.concatenate([np.full(30, -120.0), db]); best, bi = -1, 0
    for i in range(n - 15):
        nx = db[i:i + 15].mean(); pv = pad[i:i + 30].max()
        if nx > db.max() - 8 and nx - pv > best: best, bi = nx - pv, i
    return bi * h / SR


def put(dst, y, t, g):
    i = int(round(t * SR))
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), len(dst) - i)
    if n > 0: dst[i:i + n] += y[:n] * g


t = np.arange(N) / SR

# ---------------------------------------------------------------- voix
vo = np.zeros((N, 2)); put(vo, decode(VO), 0.0, 1.0)

# ---------------------------------------------------------------- musique
mus = decode(MUS); music = np.zeros((N, 2)); put(music, mus[int(MUS_OFF * SR):], 0.0, 1.0)
music *= np.clip(t / 0.35, 0, 1)[:, None] ** 2                                   # entrée rapide (on démarre en plein morceau)
music *= np.clip((DUR - 0.05 - t) / 1.2, 0, 1)[:, None]                          # sécurité en fin de film

# ducking : -12 dB sous la voix (attaque 50 ms, relâche 500 ms) ; la voix s'arrête à 34,96 s, la musique remonte pour la fin
h = 480; n = N // h; e = np.sqrt((vo[:n * h].mean(1).reshape(n, h) ** 2).mean(1)); act = (20 * np.log10(e + 1e-9) > -42).astype(float)
sm = np.zeros(n); aa, ar = 1 - np.exp(-1 / (0.05 * SR / h)), 1 - np.exp(-1 / (0.5 * SR / h))
for i in range(n): sm[i] = sm[i - 1] + ((aa if act[i] > sm[i - 1] else ar) * (act[i] - sm[i - 1])) if i else act[0]
duck = np.repeat(10 ** (-12.0 * sm / 20), h); duck = np.concatenate([duck, np.full(N - len(duck), duck[-1])])
lift = 1 + (10 ** (4 / 20) - 1) * np.clip((t - 34.9) / 0.4, 0, 1)                 # +4 dB sur la carte finale
music *= (duck * lift)[:, None]

# ---------------------------------------------------------------- sound design (repères = animations de Film.tsx)
C = []
def add(i, tt, mode='start', g=0, dur=None): C.append((str(i), tt, mode, g, dur))

add(2608, 0.0, 'start', -19)                                   # ouverture : léger recul de caméra
add(166, 1.60, 'start', -23)                                   # trait sous « conformité »
add(772, 7.08, 'hit', -21)                                     # coup de zoom « vérifications »
add(3005, 8.47, 'hit', -19); add(3005, 8.64, 'hit', -20)       # deux puces : 1 en ligne, 2 physique
add(166, 9.58, 'start', -21)                                   # la puce 2 s'efface
add(1492, 10.633, 'peak', -19)                                 # coupe vers le bureau
add(3115, 15.06, 'peak', -20)                                  # passage à la partie 2
add(1492, 16.333, 'peak', -21)                                 # coupe vers la visite
add(772, 20.84, 'hit', -22)                                    # coup de zoom
for a, b in ((21.30, 21.95), (22.30, 23.55), (23.72, 24.38)):  # liste : apparition, puis coche
    add(3005, a, 'hit', -23); add(2568, b + 0.05, 'hit', -16)
add(166, 25.05, 'start', -21)                                  # la liste sort
add(1474, 25.40, 'peak', -19)                                  # le téléphone monte (fiche « Holdinggroupe résidence 3 »)
add(2356, 27.24, 'hit', -15); add(3062, 27.26, 'start', -22)   # le badge Pré-vérifiée sort de l'écran
add(3115, 30.08, 'peak', -18)                                  # le second téléphone arrive (« RESIDENCE BOURGEOIS »)
add(2356, 31.10, 'hit', -15); add(3062, 31.12, 'start', -22)   # le badge Vérifiée sort de l'écran
add(166, 32.2, 'start', -21)                                   # retour face caméra
add(2655, 34.66, 'hit', -17)                                   # impact sur « trouvez »
add(1486, 35.25, 'peak', -21)                                  # la carte finale monte
add(2900, 36.40, 'peak', -20)                                  # montée qui culmine sur le logo (passe sous la phrase finale)
add(563, 36.40, 'hit', -14)                                    # impact du logo
add(2357, 36.70, 'hit', -19); add(2357, 36.88, 'hit', -20)     # les deux badges
add(2568, 37.20, 'hit', -16)                                   # adresse du site

sfx = np.zeros((N, 2)); rep = []
for i, tt, mode, g, dur in C:
    y = load(i)
    if dur:
        y = y[:int(dur * SR)].copy(); f = int(0.08 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
    off = sync_offset(y, mode)
    put(sfx, y, tt - off, 10 ** (g / 20))
    rep.append(dict(mixkit_id=i, cue=round(tt, 3), mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))

MUS_G = 10 ** (-7 / 20)
mix = (vo + music * MUS_G + sfx)[:int(DUR * SR)]
mix *= np.clip((DUR - t[:len(mix)]) / 0.6, 0, 1)[:, None]                        # fondu des 0,6 dernières secondes
if os.environ.get('STEMS'):
    for nm, y in (('vo', vo), ('music', music * MUS_G), ('sfx', sfx)): sf.write(os.path.join(os.environ['STEMS'], nm + '.wav'), y[:int(DUR * SR)], SR, subtype='FLOAT')
x = mix / np.abs(mix).max() * 10 ** (-3 / 20)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents ; ids :', ' '.join(sorted({r['mixkit_id'] for r in rep}, key=int)))
