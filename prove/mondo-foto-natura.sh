#!/usr/bin/env bash
set -euo pipefail
out=prove/uscite/mondo/$1
if [[ "$1" == dopo ]]; then
  node prove/mondo-radici.mjs
  node prove/bosco-specie.mjs
fi
TIPO=0,3,4 L=640 VISTE=0.2,2,sotto,contro,20,45 node prove/alberi-vicino.mjs "$out-rami.jpg"
node prove/mondo-confronto.mjs "$out"
node prove/bosco-specie-gioco.mjs "$out-specie"
