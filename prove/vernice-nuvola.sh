# Le foto dello studio della vernice su Linux di GitHub, disegnate dal processore: bash prove/vernice-nuvola.sh volo giacca tuta
#   bash strumenti/giro-nuvola.sh vernice "linux:foto-volo=bash prove/vernice-nuvola.sh volo"
npx vite --port 5437 --strictPort --host 127.0.0.1 > /dev/null 2>&1 & V=$!
for i in $(seq 1 60); do curl -sf http://127.0.0.1:5437/prove/vernice-studio.html > /dev/null && break; sleep 1; done
if [ "$1" = partita ]; then ANGOLO=swiftshader PORTA=5437 LENTO=4 LIVELLO=${LIVELLO:-leggera} USCITE=prove/uscite/nuvola node prove/vernice-partita.mjs; else ANGOLO=swiftshader PORTA=5437 node prove/vernice-studio.mjs prove/uscite/nuvola/vernice "$@"; fi; K=$?; kill $V; exit $K
