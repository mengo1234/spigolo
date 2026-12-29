#!/bin/bash
# Due versioni del gioco alternate nello stesso turno: bash prove/confronto45.sh nome cartellaPrima cartellaDopo   (cartelle sorelle di questa, con i file del banco già dentro)
# Chi vince si guarda fra coppie vicine, non sui valori assoluti: il PC è di tutti.
nome=$1; export GIRI=${GIRI:-8} SECONDI=${SECONDI:-10} PASSATE=${PASSATE:-1} POSTI=${POSTI:-festa,bosco,veloce}
mkdir -p prove/uscite/fluido45; Q=$(pwd)
for q in 1 2; do for d in "prima $2" "dopo $3"; do set -- $d "$2" "$3"; cd "$Q/../$2" || exit 1; echo "=== $1 $q $(git log -1 --format=%h)"; mkdir -p prove/uscite/fluido45; node prove/fluido45.mjs $nome-$1$q leve=niente vivo:1080; cp prove/uscite/fluido45/$nome-$1$q.json "$Q/prove/uscite/fluido45/" 2>/dev/null; cd "$Q"; shift 2; set -- x "$1" "$2"; done; done
