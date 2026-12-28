#!/bin/sh
# Aspetta la misura partita sul computer in prestito dal commit che c'è adesso, ne stampa i risultati e scarica foto e numeri.
# Prima: scrivi i comandi in prove/fluido-nuvola.txt, commit e push del ramo. Poi: sh prove/fluido-nuvola.sh nome   (→ prove/uscite/nome/)
R=$(git rev-parse --abbrev-ref HEAD); C=$(git rev-parse HEAD); D=prove/uscite/${1:-nuvola}; mkdir -p "$D"; ID=
for i in $(seq 1 180); do
  L=$(timeout 25 gh run list --branch "$R" --workflow fluido.yml --limit 6 --json databaseId,headSha,status --jq ".[]|select(.headSha==\"$C\")|\"\(.databaseId) \(.status)\"" 2>/dev/null | head -1)
  case "$L" in *completed) ID=${L%% *}; break;; esac; sleep 20
done
[ -n "$ID" ] || { echo "nessuna misura finita per $C"; exit 1; }
for t in 1 2 3 4 5; do timeout 30 gh run view "$ID" --json jobs --jq '.jobs[]|"\(.databaseId) \(.conclusion)"' > "$D/lavori.txt" 2>/dev/null && break; sleep 3; done; cat "$D/lavori.txt"
while read -r J _; do for t in 1 2 3 4 5; do timeout 40 gh api --allow-escape-sequences "repos/mengo1234/spigolo/actions/jobs/$J/logs" > "$D/$J.log" 2>/dev/null && break; sleep 3; done
  sed 's/^[^ ]*Z //' "$D/$J.log" | grep -E "^pronta|fps +[0-9]|scheda +-?[0-9]|■|uguali|TypeError|Error:|ERROR|^NO |^ERR|^·" | grep -v X35 | cut -c1-330; done < "$D/lavori.txt"
for t in 1 2 3 4 5; do timeout 90 gh run download "$ID" -D "$D" 2>/dev/null && break; sleep 3; done; ls -R "$D" | grep -vE "log$" | head -40
