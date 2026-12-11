#!/usr/bin/env bash
# Voix propre à partir de la vidéo d'origine.
# 1. Demucs (htdemucs_ft) sépare la voix de la musique CapCut incrustée dans la prise.
# 2. Nettoyage : coupe-bas, un peu moins de « boue » (280 Hz), plus de présence (3,6 kHz) et d'air (10,5 kHz),
#    dé-esseur, compression douce, limiteur. Sortie 48 kHz, 24 bits, arrêtée à 35,4 s (fin de la voix).
# usage : bash voix.sh <IMG_4475.MOV> <dossier de travail>
set -euo pipefail
SRC="$1"; WD="$2"; mkdir -p "$WD"
ffmpeg -v error -y -i "$SRC" -vn -ar 44100 "$WD/orig44.wav"
python -m demucs --two-stems=vocals -n htdemucs_ft -j 4 -o "$WD/sep" "$WD/orig44.wav"
ffmpeg -v error -y -i "$WD/sep/htdemucs_ft/orig44/vocals.wav" -t 35.4 -af "aresample=48000,highpass=f=75,\
equalizer=f=280:t=q:w=1.2:g=-2,equalizer=f=3600:t=q:w=1.0:g=2.2,equalizer=f=10500:t=q:w=0.8:g=1.5,\
deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,alimiter=limit=0.89" \
  -ac 2 -c:a pcm_s24le "$WD/voice_proc.wav"
