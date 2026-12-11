"""Transcription Whisper de chaque wav d'un dossier, taux d'erreur par rapport au texte attendu, et intonation (F0)."""
import sys, glob, os, json, re, unicodedata, difflib
import numpy as np, librosa
from faster_whisper import WhisperModel

REF = sys.argv[2]


def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if unicodedata.category(c) != 'Mn')
    x = x.replace('resiflex', 'resyflex').replace('30', 'trente').replace('%', ' pour cent')
    return re.sub(r"[^a-z0-9' ]", ' ', x).split()


m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else 'small', device='cpu', compute_type='int8')
res = {}
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.wav'))):
    y, sr = librosa.load(f, sr=16000)
    segs, _ = m.transcribe(y.astype(np.float32), language='fr', beam_size=5)
    txt = ' '.join(s.text for s in segs).strip()
    a, b = norm(REF), norm(txt); sm = difflib.SequenceMatcher(None, a, b)
    err = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal')
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=400, sr=sr, frame_length=1024); f0 = f0[~np.isnan(f0)]
    k = os.path.basename(f)
    res[k] = dict(wer=round(err / len(a), 3), f0=round(float(np.median(f0)), 1), var_st=round(float(np.std(np.log2(f0)) * 12), 2),
                  dur=round(len(y) / sr, 2), txt=txt)
    print(k, res[k], flush=True)
json.dump(res, open(os.path.join(sys.argv[1], 'scores.json'), 'w'), indent=1, ensure_ascii=False)
