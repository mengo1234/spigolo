#!/bin/bash
# Fermate all'arrivo, nello stesso turno e a turno: main, ramo pronto, main, ramo pronto. bash prove/arrivi45.sh <nome>
qui=$PWD; for g in 1 2; do for d in prima:../spigolo-fluido-45-prima pronto:../spigolo-fluido-pronto; do (cd "${d#*:}" && echo "=== ${d%%:*} $g" && SECONDI=12 node prove/fluido45.mjs "$1-${d%%:*}$g" arrivi; cp prove/uscite/fluido45/"$1-${d%%:*}$g".json "$qui/prove/uscite/fluido45/"); sleep 5; done; done
