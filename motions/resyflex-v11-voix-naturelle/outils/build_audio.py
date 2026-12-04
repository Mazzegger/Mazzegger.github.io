"""Bande son « ResyFlex présenté par votre Responsable Qualité » (v11 : nouvelle voix, effets recalés sur ses mots).

Musique « Games Worldbeat » (Mixkit, 116 BPM) montée sur les mesures : coupe franche de 7 mesures cachée sous le
whoosh de la course vers les propriétaires (45,64 s), si bien que la vraie fin du morceau tombe sur la carte finale
(84,4 s). Musique baissée automatiquement sous la voix (ducking), sound design discret calé sur les animations.

usage : python3 build_audio.py <voix (wav, flac…)> <dossier des sons Mixkit WAV 48 kHz> <sortie.wav> [warp.json]
warp.json : [temps de la nouvelle voix, temps d'origine] par mot ; les repères des effets (écrits sur la voix d'origine) y sont recalés.
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf

VO, SND, OUT = sys.argv[1:4]
WARP = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else []
def to_new(t):
    if not WARP: return t
    wn, wo = [p[0] for p in WARP], [p[1] for p in WARP]
    return float(np.interp(t, wo, wn)) if wo[0] <= t <= wo[-1] else t
SR = 48000; DUR = 88.0; N = int((DUR + 1) * SR)
BAR = 4 * 60 / 116.0; PH = 0.125                       # mesure de 2,069 s, premier temps à 0,125 s
CUT = PH + 22 * BAR; JUMP = 7 * BAR                    # 45,643 s -> 60,126 s dans le morceau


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


# ---------------------------------------------------------------- voix (déjà calée : début du film = début du fichier)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.zeros((N, 2)); put(vo, np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64), 0.0, 1.0)

# ---------------------------------------------------------------- musique montée sur les mesures
mus = load('music_466_games_worldbeat'); music = np.zeros((N, 2)); xf = int(0.03 * SR)
parts = [(0.0, 0.0, CUT), (CUT, CUT + JUMP, DUR + 1)]
for k, (v0, s0, v1) in enumerate(parts):
    seg = mus[int(s0 * SR):int(s0 * SR) + int((v1 - v0) * SR) + xf].copy(); env = np.ones(len(seg))
    if k > 0: env[:xf] = np.linspace(0, 1, xf)
    if k < len(parts) - 1: env[-xf:] = np.linspace(1, 0, xf)
    put(music, seg * env[:, None], v0, 1.0)
t = np.arange(N) / SR
music *= (np.clip((DUR - 0.1 - t) / 1.6, 0, 1) ** 1.5)[:, None]          # extinction avec le fondu au noir

# ducking : la musique descend de 11 dB dès que la voix parle (attaque 60 ms, relâche 450 ms)
h = 480; n = N // h; e = np.sqrt((vo[:n * h].mean(1).reshape(n, h) ** 2).mean(1)); act = (20 * np.log10(e + 1e-9) > -40).astype(float)
sm = np.zeros(n); aa, ar = 1 - np.exp(-1 / (0.06 * SR / h)), 1 - np.exp(-1 / (0.45 * SR / h))
for i in range(n): sm[i] = sm[i - 1] + ((aa if act[i] > sm[i - 1] else ar) * (act[i] - sm[i - 1])) if i else act[0]
duck = np.repeat(10 ** (-11.0 * sm / 20), h); duck = np.concatenate([duck, np.full(N - len(duck), duck[-1])]); music *= duck[:, None]

# ---------------------------------------------------------------- sound design (repères = temps des animations de Film.tsx)
C = []
def add(i, tt, mode='start', g=0, dur=None, real=False): C.append((str(i), tt if real else to_new(tt), mode, g, dur))
WH = [1464, 166, 3115]                                  # trois whooshes courts en alternance pour les entrées de panneaux
def whoosh(tt, k, g=-19): add(WH[k % 3], tt, 'peak', g)
def pop(tt, g=-21): add(3005, tt, 'hit', g)

# intro : logo, ouverture circulaire, « Bonjour ! »
add(2633, 0.05, 'start', -15); add(2627, 1.0, 'peak', -17); add(2357, 1.12, 'hit', -18); pop(1.55)
# présentation (badge suspendu), marque, application, Côte d'Ivoire
add(2380, 2.35, 'start', -15); whoosh(2.35, 0, -21)
for tt in (3.0, 3.6, 4.3): add(2364, tt, 'hit', -24)
add(2350, 5.5, 'start', -17); add(2655, 5.65, 'hit', -20); add(3062, 5.75, 'start', -22)
whoosh(7.75, 1); add(1393, 8.45, 'start', -21, 0.85)
for tt in (8.0, 9.0, 9.95): pop(tt)
whoosh(10.55, 2); add(2357, 10.6, 'hit', -19)
for i in range(6): add(2364, 11.0 + i * 0.12, 'hit', -26)
# chapitre voyageurs : volet orange plein écran
add(1492, 11.98, 'peak', -15)
add(1481, 12.45, 'peak', -17); add(2356, 12.5, 'hit', -18); add(2364, 12.85, 'hit', -22)
whoosh(14.4, 0); add(2586, 15.4, 'start', -21); add(2867, 15.6, 'hit', -16); add(3082, 15.8, 'hit', -20)
for tt in (16.4, 16.9): pop(tt)
whoosh(17.75, 1)
for i in range(4): add(1133, 17.85 + i * 0.12, 'hit', -21)
pop(18.75, -19)
whoosh(19.4, 2)
for tt in (19.6, 19.85, 20.1, 20.35): add(2364, tt, 'hit', -24)
whoosh(21.1, 0); add(2568, 21.55, 'hit', -18); pop(22.2); add(2568, 23.75, 'hit', -14); add(2520, 23.85, 'hit', -18)
whoosh(24.65, 1); add(2354, 24.95, 'hit', -17); add(2354, 26.4, 'hit', -17); add(2586, 26.6, 'start', -22); pop(27.2)
whoosh(28.45, 2); add(2626, 28.75, 'start', -22); add(2582, 30.95, 'hit', -17); add(2582, 32.45, 'hit', -17)
add(1481, 34.2, 'peak', -18); add(2655, 34.35, 'hit', -18); add(2858, 35.3, 'hit', -20); add(2867, 37.0, 'hit', -17); pop(36.3)
whoosh(37.6, 0); add(2380, 39.2, 'start', -18); add(2529, 39.6, 'start', -23); pop(40.2); add(2865, 40.9, 'hit', -15)
whoosh(41.8, 1); pop(42.9); add(2867, 43.2, 'hit', -16); add(658, 43.75, 'start', -18); add(3060, 43.8, 'hit', -17)
# course vers les propriétaires : masque la coupe musicale
add(1492, 45.5, 'peak', -13); add(2627, 46.42, 'peak', -16)
# chapitre propriétaires
add(2356, 46.4, 'hit', -18); add(2364, 46.75, 'hit', -22)
whoosh(48.3, 2); add(2380, 48.7, 'start', -21); add(2380, 49.0, 'start', -21); add(1992, 51.85, 'hit', -18)
whoosh(52.5, 0); add(2354, 53.15, 'hit', -15); add(2357, 54.85, 'hit', -16); add(2568, 57.35, 'hit', -14); add(2865, 57.5, 'hit', -17)
whoosh(58.75, 1); add(2529, 59.0, 'start', -21); add(2520, 60.9, 'hit', -15); add(1936, 62.3, 'hit', -18)
whoosh(65.8, 2); add(2568, 66.9, 'hit', -14); add(2608, 66.95, 'start', -20); add(1993, 67.35, 'hit', -17); pop(67.4)
# visite de la résidence : liste cochée
add(1474, 68.85, 'start', -18)
for i in range(6): add(2866 if i % 2 == 0 else 2519, 68.85 + 0.6 + i * 0.38, 'hit', -19)
# badge Vérifiée, logo, valeurs, adresse, carte finale
add(2638, 72.2, 'start', -18); add(3082, 72.55, 'hit', -16); pop(75.6)
for i in range(5): add(2364, 76.0 + i * 0.08, 'hit', -24)
add(2635, 77.5, 'peak', -18); add(2655, 77.7, 'hit', -17); add(3062, 77.8, 'start', -18)
for tt in (79.15, 80.2, 80.95): add(2356, tt, 'hit', -16)
whoosh(82.05, 0); add(2357, 82.45, 'hit', -17)
URL = 83.578                                         # mot « resy-flex » dans la voix d'origine (le film tape l'adresse à cet instant)
for i in range(6): add(2364, URL - 0.03 + i * 0.1, 'hit', -22)                       # frappe de l'adresse
add(2568, URL + 0.8, 'hit', -15)                                                     # validation
add(790, 84.45, 'end', -20); add(563, 84.5, 'hit', -15); add(3062, 84.6, 'start', -19)

sfx = np.zeros((N, 2)); rep = []
for i, tt, mode, g, dur in C:
    y = load(i)
    if dur:                                              # son tronqué avec un court fondu
        y = y[:int(dur * SR)].copy(); f = int(0.08 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
    off = sync_offset(y, mode)
    put(sfx, y, tt - off, 10 ** (g / 20))
    rep.append(dict(mixkit_id=i, cue=round(tt, 3), mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))

mix = (vo + music * 10 ** (-9 / 20) + sfx)[:int(DUR * SR)]
if os.environ.get('STEMS'):                              # contrôle : pistes séparées avant normalisation
    for nm, y in (('vo', vo), ('music', music * 10 ** (-9 / 20)), ('sfx', sfx)): sf.write(os.path.join(os.environ['STEMS'], nm + '.wav'), y[:int(DUR * SR)], SR, subtype='FLOAT')
x = np.tanh(mix / np.abs(mix).max() * 1.2) / np.tanh(1.2); x *= 10 ** (-3 / 20) / np.abs(x).max()
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents ; ids :', ' '.join(sorted({r['mixkit_id'] for r in rep}, key=int)))
