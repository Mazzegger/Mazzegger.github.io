"""Transcription mot à mot (faster-whisper) -> JSON [{s,e,text,words:[{w,s,e,p}]}]
usage : python3 transcrire.py <audio 16 kHz> <modèle> <sortie.json> [prompt]"""
import sys, json
from faster_whisper import WhisperModel
A, M, OUT = sys.argv[1:4]; P = sys.argv[4] if len(sys.argv) > 4 else None
m = WhisperModel(M, device='cpu', compute_type='int8', cpu_threads=4)
import numpy as np, subprocess
raw = subprocess.run(['ffmpeg','-v','error','-i',A,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
audio = np.frombuffer(raw, np.float32).copy()
segs, info = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5, initial_prompt=P, vad_filter=False)
out = []
for s in segs:
    out.append(dict(s=round(s.start, 3), e=round(s.end, 3), text=s.text.strip(),
                    words=[dict(w=w.word, s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in s.words]))
    print(f'{s.start:6.2f}-{s.end:6.2f} {s.text}', flush=True)
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
