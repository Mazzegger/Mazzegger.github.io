"""Détourage des plans animés (fond vert, ou bleu pour le plan 12) → WebM VP9 avec transparence en 1080 × 1920, + clips.json pour Remotion.

Par rapport à la v10 :
- agrandissement 720p → 1080p (Lanczos) puis légère accentuation : l'image n'est plus agrandie par le navigateur ;
- contour guidé par la luminance (filtre guidé) : le bord suit le vrai contour de l'image, pas les blocs de la chrominance compressée ;
- couleurs de bord reconstruites à partir de l'intérieur de l'avatar : plus de liseré vert ou sombre ;
- reflets verts (ou bleus) retirés partout.
Chaque clip est recalé sur la voix du film par corrélation de son audio avec l'extrait envoyé (le modèle supprime ~0,19 s au début).
Un plan réparé (wan_NN_repare.mp4) remplace le plan brut.

usage : python3 key_clips.py <dossier des mp4 wan_NN.mp4> <segments.json> <plans_geometrie.json> <dossier public/clips> <clips.json> <dossier des extraits aNN.wav> [plans…]
"""
import sys, os, json, subprocess
import numpy as np, cv2

SRC, SEGS, GEO, OUT, JS, SEGWAV = sys.argv[1:7]
ONLY = {int(x[:2]) for x in sys.argv[7:]}
os.makedirs(OUT, exist_ok=True)
segs = {n: (a, b) for n, a, b in json.load(open(SEGS))}
geo = json.load(open(GEO))
BLUE = {12}; PLAIN = {11}                      # plan 12 sur fond bleu (panneau vert), plan 11 = visite (pas de détourage)
OW, OH = 1080, 1920                            # sortie


def probe(p):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries',
                                   'stream=width,height,r_frame_rate,nb_read_frames', '-of', 'json', p], capture_output=True, text=True).stdout)['streams'][0]
    n, d = map(int, r['r_frame_rate'].split('/'))
    return r['width'], r['height'], n / d, int(r['nb_read_frames'])


def frames(p, w, h):
    """Images en RGB, chrominance interpolée finement (full_chroma_int) pour des bords moins crénelés."""
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-sws_flags', 'spline+accurate_rnd+full_chroma_int',
                           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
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


def guided(I, p, r, eps):
    """Filtre guidé (He et al.) : lisse p en gardant les contours de l'image guide I (niveaux de gris, 0–1)."""
    bf = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI, mp = bf(I), bf(p); cov = bf(I * p) - mI * mp; var = bf(I * I) - mI * mI
    a = cov / (var + eps); b = mp - a * mI
    return bf(a) * I + bf(b)


def key_frame(f, key, blue):
    """f : image 1080 × 1920 RGB uint8 → RGBA uint8 détouré."""
    fl = f.astype(np.float32)
    ycc = cv2.cvtColor(f, cv2.COLOR_RGB2YCrCb).astype(np.float32)
    k = cv2.cvtColor(key.reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2YCrCb).astype(np.float32)[0, 0]
    d = np.hypot(ycc[..., 1] - k[1], ycc[..., 2] - k[2])
    a = np.clip((d - 18) / (46 - 18), 0, 1)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # contour guidé par la luminance, puis resserré d'un demi-pixel (pas de halo)
    a = np.clip(guided(ycc[..., 0] / 255, a, 2, 1e-4), 0, 1)
    a = np.clip((a - 0.18) / 0.64, 0, 1)
    # reflets de couleur du fond retirés partout
    r, g, b = fl[..., 0], fl[..., 1], fl[..., 2]
    if blue: b = np.minimum(b, np.maximum(r, g) + 6)
    else: g = np.minimum(g, np.maximum(r, b) + 6)
    rgb = np.stack([r, g, b], -1)
    # couleurs de bord : celles de l'intérieur voisin (les pixels de bord sont mêlés au fond)
    rel = cv2.erode((a > 0.985).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    den = cv2.GaussianBlur(rel, (0, 0), 3)[..., None]
    prop = cv2.GaussianBlur(rgb * rel[..., None], (0, 0), 3) / np.maximum(den, 1e-4)
    edge = (rel[..., None] == 0) & (den > 0.003)
    rgb = np.where(edge, prop, rgb)
    # légère accentuation (l'image vient de la 720p)
    blur = cv2.GaussianBlur(rgb, (0, 0), 1.4)
    rgb = rgb + 0.55 * (rgb - blur)
    return np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)


