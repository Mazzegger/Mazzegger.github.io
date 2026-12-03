"""Détourage des plans animés (fond vert, ou bleu pour le plan 12) → WebM VP9 avec transparence, + clips.json pour Remotion.

Matte calculé image par image en Python (distance à la couleur du fond mesurée sur les bords, en YCbCr), bords adoucis,
suppression du débordement de couleur (spill) sur les contours, puis encodage VP9 yuva420p.
Un plan réparé (wan_NN_repare.mp4, voir repare_plan09.py) remplace le plan brut.
Chaque clip est recalé sur la voix du film par corrélation de son audio avec l'extrait envoyé (le modèle supprime ~0,19 s au début).
usage : python3 key_clips.py <dossier des mp4 wan_NN.mp4> <segments.json> <plans_geometrie.json> <dossier public/clips> <clips.json> <dossier des extraits aNN.wav>
"""
import sys, os, json, subprocess
import numpy as np, cv2

SRC, SEGS, GEO, OUT, JS, SEGWAV = sys.argv[1:7]
os.makedirs(OUT, exist_ok=True)
segs = {n: (a, b) for n, a, b in json.load(open(SEGS))}
geo = json.load(open(GEO))
BLUE = {12}; PLAIN = {11}                      # plan 12 sur fond bleu (panneau vert), plan 11 = visite (pas de détourage)


def probe(p):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries',
                                   'stream=width,height,r_frame_rate,nb_read_frames', '-of', 'json', p], capture_output=True, text=True).stdout)['streams'][0]
    n, d = map(int, r['r_frame_rate'].split('/'))
    return r['width'], r['height'], n / d, int(r['nb_read_frames'])


def frames(p, w, h):
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while True:
        b = pr.stdout.read(w * h * 3)
        if len(b) < w * h * 3: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    pr.wait()


def pcm(p, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.abs(np.frombuffer(raw, np.float32))


def audio_lag(clip, seg, sr=16000):
    """Décalage (s) du début du clip dans l'extrait de voix envoyé."""
    a, b = pcm(clip), pcm(seg); best = (-2, 0)
    if len(a) < sr: return 0.0
    for lag in range(0, sr // 2, 16):
        y = b[lag:lag + len(a)]; m = min(len(y), len(a)) - 1
        if m < sr: break
        c = np.corrcoef(a[:m], y[:m])[0, 1]
        if c > best[0]: best = (c, lag)
    return best[1] / sr


def bg_color(f):
    """Couleur du fond : médiane des pixels du bord haut et des coins (là où l'avatar n'est jamais)."""
    h, w = f.shape[:2]; m = max(4, h // 60)
    s = np.concatenate([f[:m].reshape(-1, 3), f[:h // 3, :m].reshape(-1, 3), f[:h // 3, -m:].reshape(-1, 3)])
    return np.median(s, 0)


def matte(f, key, blue):
    ycc = cv2.cvtColor(f, cv2.COLOR_RGB2YCrCb).astype(np.float32)
    k = cv2.cvtColor(key.reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2YCrCb).astype(np.float32)[0, 0]
    d = np.hypot(ycc[..., 1] - k[1], ycc[..., 2] - k[2])                      # distance chromatique au fond
    a = np.clip((d - 18) / (46 - 18), 0, 1)                                   # 0 = fond, 1 = avatar, transition douce
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))        # poussières
    a = cv2.GaussianBlur(a, (3, 3), 0)
    r, g, b = [f[..., i].astype(np.float32) for i in range(3)]
    if blue: b = np.minimum(b, np.maximum(r, g) * 1.0 + 6)                     # débordement bleu
    else: g = np.minimum(g, np.maximum(r, b) * 1.0 + 6)                        # débordement vert
    out = np.stack([r, g, b], -1)
    edge = (a < 0.98)[..., None]
    rgb = np.where(edge, out, f.astype(np.float32))
    return np.clip(rgb, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)


def soft_sides(a, w):
    """Bords gauche/droite adoucis : un bras qui sort du cadre s'efface au lieu d'être coupé net."""
    fw = max(8, w // 24); ramp = np.ones(w, np.float32); ramp[:fw] = np.linspace(0, 1, fw); ramp[-fw:] = np.linspace(1, 0, fw)
    return (a * ramp[None, :]).astype(np.uint8)


clips = []
for n in sorted(segs):
    src = os.path.join(SRC, f'wan_{n:02d}.mp4')
    if n == 13 and os.path.exists(os.path.join(SRC, 'wan_13x.mp4')): src = os.path.join(SRC, 'wan_13x.mp4')
    if os.path.exists(os.path.join(SRC, f'wan_{n:02d}_repare.mp4')): src = os.path.join(SRC, f'wan_{n:02d}_repare.mp4')   # plan réparé (repare_plan09.py)
    if not os.path.exists(src): print('manque', src); continue
    w, h, fps, nf = probe(src); a0, b0 = segs[n]
    if src.endswith('13x.mp4'): b0 = 1e9
    lag = audio_lag(src, os.path.join(SEGWAV, 'a13x.wav' if src.endswith('13x.mp4') else f'a{n:02d}.wav')); a0 = round(a0 + lag, 3)
    print(n, 'décalage voix', lag)
    g = geo.get(f'plan_{n:02d}', {}); s = w / 1080
    item = dict(n=n, a=a0, b=round(min(b0, a0 + nf / fps), 3), w=w, h=h, fps=round(fps, 3), frames=nf, keyed=n not in PLAIN,
                head_top=round(g.get('head_top', 0) * s, 1), head_w=round(g.get('head_w', 0) * s, 1), head_x=round(g.get('head_x', 0) * s, 1))
    if n in PLAIN:
        dst = os.path.join(OUT, f'wan_{n:02d}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', dst], check=True)
        item['file'] = f'clips/wan_{n:02d}.mp4'; clips.append(item); print('copie', n, w, h, fps, nf); continue
    dst = os.path.join(OUT, f'wan_{n:02d}.webm')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
                            '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '18', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2',
                            '-auto-alt-ref', '0', dst], stdin=subprocess.PIPE)
    key = None
    for i, f in enumerate(frames(src, w, h)):
        if key is None: key = bg_color(f); print(n, 'fond', key.round())
        rgb, a = matte(f, key, n in BLUE)
        a = soft_sides(a, w)
        enc.stdin.write(np.dstack([rgb, a]).tobytes())
        rgba = np.dstack([rgb, a])
        if i == 0: cv2.imwrite(os.path.join(OUT, f'wan_{n:02d}_first.webp'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 95])
    cv2.imwrite(os.path.join(OUT, f'wan_{n:02d}_last.webp'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 95])   # images fixes (avant / après le clip)
    enc.stdin.close(); enc.wait()
    item.update(file=f'clips/wan_{n:02d}.webm', first=f'clips/wan_{n:02d}_first.webp', last=f'clips/wan_{n:02d}_last.webp')
    clips.append(item); print('détouré', n, w, h, fps, nf)

json.dump(clips, open(JS, 'w'), indent=1)
print(len(clips), 'clips')
