"""Découpe la voix off du film en extraits (un par plan) à envoyer au modèle : WAV 16 kHz mono.

usage : python3 decoupe_voix.py <voix_off (flac/wav)> <segments.json> <dossier de sortie>
Le plan 13 est prolongé de silence jusqu'à la fin du film (88 s) : l'avatar reste vivant sur la carte finale.
"""
import sys, os, json, subprocess
VO, SEGS, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
for n, a, b in json.load(open(SEGS)):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', VO, '-ar', '16000', '-ac', '1', os.path.join(OUT, f'a{n:02d}.wav')], check=True)
    if n == 13:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-i', VO, '-af', f'apad=whole_dur={88.0 - a}', '-t', str(88.0 - a), '-ar', '16000', '-ac', '1', os.path.join(OUT, 'a13x.wav')], check=True)
print('ok')