def soft_sides(rgba, w):
    """Bords gauche/droite adoucis : un bras qui sort du cadre s'efface au lieu d'être coupé net."""
    fw = max(8, w // 24); ramp = np.ones(w, np.float32); ramp[:fw] = np.linspace(0, 1, fw); ramp[-fw:] = np.linspace(1, 0, fw)
    rgba[..., 3] = (rgba[..., 3] * ramp[None, :]).astype(np.uint8)
    return rgba


clips = json.load(open(JS)) if ONLY and os.path.exists(JS) else []
clips = [c for c in clips if c['n'] not in ONLY]
for n in sorted(segs):
    if ONLY and n not in ONLY: continue
    src = os.path.join(SRC, f'wan_{n:02d}.mp4')
    if n == 13 and os.path.exists(os.path.join(SRC, 'wan_13x.mp4')): src = os.path.join(SRC, 'wan_13x.mp4')
    if os.path.exists(os.path.join(SRC, f'wan_{n:02d}_repare.mp4')): src = os.path.join(SRC, f'wan_{n:02d}_repare.mp4')
    if not os.path.exists(src): print('manque', src); continue
    w, h, fps, nf = probe(src); a0, b0 = segs[n]
    if '13x' in src: b0 = 1e9
    lag = audio_lag(src, os.path.join(SEGWAV, 'a13x.wav' if '13x' in src else f'a{n:02d}.wav')); a0 = round(a0 + lag, 3)
    print(n, 'décalage voix', lag, flush=True)
    g = geo.get(f'plan_{n:02d}', {}); s = OW / 1080
    item = dict(n=n, a=a0, b=round(min(b0, a0 + nf / fps), 3), w=OW, h=OH, fps=round(fps, 3), frames=nf, keyed=n not in PLAIN,
                head_top=round(g.get('head_top', 0) * s, 1), head_w=round(g.get('head_w', 0) * s, 1), head_x=round(g.get('head_x', 0) * s, 1))
    if n in PLAIN:
        dst = os.path.join(OUT, f'wan_{n:02d}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', f'scale={OW}:{OH}:flags=lanczos,unsharp=5:5:0.6',
                        '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', dst], check=True)
        item['file'] = f'clips/wan_{n:02d}.mp4'; clips.append(item); print('copie', n, flush=True); continue
    dst = os.path.join(OUT, f'wan_{n:02d}.webm')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{OW}x{OH}', '-r', str(fps), '-i', '-',
                            '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '20', '-row-mt', '1', '-threads', '4',
                            '-deadline', 'good', '-cpu-used', '4', '-auto-alt-ref', '0', dst], stdin=subprocess.PIPE)
    key = None
    for i, f in enumerate(frames(src, w, h)):
        if key is None: key = bg_color(f); print(n, 'fond', key.round(), flush=True)
        big = cv2.resize(f, (OW, OH), interpolation=cv2.INTER_LANCZOS4)
        rgba = soft_sides(key_frame(big, key, n in BLUE), OW)
        enc.stdin.write(rgba.tobytes())
        if i == 0: cv2.imwrite(os.path.join(OUT, f'wan_{n:02d}_first.webp'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 95])
    cv2.imwrite(os.path.join(OUT, f'wan_{n:02d}_last.webp'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 95])
    enc.stdin.close(); enc.wait()
    item.update(file=f'clips/wan_{n:02d}.webm', first=f'clips/wan_{n:02d}_first.webp', last=f'clips/wan_{n:02d}_last.webp')
    clips.append(item); print('détouré', n, nf, 'images', flush=True)

clips.sort(key=lambda c: c['n'])
json.dump(clips, open(JS, 'w'), indent=1)
print(len(clips), 'clips')
