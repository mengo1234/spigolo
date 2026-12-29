#!/usr/bin/env bash
# Esegui i due confronti separatamente. Se uno fallisce, conserva anche
# le prove dell'altro e segnala comunque il fallimento al termine del giro.
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) exit 2 ;; esac
out=prove/uscite/mondo
mkdir -p "$out"
for tema in personaggi banco; do
  if node "prove/mondo-$tema.mjs" "$1"; then
    echo ok > "$out/$1-$tema.esito"
  else
    echo errore > "$out/$1-$tema.esito"
  fi
done
if [[ "$1" == dopo ]]; then
  for fase in prima dopo; do
    for tema in personaggi banco; do
      if ! grep -Fxq ok "$out/$fase-$tema.esito"; then
        echo "Confronto incompleto $fase $tema" >&2
        exit 1
      fi
    done
  done
fi
