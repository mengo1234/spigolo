set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo "Usare prima o dopo" >&2; exit 2 ;; esac
out="prove/uscite/mondo/$1-casetta"
mkdir -p "$out"
node prove/mondo-casetta-gioco.mjs "$out"
