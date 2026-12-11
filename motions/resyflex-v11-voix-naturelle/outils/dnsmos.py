"""Qualité perçue (DNSMOS P.835 : SIG = voix, BAK = bruit, OVRL = global, échelle 1–5) de chaque wav d'un dossier."""
import sys, glob, os
import numpy as np, librosa
from speechmos import dnsmos
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.wav'))):
    y, _ = librosa.load(f, sr=16000)
    r = dnsmos.run(np.clip(y, -0.999, 0.999).astype(np.float64), sr=16000)
    print(os.path.basename(f), {k: round(float(v), 2) for k, v in r.items() if k in ('ovrl_mos', 'sig_mos', 'bak_mos', 'p808_mos')})
