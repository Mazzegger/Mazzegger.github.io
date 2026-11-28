"""Bande son « La vie secrète d'une réservation » : musique « Games Worldbeat » (Bernardo R., Mixkit) + effets réels Mixkit.
usage: python3 build_audio.py <timeline.json> <dossier des sons Mixkit en WAV 48 kHz> <sortie.wav>
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
TL, SND, OUT = sys.argv[1:4]
tl = json.load(open(TL)); E = tl['ev']; MU = tl['music']; DUR = tl['duration']; SR = 48000; N = int((DUR + 2) * SR)
def load(name):
    y, sr = sf.read(os.path.join(SND, f'{name}.wav'), always_2d=True); assert sr == SR, name
    return y[:, :2] if y.shape[1] >= 2 else np.repeat(y, 2, 1)
def sync_offset(y, mode):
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
# ---------------- musique : montage sur les mesures (fin réelle du morceau raccordée sur la mesure 21)
mus = load(MU['file'][:-4]); music = np.zeros((N, 2)); xf = int(MU['xfade'] * SR)
for k, (v0, s0, v1) in enumerate(MU['parts']):
    a, b = int(v0 * SR), int(v1 * SR); seg = mus[int(s0 * SR):int(s0 * SR) + (b - a) + xf].copy()
    env = np.ones(len(seg))
    if k > 0: env[:xf] = np.linspace(0, 1, xf)
    if k < len(MU['parts']) - 1: env[-xf:] = np.linspace(1, 0, xf)
    put(music, seg * env[:, None], v0, 1.0)
t = np.arange(N) / SR; f0, f1 = MU['fadeOut']; music *= (np.clip((f1 - t) / (f1 - f0), 0, 1) ** 1.5)[:, None]
rep = []
# ---------------- effets
C = []; add = lambda i, tt, mode='start', g=0, **o: C.append((str(i), tt, mode, g, o))
add(2633, 0.15, 'start', -15); add(3060, E['title'][0], 'start', -17)
add(2568, E['tap'], 'hit', -5); add(2364, E['tap'], 'hit', -13)                       # tap sur le bouton
add(2589, E['seed'], 'start', -17, cut=1.9); add(2999, 2.65, 'start', -11); add(870, 3.0, 'start', -15)
add(3192, E['born'], 'hit', -3); add(2894, E['born'] + 0.03, 'hit', -9); add(3062, E['born'], 'start', -15)   # naissance
add(2357, E['eyes'], 'start', -15)
add(2648, E['go1'], 'start', -10); add(1464, 6.85, 'peak', -10); add(2623, 7.4, 'peak', -15)
add(3005, E['arrive1'], 'hit', -12)
add(2354, E['deliver'], 'hit', -6); add(2364, E['deliver'], 'hit', -14)                 # notification au propriétaire
add(1059, E['wait'][0], 'start', -12, cut=3.55)                                         # l'attente
add(2870, E['accept'], 'hit', -6); add(2255, E['accept'] + 0.05, 'start', -11); add(736, 12.75, 'start', -11); add(3192, 13.3, 'hit', -14)
add(1464, E['go2'], 'peak', -9); add(2627, 14.0, 'peak', -13)
add(2357, E['arrive2'], 'start', -12); add(2865, E['confirm'], 'hit', -7)
add(2568, E['pay'], 'hit', -11); add(1993, E['coins'], 'hit', -8); add(1936, E['coins'] + 0.1, 'start', -13)
add(2350, E['shield'], 'start', -8); add(2586, E['shield'] + 0.05, 'start', -15)
add(2925, E['attach'], 'hit', -10)
add(166, E['goQR'], 'peak', -10); add(3005, E['atQR'], 'hit', -12)
add(2529, E['forge'][0], 'start', -11, cut=1.45); add(2352, E['forge'][0], 'start', -15)
for k, tt in enumerate([21.15, 21.5, 21.85, 22.2]): add([2521, 2519, 2521, 2866][k], tt, 'start', -16)
add(2648, E['jump'], 'start', -9)
add(2895, E['stamp'], 'hit', -6); add(2655, E['stamp'], 'hit', -9); add(2520, E['stamp'] + 0.08, 'start', -11)   # tampon
add(1492, 23.8, 'peak', -12); add(2866, E['qrFly'][1], 'hit', -8); add(2356, E['qrFly'][1], 'hit', -12)
J0, J1 = E['journey']
for k in range(1, 9): add([3192, 2925][k % 2], J0 + k * (J1 - J0) / 8, 'hit', -17)        # les bonds du voyageur
add(2847, E['scan'], 'start', -9, cut=0.6)
add(3116, E['scanOK'], 'start', -7); add(2870, E['scanOK'], 'hit', -11); add(3062, E['scanOK'] + 0.05, 'start', -16)
add(2350, E['release'], 'start', -10); add(3192, E['pop'], 'hit', -6); add(2359, E['pop'], 'hit', -13)
add(1992, E['wallet'], 'hit', -6); add(1999, E['wallet'] + 0.05, 'start', -13)
add(2842, E['keys'] - 0.45, 'start', -11, cut=1.4); add(2840, E['keys'], 'start', -8)
add(2838, E['carry'][0], 'start', -10); add(1558, E['keysLand'], 'hit', -8)
add(2256, E['happy'], 'start', -12)
add(3082, E['dissolve'][0] + 0.1, 'hit', -6); add(2633, E['dissolve'][0] + 0.15, 'start', -12); add(658, E['dissolve'][0] + 0.2, 'start', -15)
add(2620, E['pull'][0], 'start', -10); add(2589, E['run'][0], 'start', -13)
for tt in E['words']: add(2357, tt, 'start', -13)
add(2638, E['rebirth'], 'end', -11)
add(3192, E['rebirth'], 'hit', -4); add(2894, E['rebirth'] + 0.03, 'hit', -10); add(2902, E['rebirth'], 'hit', -11); add(3062, E['rebirth'], 'start', -13)
add(2586, E['wordmark'], 'start', -12); add(2356, E['url'], 'hit', -14); add(2357, E['phone'], 'start', -16)
add(2364, E['wink'], 'hit', -15)
sfx = np.zeros((N, 2))
for i, tt, mode, g, o in C:
    y = load(i); off = sync_offset(y, mode)
    if o.get('cut'): n = int(o['cut'] * SR); y = y[:n].copy(); fo = min(int(0.08 * SR), n // 3); y[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    put(sfx, y, tt - off, 10 ** (g / 20)); rep.append(dict(mixkit_id=i, cue=tt, mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))
mix = (music * 10 ** (-7 / 20) + sfx)[:int(DUR * SR)]
x = np.tanh(mix / np.abs(mix).max() * 1.3) / np.tanh(1.3); x *= 10 ** (-3 / 20) / np.abs(x).max()
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents')
