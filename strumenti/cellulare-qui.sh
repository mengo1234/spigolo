# La sonda del cellulare su questo PC: apre il gioco di questa copia su una porta sua, misura e chiude. bash strumenti/cellulare-qui.sh prima|dopo   (POSTI, VISTE, LIVELLI, FOTO, PROVA come in prove/spigolo-cellulare.mjs)
cd "$(dirname "$0")/.."; export PORTA=${PORTA:-5437}; mkdir -p prove/uscite/cellulare "${USCITE:-prove/uscite/cellulare}"
A=node_modules/vite/bin/vite.js; [ -f "$A" ] || A=../../../node_modules/vite/bin/vite.js
node "$A" --port "$PORTA" --strictPort > prove/uscite/cellulare/vite.log 2>&1 & V=$!
trap 'kill $V 2>/dev/null' EXIT; curl --retry 60 --retry-connrefused --retry-delay 1 -fsS "http://127.0.0.1:$PORTA/" > /dev/null && node prove/spigolo-cellulare.mjs "${1:-dopo}"
