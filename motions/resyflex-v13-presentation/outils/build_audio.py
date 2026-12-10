"""Bande son de la motion de présentation ResyFlex (v13), sans voix.

Musique : « Africa » d'Arulo (Mixkit, 82,65 BPM). Le film commence à 23,44 s du morceau (un temps fort) ;
à 29,04 s du film (temps 40) on enchaîne, sur un début de phrase, avec la fin du morceau (75,71 s), pour que la carte
finale tombe sur la conclusion. Fondu de fin à partir de 35,2 s.
Sound design : sons réels Mixkit, chacun calé sur une animation de Film.tsx (repères en temps de la musique).

usage : python3 build_audio.py <m218.mp3> <dossier des sons Mixkit WAV 48 kHz> <sortie.wav>
"""
import sys, os, subprocess
import numpy as np, soundfile as sf

MUS, SND, OUT = sys.argv[1:4]
SR = 48000; DUR = 36.5; N = int((DUR + 0.5) * SR)
BEAT = 0.72599
B = lambda n: n * BEAT
A0, SPLICE, B0 = 23.44, B(40), 75.71          # morceau 23,44 s → film 0 ; film 29,04 s → morceau 75,71 s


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

# ---------------------------------------------------------------- musique (deux morceaux du même titre, raccord sur un début de phrase)
mus = decode(MUS); music = np.zeros((N, 2))
xf = int(0.03 * SR)
a = mus[int(A0 * SR): int((A0 + SPLICE) * SR) + xf].copy()
b = mus[int((B0 - 0.03) * SR):].copy()
ra = np.ones(len(a)); ra[-xf:] = np.cos(np.linspace(0, np.pi / 2, xf)); a *= ra[:, None]
rb = np.ones(len(b)); rb[:xf] = np.sin(np.linspace(0, np.pi / 2, xf)); b *= rb[:, None]
put(music, a, 0.0, 1.0); put(music, b, SPLICE - 0.03, 1.0)
music *= np.clip(t / 0.03, 0, 1)[:, None]
music *= (0.5 + 0.5 * np.cos(np.pi * np.clip((t - 35.2) / 1.25, 0, 1)))[:, None]   # fondu de fin

# ---------------------------------------------------------------- sound design (repères = T dans Film.tsx)
T = dict(brk=B(4), logo=B(5), find=B(8), focus=B(8) + 0.42, type0=B(9) + 0.04, sugg=B(10), tap=B(10) + 0.56, scroll0=B(11), pop=B(13),
         book=B(16), ring0=B(16) + 0.25, ring1=B(18), dep=B(20), depFill=B(20) + 0.3, stay=B(24), scan=B(26), ok=B(27),
         lib=B(28), conf=B(30), ser=B(32), pre=B(33), ver=B(34), own=B(36), ownTap=B(38), end=B(40), url=B(42))
C = []
def add(i, tt, mode='start', g=0, dur=None, src=0.0): C.append((str(i), tt, mode, g, dur, src))

