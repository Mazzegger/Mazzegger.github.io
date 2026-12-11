#!/usr/bin/env bash
# Télécharge la musique et les effets sonores Mixkit utilisés par la motion (licence Mixkit gratuite :
# utilisables dans la vidéo, mais pas redistribuables seuls — c'est pourquoi ils ne sont pas dans le dépôt).
# Sortie : audio/mixkit/*.wav en 48 kHz stéréo. Nécessite curl et ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p mixkit/_raw
IDS="166 658 736 870 1059 1464 1492 1558 1936 1992 1993 1999 2255 2256 2350 2352 2354 2356 2357 2359 2364 2519 2520 2521 2529 2568 2586 2589 2620 2623 2627 2633 2638 2648 2655 2838 2840 2842 2847 2865 2866 2870 2894 2895 2902 2925 2999 3005 3060 3062 3082 3116 3192"
for id in $IDS; do
  raw="mixkit/_raw/$id"
  if ! curl -sSf -m 60 -A "Mozilla/5.0" -o "$raw.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id.wav" 2>/dev/null || ! ffprobe -v error "$raw.wav" >/dev/null 2>&1; then
    rm -f "$raw.wav"; curl -sSf -m 60 -A "Mozilla/5.0" -o "$raw.mp3" "https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3"
  fi
  src=$(ls "$raw".* | head -1)
  ffmpeg -nostdin -v error -y -i "$src" -ar 48000 -ac 2 -c:a pcm_s16le "mixkit/$id.wav"
done
curl -sSf -m 120 -A "Mozilla/5.0" -o mixkit/_raw/466.mp3 "https://assets.mixkit.co/music/466/466.mp3"
ffmpeg -nostdin -v error -y -i mixkit/_raw/466.mp3 -ar 48000 -ac 2 -c:a pcm_s16le mixkit/music_466_games_worldbeat.wav
echo "OK : $(ls mixkit/*.wav | wc -l) fichiers dans audio/mixkit/"
