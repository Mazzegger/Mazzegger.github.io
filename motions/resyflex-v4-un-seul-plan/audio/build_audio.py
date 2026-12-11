"""Bande son « Un seul plan » : musique « A New Life » (Eugenio Mininni, Mixkit) + ambiances et effets réels Mixkit.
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
# ---------------- musique
mus = load(MU['file'][:-4]); music = np.zeros((N, 2)); d0 = int(MU['delay'] * SR); seg = mus[:N - d0]; music[d0:d0 + len(seg)] = seg
t = np.arange(N) / SR; f0, f1 = MU['fadeOut']; music *= (np.clip((f1 - t) / (f1 - f0), 0, 1) ** 1.5)[:, None]
# ---------------- ambiances (nappes avec fondus)
beds = np.zeros((N, 2)); rep = []
def bed(i, t0, t1, g, fi=1.0, fo=1.0, start=0.0):
    y = load(str(i)); a = int(start * SR); n = int((t1 - t0) * SR); y = np.resize(y[a:], (n, 2)).copy()
    env = np.ones(n); k1, k2 = int(fi * SR), int(fo * SR); env[:k1] = np.linspace(0, 1, k1); env[n - k2:] = np.minimum(env[n - k2:], np.linspace(1, 0, k2))
    put(beds, y * env[:, None], t0, 10 ** (g / 20)); rep.append(dict(mixkit_id=str(i), bed=[t0, t1], gain_db=g))
bed(653, 0.0, 9.9, -10, 1.5, 1.0)                    # espace
bed(1177, 7.0, 22.5, -14, 2.0, 1.5)                  # souffle de la plongée et de la carte
bed(2930, 24.6, 33.6, -16, 1.2, 0.4, start=5)        # ville au crépuscule
bed(2678, 40.3, 51.0, -17, 1.0, 1.6, start=10)       # ville la nuit
# ---------------- effets ponctuels
C = []; add = lambda i, tt, mode='start', g=0, **o: C.append((str(i), tt, mode, g, o))
add(2523, 0.3, 'start', -10)
add(870, E['ciGlow'], 'start', -9)
add(1486, E['globeFlash'] - 0.05, 'peak', -7); add(2608, E['globeFlash'] + 0.05, 'peak', -10)
add(2352, E['form'][0], 'start', -9); add(2902, E['solid'], 'hit', -10)
for k, tt in enumerate(E['beams']): add(2626, tt, 'start', -14); add([2521, 2866, 2519][k % 3], tt, 'start', -15)
add(2623, E['glowFill'][1] - 0.2, 'peak', -8); add(1170, E['toAbidjan'] + 0.5, 'start', -12)
add(790, E['drop'], 'end', -8)
add(2900, E['drop'], 'hit', -3); add(2297, E['drop'], 'hit', -7); add(2599, E['drop'] + 0.05, 'hit', -12)
add(1538, 27.3, 'peak', -11); add(1538, 29.1, 'peak', -13)
add(2585, E['heroLight'], 'start', -6); add(2867, E['heroLight'] + 0.12, 'start', -10); add(2870, E['badge'] + 0.05, 'start', -12)
add(1492, E['push'][1] - 0.1, 'peak', -7)
add(3116, E['holo'][0], 'start', -8); add(2520, E['holo'][0] + 0.25, 'start', -14)
add(1936, E['holo'][1], 'start', -9); add(2520, E['holo'][1] + 0.25, 'start', -14)
add(2529, E['holo'][2] - 0.1, 'start', -12, cut=0.8); add(2867, E['holo'][2] + 0.6, 'start', -10)
add(2842, E['welcome'] - 0.45, 'start', -10); add(2350, E['welcome'], 'start', -10)
add(2627, E['pull'][0] + 0.15, 'peak', -8); add(1486, E['pull'][0] + 1.4, 'peak', -10)
add(784, E['reveal'], 'end', -14)
add(2901, E['reveal'], 'hit', -3); add(2586, E['reveal'] + 0.05, 'start', -8); add(658, E['reveal'] + 0.1, 'start', -9)
add(3062, E['wordmark'], 'start', -10); add(2357, E['url'], 'start', -10); add(2356, E['phone'], 'start', -12)
sfx = np.zeros((N, 2))
for i, tt, mode, g, o in C:
    y = load(i); off = sync_offset(y, mode)
    if o.get('cut'): n = int(o['cut'] * SR); y = y[:n].copy(); fo = min(int(0.05 * SR), n // 3); y[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    put(sfx, y, tt - off, 10 ** (g / 20)); rep.append(dict(mixkit_id=i, cue=tt, mode=mode, sync=round(off, 3), placed=round(tt - off, 3), gain_db=g))
mix = (music * 10 ** (-6 / 20) + beds + sfx)[:int(DUR * SR)]
x = np.tanh(mix / np.abs(mix).max() * 1.3) / np.tanh(1.3); x *= 10 ** (-3 / 20) / np.abs(x).max()
tmp = OUT.replace('.wav', '_pre.wav'); sf.write(tmp, x, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1:LRA=14:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1:LRA=14:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True); os.remove(tmp)
json.dump(rep, open(OUT.replace('.wav', '_cues.json'), 'w'), indent=1)
print(len(C), 'effets +', 4, 'ambiances ;', len({r['mixkit_id'] for r in rep}), 'sons Mixkit différents')
