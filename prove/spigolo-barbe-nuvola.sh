# Il foglio delle barbe senza scheda grafica, su Linux: bash prove/spigolo-barbe-nuvola.sh modelli,mosse   (i tempi lì non valgono)
node node_modules/vite/bin/vite.js --port 5410 --strictPort > /dev/null 2>&1 & V=$!; sleep 6
ANGOLO=swiftshader PORTA=5410 USCITE=prove/uscite/nuvola PARTI=$1 SOLO=$2 node prove/spigolo-barbe.mjs dopo; E=$?; kill $V; exit $E
