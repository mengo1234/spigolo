#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo "Uso: bash prove/mondo-foto-dj.sh prima|dopo" >&2; exit 2 ;; esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
if [[ "${SECCO:-0}" == 1 ]]; then
  node prove/mondo-film-dj.mjs "$1" --secco
  exit
fi
mkdir -p prove/uscite/mondo
if [[ "$1" == dopo ]]; then
  for prova in consolle-festa regia-piatti; do
    node "prove/$prova.mjs" 2>&1 | tee "prove/uscite/mondo/$1-dj-$prova.log"
  done
fi
node prove/mondo-film-dj.mjs "$1"