add(1492, 0.12, 'peak', -21)                                    # ouverture : première photo, « Un séjour en »
for n in range(4): add(1133, B(n) - 0.065, 'start', -18, src=0.125)   # chaque photo coupée sur le temps : le déclic principal tombe sur la coupe
for i in range(4): add(166, T['brk'] + 0.02 + i * 0.075, 'start', -25)   # les 4 pièces du symbole arrivent
add(563, T['logo'], 'hit', -13)                                 # temps fort : le logo se révèle
add(3060, T['logo'] + 0.08, 'start', -24)                       # le nom glisse
add(3115, T['find'], 'peak', -19)                               # poussée verticale vers « Trouvez »
add(3005, T['focus'] - 0.06, 'hit', -21)                        # la barre de recherche sort de l'écran
add(1376, T['type0'] - 0.02, 'start', -18, dur=0.66, src=1.45)  # « Abidjan » tapé
add(166, T['sugg'] - 0.05, 'start', -28)                        # la barre reprend sa place
add(2568, T['tap'], 'hit', -15)                                 # appui sur la suggestion
add(166, T['scroll0'], 'start', -25)                            # défilement
add(3005, T['pop'] + 0.04, 'hit', -17)                          # l'annonce sort de l'écran
add(1474, T['book'], 'peak', -20, dur=1.8)                      # balayage vers « Réservez »
add(2519, T['ring0'], 'start', -27)                             # l'anneau démarre
add(2865, T['ring1'], 'hit', -18)                               # 10 min : verrouillé
add(166, T['dep'], 'peak', -23)                                 # étape 2
add(1992, T['depFill'], 'start', -21)                           # 30 % : pièces
add(3005, T['stay'] + 0.04, 'hit', -19)                         # le QR code arrive
add(2520, T['stay'] + 0.14, 'start', -26)                       # les modules se posent
add(2626, T['scan'] + 0.3, 'peak', -25)                         # le scan descend
add(2867, T['ok'], 'hit', -16)                                  # arrivée validée
add(2608, T['lib'] + 0.3, 'peak', -16)                          # le symbole s'ouvre sur la photo
add(1486, T['conf'], 'peak', -22, dur=1.6)                      # filé vers « Confort »
add(3082, T['ser'], 'hit', -21)                                 # raccord « Sérénité »
add(2356, T['pre'], 'hit', -16)                                 # badge Pré-vérifiée
add(2865, T['ver'], 'hit', -18)                                 # badge Vérifiée
add(3062, T['ver'] + 0.05, 'start', -26)
add(1474, T['own'], 'peak', -20, dur=1.8)                       # balayage vers « Propriétaire ? »
add(2568, T['ownTap'], 'hit', -15)                              # appui « Devenir partenaire »
add(2900, T['end'], 'peak', -22, dur=5.9)                       # montée vers la carte finale
add(563, T['end'], 'hit', -12)                                  # carte finale
add(3060, T['end'] + 0.12, 'start', -24)
add(3005, T['url'] - 0.3, 'hit', -22)                           # la barre d'adresse apparaît
add(1393, T['url'] - 0.02, 'start', -19, dur=0.78, src=3.2)     # « resy-flex.com » tapé
add(2364, T['url'] + 13 * 0.055 + 0.1, 'hit', -22)              # la flèche

sfx = np.zeros((N, 2)); cache = {}
for name, tt, mode, g, dur, src in C:
    if name not in cache: cache[name] = load(name)
    y = cache[name][int(src * SR):].copy()
    if dur:
        y = y[:int(dur * SR)]; f = min(len(y), int(0.08 * SR)); y[-f:] *= np.linspace(1, 0, f)[:, None]
    off = sync_offset(y, mode)
    put(sfx, y, tt - off, 10 ** (g / 20))

SFX_GAIN = 7.0                                                  # les effets passent au-dessus du lit musical
mix = music * 10 ** (-3 / 20) + sfx * 10 ** (SFX_GAIN / 20)
if os.environ.get('STEMS'):
    sf.write(OUT.replace('.wav', '_music.wav'), (music * 10 ** (-3 / 20)).astype(np.float32), SR); sf.write(OUT.replace('.wav', '_sfx.wav'), (sfx * 10 ** (SFX_GAIN / 20)).astype(np.float32), SR)
sf.write(OUT.replace('.wav', '_pre.wav'), mix.astype(np.float32), SR)
# normalisation réseaux sociaux : -14 LUFS intégrés, crête vraie -1 dBTP (deux passes)
pre = OUT.replace('.wav', '_pre.wav')
st = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = st[st.rfind('{'):st.rfind('}') + 1]
import json; m = json.loads(js)
af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', af, '-ar', str(SR), '-t', str(DUR), OUT], check=True)
os.remove(pre)
print('ok', len(C), 'sons')
