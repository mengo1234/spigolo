#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  prima|dopo) ;;
  *) echo 'Uso: bash prove/mondo-foto-case-paese.sh prima|dopo [--secco]' >&2; exit 2 ;;
esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
node prove/mondo-film-case-paese.mjs "prove/uscite/mondo/$1-case-paese" "${2:-}"
