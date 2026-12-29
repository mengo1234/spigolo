# Foto dello studio su Linux di GitHub (disegno fatto dal processore): bash strumenti/sarto-nedo/foto.sh <suffisso>…   Vuole i json delle pose in strumenti/sarto-nedo/forme.
export USCITE=prove/uscite/nuvola PORTA=5493 ANGOLO=swiftshader; mkdir -p $USCITE
node node_modules/vite/bin/vite.js --port $PORTA --strictPort > $USCITE/vite.log 2>&1 & V=$!
curl --retry 30 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:$PORTA/ > /dev/null
for s in "$@"; do node strumenti/sarto-nedo/pose-studio.mjs strumenti/sarto-nedo/forme "$s" 14 2>&1 | grep -v Warn; FORME=/prove/uscite/sarto/pose$s.bin NOME=$s node prove/spigolo-tessuto-nedo.mjs || ERR=1; done
kill $V; exit ${ERR:-0}
