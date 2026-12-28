#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo "Uso: bash prove/mondo-foto-rifugi.sh prima|dopo" >&2; exit 2 ;; esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
out="prove/uscite/mondo/$1"
if [[ "${SECCO:-0}" == 1 ]]; then
  node prove/mondo-film-rifugi.mjs "$1" --secco
  exit
fi
mkdir -p prove/uscite/mondo
if [[ "$1" == dopo ]]; then
  for prova in mondo-soccorre conversazione prendi-posto gesto-corsa scatto-seduto; do
    node "prove/$prova.mjs" 2>&1 | tee "$out-$prova.log"
  done
fi
node prove/mondo-film-rifugi.mjs "$1"
