#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  prima|dopo) ;;
  *) echo "Uso: $0 prima|dopo" >&2; exit 2 ;;
esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}"
: "${CHROME:?Specificare il percorso di Chrome}"
mkdir -p prove/uscite/mondo
exec node prove/mondo-film-giocatore.mjs "$1"
