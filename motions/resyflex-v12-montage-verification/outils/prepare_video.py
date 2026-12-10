"""Vidéo source propre et étalonnée pour le montage.
- supprime le fondu au noir de CapCut à 4,03 s (l'image est retrouvée en divisant par l'opacité du fondu) ;
- étalonnage léger (contraste, couleurs, courbe douce) et grain fin ;
- s'arrête avant l'animation de logo CapCut (remplacée par une fin refaite).
usage : python3 prepare_video.py <source.MOV> <sortie.mp4> [fin_s]
"""
import sys, subprocess, numpy as np
SRC, OUT = sys.argv[1:3]; END = float(sys.argv[3]) if len(sys.argv) > 3 else 35.4
W, H, FPS = 1080, 1920, 30
GRADE = ("eq=contrast=1.07:saturation=1.06:gamma=0.97,"
         "colorbalance=rs=-0.015:bs=0.025:rh=0.025:gh=0.008:bh=-0.02,"
         "curves=all='0/0.02 0.25/0.22 0.5/0.5 0.78/0.80 1/0.97',"
         "noise=c0s=4:c0f=t")
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-t', str(END), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-vf', GRADE, '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
F0, F1 = 121, 133          # images du fondu (4,033 → 4,4 s), 133 = première image pleine
buf = {}; i = 0; ref = None
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    if F0 <= i < F1:
        buf[i] = f.astype(np.float32); i += 1; continue
    if i == F1:
        ref = f.astype(np.float32).mean()
        rec = {}
        for k, g in buf.items():
            a = max(g.mean() / ref, 1e-3); rec[k] = (a, np.clip(g / a, 0, 255))
        first_ok = min(k for k, (a, _) in rec.items() if a >= 0.4)
        for k in sorted(rec):
            a, r = rec[k if k >= first_ok else first_ok]
            enc.stdin.write(r.astype(np.uint8).tobytes())
        print('fondu corrigé, opacités', [round(rec[k][0], 2) for k in sorted(rec)], 'tenue jusqu\'à', first_ok, flush=True)
    enc.stdin.write(f.tobytes()); i += 1
enc.stdin.close(); enc.wait(); dec.wait()
print('images', i)
