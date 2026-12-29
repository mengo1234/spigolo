#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  prima|dopo) ;;
  *) echo 'Uso: bash prove/mondo-foto-edifici.sh prima|dopo [--secco]' >&2; exit 2 ;;
esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
if [[ "$1" == dopo ]]; then
  node prove/mondo-ciglio.mjs
  node prove/pedana-festa.mjs
fi
node prove/mondo-film-edifici.mjs "prove/uscite/mondo/$1-edifici" "${2:-}"
