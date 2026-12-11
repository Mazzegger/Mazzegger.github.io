# bande d'images consécutives d'une vidéo : python3 tools_strip.py video out.jpg debut fin pas largeur
import sys, subprocess
from PIL import Image, ImageDraw
V, OUT, A, Bn, ST, TW = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
info = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout.split(',')
w, h = int(info[0]), int(info[1]); TH = TW * h // w
ts = []; x = A
while x < Bn - 1e-6: ts.append(x); x += ST
sh = Image.new('RGB', (len(ts) * (TW + 4), TH + 22), 'white'); d = ImageDraw.Draw(sh)
for k, t in enumerate(ts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', V, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    im = Image.frombytes('RGB', (TW, TH), raw[:TW * TH * 3]); sh.paste(im, (k * (TW + 4), 22)); d.text((k * (TW + 4) + 3, 5), f'{t:.2f}', fill='black')
sh.save(OUT, quality=85)
