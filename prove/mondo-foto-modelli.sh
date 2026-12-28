#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  prima|dopo) ;;
  *) echo "Uso: bash $0 prima|dopo [--secco]" >&2; exit 2 ;;
esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
if [[ "$1" == dopo ]]; then
  for prova in mondo-colbacchi pantaloni-sagome feltro inerzia-lana; do
    echo "node prove/$prova.mjs"
    if [[ "${2:-}" != --secco ]]; then node "prove/$prova.mjs"; fi
  done
fi
node prove/mondo-film-modelli.mjs "$@"
