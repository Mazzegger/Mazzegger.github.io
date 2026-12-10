"""Planche contact d'une vidéo : une image toutes les <pas> secondes, horodatée.
usage : python3 planche.py <video.mp4> <sortie.jpg> [pas=1.0] [largeur_vignette=216] [debut] [fin]"""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
V, OUT = sys.argv[1:3]
STEP = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
TW = int(sys.argv[4]) if len(sys.argv) > 4 else 216
A = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout)
B = float(sys.argv[6]) if len(sys.argv) > 6 else dur - 0.05
TH = TW * 16 // 9
ts = np.arange(A, B, STEP)
cols = 8 if TW <= 216 else 6
rows = (len(ts) + cols - 1) // cols
sheet = Image.new('RGB', (cols * TW, rows * (TH + 22)), 'white'); d = ImageDraw.Draw(sheet)
for k, t in enumerate(ts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', V, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    if len(raw) < TW * TH * 3: continue
    im = Image.frombytes('RGB', (TW, TH), raw[:TW * TH * 3])
    x, y = (k % cols) * TW, (k // cols) * (TH + 22)
    sheet.paste(im, (x, y + 22)); d.text((x + 4, y + 4), f'{t:.2f}s', fill='black')
sheet.save(OUT, quality=86)
print(len(ts), 'images')
