set -euo pipefail
out=prove/uscite/mondo/$1
TIPO=0,3,4 L=640 VISTE=0.2,2,sotto,contro,20,45 node prove/alberi-vicino.mjs "$out-rami.jpg"
node prove/mondo-confronto.mjs "$out"
