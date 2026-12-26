#!/usr/bin/env bash
# Prima, col server di sviluppo attivo e una cartella di lavoro esterna già esistente:
# INCIDI_FESTA=../audizioni PORTA=5420 node prove/mix-neve.mjs
# Poi: bash strumenti/incidi-festa.sh ../audizioni
set -eu
cd "$(dirname "$0")/.."
for i in 0 1 2 3 4 5; do
  file="${1:?Indica la cartella dei file pcm}/festa$i.pcm"
  ffmpeg -y -loglevel error -f f32le -ar 32000 -ac 1 -i "$file" -af volume=0.86 -c:a libopus -b:a 80k "public/voci/ballo26-$i.ogg" -af volume=0.86 -c:a aac -b:a 96k "public/voci/ballo26-$i.m4a"
done
