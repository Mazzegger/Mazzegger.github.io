"""Bande son de la présentation du Responsable Qualité : « House Fest » (Alejandro Magaña, Mixkit, 124 BPM) + effets Mixkit calés sur les temps.
usage: python3 audio_build.py <dossier des sons Mixkit WAV 48 kHz> <sortie.wav>"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
SND, OUT = sys.argv[1:3]
SR = 48000; DUR = 36.6; N = int((DUR + 1) * SR)
BEAT = 60 / 124; BAR = 4 * BEAT; B0 = 0.163
B = lambda k: B0 + BAR * k; bt = lambda k: B0 + BEAT * k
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
mus = load('music_113_house_fest'); music = np.zeros((N, 2)); put(music, mus[:N], 0.0, 1.0)
t = np.arange(N) / SR; music *= (np.clip((DUR - t) / 1.4, 0, 1) ** 1.6)[:, None]
C = []; add = lambda i, tt, mode='start', g=0, **o: C.append((str(i), tt, mode, g, o))
for k in range(7): add([2950, 2364][k % 2], bt(k), 'hit' if k % 2 else 'start', -13 if k % 2 else -15)
add(1492, B(2), 'peak', -10); add(2655, B(2) + 0.12, 'hit', -7); add(2901, B(2) + 0.12, 'hit', -10); add(3062, B(2) + 0.2, 'start', -15)
for tt in (B(2) + 0.35, B(2) + 0.55, B(2) + 0.85): add(166, tt, 'peak', -17)
add(2356, B(3), 'hit', -13)
for k in range(4, 8):
    add(2627, B(k), 'peak', -13); add(3005, B(k), 'hit', -14); add(2357, B(k) + 0.25, 'start', -16)
add(790, B(8), 'end', -11); add(1144, B(8) - 1.4, 'start', -18, cut=1.3)
add(2902, B(8), 'hit', -6); add(2599, B(8), 'hit', -14)
for k in range(13): add([2866, 2519][k % 2], bt(32 + k), 'hit', -14)
add(2865, bt(44) + 0.5, 'hit', -9); add(2150, bt(44) + 0.5, 'hit', -12)
add(1492, B(12) - 0.1, 'peak', -12); add(2901, B(12) + 0.08, 'hit', -9); add(658, B(12) + 0.05, 'start', -12); add(3062, B(12) + 0.1, 'start', -13)
add(166, B(12) + 0.7, 'peak', -17); add(2356, B(13) + 0.2, 'hit', -15)
add(2627, B(14), 'peak', -13)
for j in range(3): add(772, B(14) + j * BEAT * 3, 'hit', -11)
add(1492, B(16) - 0.1, 'peak', -12)
for j in range(3): add(3005, B(16) + j * BEAT, 'hit', -14)
add(2633, B(17) - 0.2, 'start', -14); add(2901, B(17) + 0.2, 'hit', -10); add(3062, B(17) + 0.25, 'start', -14); add(2356, B(17) + 1.0, 'hit', -15)
sfx = np.zeros((N, 2)); rep = []
for i, tt, mode, g, o in C:
    y = load(i); off = sync_offset(y, mode)
    if o.get('cut'): nn = int(o['cut'] * SR); y = y[:nn].copy(); fo = min(int(0.1 * SR), nn // 3); y[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    put(sfx, y, tt - off, 10 ** (g / 20)); rep.append(dict(mixkit_id=i, cue=round(tt, 3), mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))
mix = (music * 10 ** (-5 / 20) + sfx)[:int(DUR * SR)]
x = np.tanh(mix / np.abs(mix).max() * 1.3) / np.tanh(1.3); x *= 10 ** (-3 / 20) / np.abs(x).max()
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents')
