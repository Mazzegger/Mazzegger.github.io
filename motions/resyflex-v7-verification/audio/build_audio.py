"""Bande son « Le parcours de vérification ResyFlex » : musique « Motivating Mornings » (Ahjay Stelino, Mixkit) montée sur
les mesures (l'intro douce s'achève sur le clic « Demander une vérification », la vraie fin du morceau sur le logo), voix off
(fournie) sur le résultat et la conclusion, sound design discret (effets réels Mixkit).
usage: python3 build_audio.py <voix.mp3> <dossier des sons Mixkit WAV 48 kHz> <sortie.wav>
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
VO, SND, OUT = sys.argv[1:4]
SR = 48000; DUR = 77.0; N = int((DUR + 1) * SR); V0 = 56.0
BEAT = 0.49587; B = lambda k: 0.25 + 1.9835 * k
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
vo = np.zeros((N, 2)); put(vo, decode(VO), V0, 1.0)
mus = load('music_33_motivating_mornings'); music = np.zeros((N, 2)); xf = int(0.05 * SR)
parts = [(0.0, 0.0, B(34)), (B(34), B(43), DUR + 1)]
for k, (v0, s0, v1) in enumerate(parts):
    seg = mus[int(s0 * SR):int(s0 * SR) + int((v1 - v0) * SR) + xf].copy(); env = np.ones(len(seg))
    if k > 0: env[:xf] = np.linspace(0, 1, xf)
    if k < len(parts) - 1: env[-xf:] = np.linspace(1, 0, xf)
    put(music, seg * env[:, None], v0, 1.0)
t = np.arange(N) / SR; music *= (np.clip((DUR - t) / 1.2, 0, 1) ** 1.5)[:, None]
h = 480; n = N // h; e = np.sqrt((vo[:n * h].mean(1).reshape(n, h) ** 2).mean(1)); act = (20 * np.log10(e + 1e-9) > -42).astype(float)
sm = np.zeros(n); aa, ar = 1 - np.exp(-1 / (0.06 * SR / h)), 1 - np.exp(-1 / (0.5 * SR / h))
for i in range(n): sm[i] = sm[i - 1] + ((aa if act[i] > sm[i - 1] else ar) * (act[i] - sm[i - 1])) if i else act[0]
duck = np.repeat(10 ** (-8.0 * sm / 20), h); duck = np.concatenate([duck, np.full(N - len(duck), duck[-1])]); music *= duck[:, None]
C = []; add = lambda i, tt, mode='start', g=0, **o: C.append((str(i), tt, mode, g, o))
add(2633, 0.55, 'start', -16); add(3060, 1.4, 'start', -21)
add(166, B(3), 'peak', -18); add(2356, B(3) + 1.2, 'hit', -18)
add(2568, B(6) - 0.2, 'hit', -12); add(2586, B(6), 'start', -10); add(2350, B(6) + 0.05, 'start', -15); add(2865, B(6) + 0.35, 'hit', -12); add(2357, B(6) + 1.25, 'start', -19)
add(1464, B(8), 'peak', -16); add(110, B(8) + 0.4, 'start', -15); add(2356, B(9), 'hit', -18); add(2357, B(9) + 0.7, 'start', -19)
add(2627, B(10), 'peak', -15); add(2866, B(10) + 0.4, 'hit', -17)
item0 = B(12) + 0.5; istep = 3 * BEAT
for i in range(13):
    a = item0 + i * istep; add(1133, a - 0.28, 'hit', -22); add([2866, 2519][i % 2], a, 'hit', -15)
full = item0 + 12 * istep + 0.4; add(2865, full, 'hit', -10)
add(2568, B(23), 'hit', -10); add(2586, B(23) + 0.5, 'start', -10)
add(2901, B(24), 'hit', -12); add(658, B(24), 'start', -12); add(3062, B(24) + 0.05, 'start', -14)
add(2357, B(25) - 0.5, 'start', -17); add(1107, B(25), 'start', -14); add(3005, B(26), 'hit', -18)
add(1492, B(27) + 0.2, 'peak', -16); add(2623, B(27) + 0.3, 'peak', -21)
add(166, B(28), 'peak', -18); add(2357, B(29), 'start', -14); add(3060, B(29), 'start', -20); add(2568, B(29) + 0.9, 'hit', -16)
for tt in (B(29) + 1.45, B(29) + 2.3, B(29) + 3.15): add(166, tt, 'peak', -21)
add(2568, V0 + 4.9, 'hit', -16); add(2380, V0 + 5.05, 'peak', -21)
add(2568, V0 + 8.6, 'hit', -12); add(1464, V0 + 8.85, 'peak', -16)
add(2354, B(33), 'hit', -9); add(3062, B(33) + 0.6, 'start', -18)
for tt in (V0 + 11.70, V0 + 12.96, V0 + 14.38): add(2356, tt, 'hit', -16)
add(1492, V0 + 15.4, 'peak', -14)
for i in range(4): add(3005, V0 + 15.3 + i * 0.1 + 0.35, 'hit', -20)
add(2901, V0 + 15.9, 'hit', -10); add(3062, V0 + 15.9, 'start', -14); add(2568, V0 + 16.4, 'hit', -18); add(2356, V0 + 17.4, 'hit', -18)
sfx = np.zeros((N, 2)); rep = []
for i, tt, mode, g, o in C:
    y = load(i); off = sync_offset(y, mode)
    put(sfx, y, tt - off, 10 ** (g / 20)); rep.append(dict(mixkit_id=i, cue=round(tt, 3), mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))
mix = (vo + music * 10 ** (-8 / 20) + sfx * 10 ** (-2 / 20))[:int(DUR * SR)]
x = np.tanh(mix / np.abs(mix).max() * 1.2) / np.tanh(1.2); x *= 10 ** (-3 / 20) / np.abs(x).max()
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents')
