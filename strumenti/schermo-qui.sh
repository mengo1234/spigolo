# Scritte e comandi su tutti i formati, su questa macchina: bash strumenti/schermo-qui.sh   (VISTE, SCENE, USCITE come in prove/spigolo-schermo.mjs; LENTO=1 senza scheda grafica)
cd "$(dirname "$0")/.."; export PORTA=${PORTA:-5438} USCITE=${USCITE:-prove/uscite/schermo}; mkdir -p "$USCITE"
A=node_modules/vite/bin/vite.js; [ -f "$A" ] || A=../../../node_modules/vite/bin/vite.js
node "$A" --port "$PORTA" --strictPort > "$USCITE/vite.log" 2>&1 & V=$!
trap 'kill $V 2>/dev/null' EXIT; curl --retry 60 --retry-connrefused --retry-delay 1 -fsS "http://127.0.0.1:$PORTA/" > /dev/null && node prove/spigolo-schermo.mjs dopo
