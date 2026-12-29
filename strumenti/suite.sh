# Le prove dentro il gioco, una per volta: bash strumenti/suite.sh avventura feste armi:gioco ...  (nome:argomento)
# Accende da sé il server sulla porta 5410; i risultati in prove/uscite/suite/. Esce con 1 se qualcosa non passa.
cd "$(dirname "$0")/.." || exit 1; U=prove/uscite/suite; mkdir -p $U; rm -f $U/*.txt
for f in src/*.js; do node --check "$f" 2>/dev/null || { echo "NON SI APRE $f"; exit 1; }; done # un'unione lasciata a metà si scopre qui, non dopo mezz'ora
VITE=node_modules/vite/bin/vite.js; [ -f $VITE ] || VITE="$(git rev-parse --git-common-dir)/../$VITE" # nelle copie di lavoro i moduli stanno nella cartella madre
node "$VITE" --port 5410 --strictPort > prove/uscite/server.txt 2>&1 & V=$!
for i in $(seq 1 40); do curl -s -o /dev/null --max-time 3 http://127.0.0.1:5410/ && break; sleep 1; done; export PORTA=5410
timeout 100 node prove/avvio.mjs | grep "aperta\|casa\|ERR"; MALE=0
for t in "$@"; do f=$U/${t//:/_}.txt; for giro in 1 2; do timeout 560 node prove/${t%%:*}.mjs $(case $t in *:*) echo ${t#*:};; esac) > $f 2>&1; E=$?; [ $E = 0 ] && break; grep -q "TimeoutError\|context was destroyed" $f || break; done; [ $E = 0 ] || MALE=1
echo "$t: uscita $E (giro $giro) · ok $(grep -c '^ok' $f) · NO $(grep -c '^NO' $f)"; grep "^NO\|Error:\|✗" $f | cut -c1-200 | head -4; done; kill $V; exit $MALE
