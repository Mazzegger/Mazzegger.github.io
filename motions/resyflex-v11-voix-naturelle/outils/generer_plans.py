"""Génère les plans animés de l'avatar avec Wan 2.2 S2V (image de départ + voix → vidéo où il parle et gesticule),
par l'espace public gratuit Hugging Face « Wan-AI/Wan2.2-S2V » (720P).

L'espace est très demandé : la file d'attente dépasse souvent une heure. Le serveur retire une tâche de la file dès que
la connexion qui l'écoute se coupe. Le script envoie donc chaque tâche par l'API /call, sans garder de connexion
ouverte. Il ne se connecte qu'une fois la tâche très probablement terminée (le résultat reste en attente côté serveur),
et la relance si elle a été perdue. L'état est gardé dans <sortie>/taches.json : on peut relancer le script.

usage : python3 generer_plans.py <dossier kit_flow> <dossier des extraits aNN.wav> <dossier de sortie> [plans…]
        plans : 01 … 12, 13x (plan 13 prolongé jusqu'à la fin du film) ; par défaut tous ceux qui manquent
"""
import json, os, sys, time, threading
import httpx

BASE = 'https://wan-ai-wan2-2-s2v.hf.space/gradio_api'
KIT, SEG, OUT = sys.argv[1:4]
RATE = 0.85                                   # tâches traitées par minute (estimation prudente)
os.makedirs(OUT, exist_ok=True); STATE = os.path.join(OUT, 'taches.json')
ALL = [f'{n:02d}' for n in range(1, 13)] + ['13x']
jobs = {k: (os.path.join(KIT, f'plan_{k[:2]}.png'), os.path.join(SEG, f'a{k}.wav')) for k in ALL}
keys = [k for k in (sys.argv[4:] or ALL) if not os.path.exists(os.path.join(OUT, f'wan_{k}.mp4'))]
lock = threading.Lock()


def log(*a):
    with lock: print(time.strftime('%H:%M:%S'), *a, flush=True)


def http(): return httpx.Client(timeout=httpx.Timeout(60, read=None))


def upload(c, path):
    with open(path, 'rb') as f:
        r = c.post(f'{BASE}/upload', files={'files': (os.path.basename(path), f)}); r.raise_for_status()
    return {'path': r.json()[0], 'orig_name': os.path.basename(path), 'meta': {'_type': 'gradio.FileData'}}


def submit(k, res='720P'):
    img, aud = jobs[k]
    with http() as c:
        r = c.post(f'{BASE}/call/predict', json={'data': [upload(c, img), upload(c, aud), res]}); r.raise_for_status()
        return r.json()['event_id']


def queue_len():
    """Longueur de la file : une tâche témoin, retirée aussitôt en fermant son flux."""
    k = keys[0]
    with http() as c:
        eid = c.post(f'{BASE}/call/predict', json={'data': [upload(c, jobs[k][0]), upload(c, jobs[k][1]), '480P']}).json()['event_id']
        with c.stream('GET', f'{BASE}/queue/data', params={'session_hash': eid}) as s:
            for line in s.iter_lines():
                if line.startswith('data:'):
                    m = json.loads(line[5:])
                    if m.get('msg') == 'estimation': return m.get('rank') or 0
                    if m.get('msg') in ('process_starts', 'process_completed'): return 0
    return 60


def fetch(k, eid):
    """True : vidéo récupérée ; False : tâche perdue ; None : erreur renvoyée par le service."""
    try:
        with http() as c, c.stream('GET', f'{BASE}/queue/data', params={'session_hash': eid}) as s:
            if s.status_code != 200: log('perdue', k, s.status_code); return False
            for line in s.iter_lines():
                if not line.startswith('data:'): continue
                m = json.loads(line[5:]); msg = m.get('msg')
                if msg == 'process_starts': log('calcul', k)
                elif msg == 'process_completed':
                    if not m.get('success'): log('erreur', k, str(m.get('output'))[:300]); return None
                    v = m['output']['data'][0]; v = v.get('video', v) if isinstance(v, dict) else v
                    url = v.get('url') or f"{BASE}/file={v['path']}"
                    with http() as d:
                        r = d.get(url, follow_redirects=True); r.raise_for_status()
                        open(os.path.join(OUT, f'wan_{k}.mp4'), 'wb').write(r.content)
                    log('terminé', k); return True
                elif msg in ('unexpected_error', 'server_stopped'): return False
    except Exception as e:
        log('coupure', k, repr(e)[:150])
    return False


def worker(k):
    for _ in range(6):
        if os.path.exists(os.path.join(OUT, f'wan_{k}.mp4')): return
        st = state[k]; due = st['t'] + (st['ahead'] / RATE + 4) * 60
        if due > time.time(): log('récupération de', k, 'vers', time.strftime('%H:%M', time.localtime(due))); time.sleep(due - time.time())
        if fetch(k, st['eid']): return
        n = queue_len()
        with lock: state[k] = {'eid': submit(k), 't': time.time(), 'ahead': n}; json.dump(state, open(STATE, 'w'), indent=1)
        log('relancé', k, '— file :', n)
    log('abandon', k)


state = json.load(open(STATE)) if os.path.exists(STATE) else {}
if keys:
    n0 = queue_len(); log('file actuelle :', n0)
    for i, k in enumerate(keys):
        if k not in state:
            state[k] = {'eid': submit(k), 't': time.time(), 'ahead': n0 + i}; json.dump(state, open(STATE, 'w'), indent=1)
            log('en file', k); time.sleep(1)
ths = [threading.Thread(target=worker, args=(k,)) for k in keys]
for t in ths: t.start(); time.sleep(1)
for t in ths: t.join()
log('fini')
