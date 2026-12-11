"""Bande son du film « Sans ResyFlex / Avec ResyFlex » : voix off (ElevenLabs, fournie), musique « Talent in the Air »
(Diego Nava, Mixkit) montée sur les mesures et baissée sous la voix, effets réels Mixkit.
usage: python3 build_audio.py <voix.mp3> <dossier des sons Mixkit WAV 48 kHz> <sortie.wav>
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
VO, SND, OUT = sys.argv[1:4]
SR = 48000; DUR = 104.5; N = int((DUR + 1) * SR)
def load(name):
    y, sr = sf.read(os.path.join(SND, f'{name}.wav'), always_2d=True); assert sr == SR, name
    return y[:, :2] if y.shape[1] >= 2 else np.repeat(y, 2, 1)
def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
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
# ---------------- voix off
vo = np.zeros((N, 2)); v = decode(VO); put(vo, v, 0.0, 1.0)
# ---------------- musique : « Talent in the Air » (122 BPM, mesure 1,967 s), 3 mesures retirées dans la coupure
mus = load('music_473_talent_in_the_air'); music = np.zeros((N, 2)); xf = int(0.05 * SR)
parts = [(0.0, 2.055, 49.10), (49.10, 57.06, DUR + 1)]      # (début vidéo, début morceau, fin vidéo)
for k, (v0, s0, v1) in enumerate(parts):
    seg = mus[int(s0 * SR):int(s0 * SR) + int((v1 - v0) * SR) + xf].copy(); env = np.ones(len(seg))
    if k > 0: env[:xf] = np.linspace(0, 1, xf)
    if k < len(parts) - 1: env[-xf:] = np.linspace(1, 0, xf)
    put(music, seg * env[:, None], v0, 1.0)
t = np.arange(N) / SR
music *= np.clip(t / 1.2, 0, 1)[:, None] * (np.clip((DUR - t) / 1.4, 0, 1) ** 1.5)[:, None]
# baisse sous la voix (enveloppe lissée de la voix)
h = 480; n = N // h; e = np.sqrt((vo[:n * h].mean(1).reshape(n, h) ** 2).mean(1)); act = (20 * np.log10(e + 1e-9) > -42).astype(float)
sm = np.zeros(n); a_att, a_rel = 1 - np.exp(-1 / (0.06 * SR / h)), 1 - np.exp(-1 / (0.5 * SR / h))
for i in range(n): sm[i] = sm[i - 1] + ((a_att if act[i] > sm[i - 1] else a_rel) * (act[i] - sm[i - 1])) if i else act[0]
duck_db = -9.0 * sm; duck = np.repeat(10 ** (duck_db / 20), h); duck = np.concatenate([duck, np.full(N - len(duck), duck[-1])])
music *= duck[:, None]
# ---------------- effets
C = []; add = lambda i, tt, mode='start', g=0, **o: C.append((str(i), tt, mode, g, o))
add(2623, 0.05, 'start', -20); add(2356, 0.6, 'hit', -16)
add(2655, 4.76, 'hit', -11); add(1464, 4.6, 'peak', -15)
add(2150, 7.52, 'hit', -11)
add(2568, 8.95, 'hit', -14); add(166, 9.3, 'peak', -17)
add(2862, 12.3, 'start', -14, cut=1.35); add(2364, 13.6, 'hit', -14)
add(1464, 14.95, 'peak', -15); add(2357, 15.0, 'start', -17); add(2568, 15.7, 'hit', -19)
add(1063, 16.3, 'start', -15); add(498, 17.4, 'hit', -12)
add(2870, 19.16, 'hit', -10); add(2586, 19.2, 'start', -17)
add(2568, 21.25, 'hit', -12); add(2627, 21.6, 'peak', -15)
add(1393, 23.66, 'start', -13, cut=0.95)
add(166, 25.1, 'peak', -15)
for i in range(5): add(2357, 25.3 + i * 0.32, 'start', -17)
add(175, 27.08, 'start', -17); add(2568, 27.6, 'hit', -19); add(2568, 28.2, 'hit', -19)
add(2568, 29.64, 'hit', -10); add(1464, 29.9, 'peak', -14)
add(166, 30.95, 'peak', -17)
add(2354, 33.0, 'hit', -8); add(2356, 35.86, 'hit', -9)
add(2364, 37.0, 'hit', -18)
add(2865, 38.24, 'hit', -8)
add(2870, 40.5, 'hit', -8); add(3062, 40.5, 'start', -17); add(3005, 42.64, 'hit', -16)
add(2297, 45.0, 'start', -15, cut=4.5)
add(2568, 47.5, 'hit', -12); add(1464, 47.8, 'peak', -15)
for tt in (48.8, 49.2, 49.6): add(2582, tt, 'hit', -19)
add(2364, 49.62, 'hit', -14); add(2364, 51.4, 'hit', -14); add(2150, 53.72, 'hit', -10); add(498, 53.8, 'hit', -11)
add(2586, 55.45, 'start', -11); add(2350, 56.2, 'start', -11); add(2865, 58.45, 'hit', -11)
for tt in (61.12, 62.86, 63.8): add(1530, tt, 'peak', -11); add(2357, tt + 0.05, 'start', -17)
add(2627, 65.2, 'peak', -11); add(2655, 65.2, 'hit', -15)
add(110, 66.6, 'start', -13); add(2356, 68.66, 'hit', -14); add(1464, 70.64, 'peak', -16)
add(678, 68.0, 'start', -21, cut=12.0)
add(2847, 72.78, 'start', -11, cut=1.6); add(3116, 74.6, 'start', -8)
add(1992, 76.96, 'hit', -8); add(1993, 77.05, 'hit', -15)
add(2865, 81.24, 'hit', -12); add(498, 81.0, 'hit', -15)
add(2838, 83.5, 'start', -8); add(1558, 84.3, 'hit', -12)
add(3062, 84.44, 'start', -14); add(2256, 84.6, 'start', -17)
add(2620, 87.85, 'start', -14); add(2150, 88.4, 'hit', -16); add(2150, 89.3, 'hit', -16); add(2297, 89.0, 'start', -17, cut=6)
add(2589, 92.4, 'start', -12); add(2586, 92.6, 'start', -15)
add(1492, 97.2, 'peak', -10)
for i in range(4): add(3005, 97.45 + i * 0.12 + 0.35, 'hit', -16)
add(2901, 98.1, 'hit', -8); add(3062, 98.1, 'start', -12); add(2356, 101.2, 'hit', -16)
sfx = np.zeros((N, 2)); rep = []
for i, tt, mode, g, o in C:
    y = load(i); off = sync_offset(y, mode)
    if o.get('cut'): nn = int(o['cut'] * SR); y = y[:nn].copy(); fo = min(int(0.12 * SR), nn // 3); y[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    put(sfx, y, tt - off, 10 ** (g / 20)); rep.append(dict(mixkit_id=i, cue=tt, mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))
mix = (vo * 10 ** (0 / 20) + music * 10 ** (-9 / 20) + sfx * 10 ** (-2 / 20))[:int(DUR * SR)]
x = np.tanh(mix / np.abs(mix).max() * 1.2) / np.tanh(1.2); x *= 10 ** (-3 / 20) / np.abs(x).max()
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents')
