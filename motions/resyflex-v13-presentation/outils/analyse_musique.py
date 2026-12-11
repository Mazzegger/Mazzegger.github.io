"""Tempo (autocorrélation du flux spectral) et énergie par seconde d'un morceau.
usage : python3 analyse_musique.py <fichier.mp3> [...]"""
import sys, subprocess, numpy as np
from scipy.signal import stft
for f in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True).stdout
    y = np.frombuffer(raw, np.float32); sr = 22050
    _, _, Z = stft(y, sr, nperseg=2048, noverlap=2048 - 512); M = np.log1p(np.abs(Z))
    flux = np.maximum(np.diff(M, axis=1), 0).sum(0); flux -= np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
    fps = sr / 512; ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    lags = np.arange(len(ac)) / fps; bpm_c = 60 / lags[1:]; m = (bpm_c > 80) & (bpm_c < 160)
    bpm = bpm_c[m][np.argmax(ac[1:][m])]
    sec = [20 * np.log10(np.sqrt(np.mean(y[i * sr:(i + 1) * sr] ** 2)) + 1e-9) for i in range(int(len(y) / sr))]
    print(f, f'{len(y) / sr:.1f}s', f'~{bpm:.1f} BPM')
    print('  dB/s :', ' '.join(f'{v:.0f}' for v in sec))
