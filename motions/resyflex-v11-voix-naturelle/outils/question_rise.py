"""Intonation de la question « Vous êtes voyageur ? » : écart de F0 (demi-tons) entre la fin et le début du mot « voyageur »."""
import sys, glob, os
import numpy as np, librosa
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for f in sys.argv[1:]:
    y, sr = librosa.load(f, sr=16000)
    segs, _ = m.transcribe(y.astype(np.float32), language='fr', beam_size=5, word_timestamps=True)
    ws = [w for s in segs for w in s.words]
    v = [w for w in ws if 'voyageur' in w.word.lower()]
    if not v: print(os.path.basename(os.path.dirname(f)) or f, 'mot introuvable'); continue
    w = v[0]; a, b = int(w.start * sr), int(w.end * sr)
    f0, _, _ = librosa.pyin(y[a:b], fmin=60, fmax=400, sr=sr, frame_length=1024, hop_length=160)
    g = f0[~np.isnan(f0)]
    if len(g) < 6: print(f, 'pas de F0'); continue
    n = max(2, len(g) // 4)
    rise = 12 * np.log2(np.median(g[-n:]) / np.median(g[:n]))
    print(f'{os.path.basename(f):40s} montée {rise:+.1f} st  ({np.median(g[:n]):.0f} → {np.median(g[-n:]):.0f} Hz)')
