#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
if [[ "${SECCO:-0}" == 1 ]]; then
  exec node prove/mondo-terrazza.mjs "${1:-dopo}" --secco
fi
exec node prove/mondo-terrazza.mjs "${1:-dopo}"
