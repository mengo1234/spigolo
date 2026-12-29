#!/usr/bin/env bash
# Vite della revisione da osservare già attivo su PORTA.
set -euo pipefail
cd "$(dirname "$0")/.."
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
viste=(originale laterale alta)
if [[ "${SECCO:-0}" == 1 ]]; then
  node prove/mondo-orologio-festa.mjs
  for vista in "${viste[@]}"; do
    PANCA="$vista" SOCCORSO="$vista" node prove/mondo-terrazza.mjs dopo --secco
    PANCA="$vista" SOCCORSO="$vista" node prove/mondo-oggetti-tavola.mjs --secco
  done
  exit 0
fi

radice="${USCITE_TERRAZZA:-prove/uscite/mondo}"
mkdir -p "$radice"
giro=$(mktemp -d "$radice/terrazza-strumenti.XXXXXXXX")
echo "Uscite $giro"
esito=0
for vista in "${viste[@]}"; do
  echo "Ripresa $vista"
  if ! PANCA="$vista" SOCCORSO="$vista" node prove/mondo-oggetti-tavola.mjs --mac "$PORTA" "$giro/$vista" 2>&1 | tee "$giro/$vista.log"; then
    echo "Verifica fallita per $vista, conservo i campioni disponibili" >&2
    esito=1
  fi
done
exit "$esito"
