#!/bin/bash
# In moto, nello stesso turno: il gioco di partenza (cartella gemella) e quello di adesso. bash prove/primadopo45.sh <nome> <fase…>
n=$1; shift; qui=$PWD; prima=${PRIMA:-../spigolo-fluido-45-prima}
(cd "$prima" && node prove/fluido45.mjs "$n-prima" "$@"); cp "$prima/prove/uscite/fluido45/$n-prima.json" "$qui/prove/uscite/fluido45/" 2>/dev/null
node prove/fluido45.mjs "$n-dopo" "$@"
