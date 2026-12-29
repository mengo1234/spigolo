# Foto dello studio su Linux di GitHub (disegna il processore, quindi niente misure di tempo): bash strumenti/sarto-nedo/foto.sh
export USCITE=prove/uscite/nuvola PORTA=5493 ANGOLO=swiftshader; mkdir -p $USCITE
node node_modules/vite/bin/vite.js --port $PORTA --strictPort > $USCITE/vite.log 2>&1 & V=$!
curl --retry 30 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:$PORTA/ > /dev/null
node prove/spigolo-tessuto-nedo.mjs; E=$?; kill $V; exit $E
