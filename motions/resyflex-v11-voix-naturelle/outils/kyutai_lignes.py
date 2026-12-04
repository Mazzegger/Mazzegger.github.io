"""Voix off : chaque ligne du script générée en plusieurs prises d'un coup (lot), avec Kyutai TTS 1.6B sur CPU.

usage : python kyutai_lignes.py <voix> <dossier de sortie> <lignes.json [{"id","text"}]> <prises> [temp] [cfg] [padding_bonus]
sortie : <id>_p<k>.wav (24 kHz)
"""
import sys, os, json, time
import numpy as np, torch, sphn
from moshi.models.loaders import CheckpointInfo
from moshi.models.tts import DEFAULT_DSM_TTS_REPO, TTSModel

voice, out, items, takes = sys.argv[1:5]; takes = int(takes)
temp = float(sys.argv[5]) if len(sys.argv) > 5 else 0.6
cfg = float(sys.argv[6]) if len(sys.argv) > 6 else 2.0
bonus = float(sys.argv[7]) if len(sys.argv) > 7 else 0.0
os.makedirs(out, exist_ok=True)
torch.set_num_threads(4)
t = time.time()
tts = TTSModel.from_checkpoint_info(CheckpointInfo.from_hf_repo(DEFAULT_DSM_TTS_REPO), n_q=32, temp=temp, device='cpu')
tts.padding_bonus = bonus
print('modèle chargé', round(time.time() - t, 1), 's', flush=True)
cond = tts.make_condition_attributes([tts.get_voice_path(voice)], cfg_coef=cfg)
for it in json.load(open(items)):
    todo = [k for k in range(takes) if not os.path.exists(os.path.join(out, f"{it['id']}_p{k}.wav"))]
    if not todo: continue
    torch.manual_seed(1000 + len(it['text']) + todo[0])
    t = time.time()
    entries = tts.prepare_script([it['text']], padding_between=1)
    with torch.no_grad():
        res = tts.generate([entries] * len(todo), [cond] * len(todo))
        with tts.mimi.streaming(len(todo)):
            pcm = np.concatenate([np.clip(tts.mimi.decode(f[:, 1:, :]).cpu().numpy()[:, 0], -1, 1)
                                  for f in res.frames[tts.delay_steps:]], -1)
    for j, k in enumerate(todo):
        y = pcm[j]
        end = res.end_steps[j]
        if end is not None:                                   # coupe ce qui suit la fin du texte : le son a delay_steps de retard sur le texte,
            y = y[:int((end + 8) * tts.mimi.sample_rate / tts.mimi.frame_rate)]   # l'image j du son correspond à l'étape j + delay_steps
        sphn.write_wav(os.path.join(out, f"{it['id']}_p{k}.wav"), y, tts.mimi.sample_rate)
    print(it['id'], len(todo), 'prises', round(pcm.shape[-1] / tts.mimi.sample_rate, 2), 's chacune (max) en', round(time.time() - t, 1), 's', flush=True)
