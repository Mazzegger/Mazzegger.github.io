#!/usr/bin/env bash
# Télécharge la musique et les effets sonores Mixkit utilisés par la motion (licence Mixkit gratuite :
# utilisables dans la vidéo, mais pas redistribuables seuls — c'est pourquoi ils ne sont pas dans le dépôt).
# Sortie : audio/mixkit/*.wav en 48 kHz stéréo. Nécessite curl et ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p mixkit/_raw
IDS="653 658 784 790 870 1170 1177 1486 1492 1538 1936 2297 2350 2352 2356 2357 2519 2520 2521 2523 2529 2585 2586 2599 2608 2623 2626 2627 2678 2842 2866 2867 2870 2900 2901 2902 2930 3062 3116"
for id in $IDS; do
  raw="mixkit/_raw/$id"
  if ! curl -sSf -m 60 -A "Mozilla/5.0" -o "$raw.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id.wav" 2>/dev/null || ! ffprobe -v error "$raw.wav" >/dev/null 2>&1; then
    rm -f "$raw.wav"; curl -sSf -m 60 -A "Mozilla/5.0" -o "$raw.mp3" "https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3"
  fi
  src=$(ls "$raw".* | head -1)
  ffmpeg -nostdin -v error -y -i "$src" -ar 48000 -ac 2 -c:a pcm_s16le "mixkit/$id.wav"
done
curl -sSf -m 120 -A "Mozilla/5.0" -o mixkit/_raw/543.mp3 "https://assets.mixkit.co/music/543/543.mp3"
ffmpeg -nostdin -v error -y -i mixkit/_raw/543.mp3 -ar 48000 -ac 2 -c:a pcm_s16le mixkit/music_543_a_new_life.wav
echo "OK : $(ls mixkit/*.wav | wc -l) fichiers dans audio/mixkit/"
