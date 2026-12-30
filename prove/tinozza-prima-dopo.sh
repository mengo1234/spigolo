#!/bin/bash
# bash prove/tinozza-prima-dopo.sh <commit di prima>   Solo online: gli ospiti a mollo col codice di adesso (due volte: il rumore) e con quello di prima. ANGOLO=d3d11 su Windows prova anche che il programma nasca dentro Chrome.
set -u; U=prove/uscite/nuvola; git fetch -q --depth 1 origin "$1"
giro(){ PORTA=$2 node node_modules/vite/bin/vite.js --port $2 --strictPort --host 127.0.0.1 > $U/vite-$1.log 2>&1 & local v=$!; sleep 8; PORTA=$2 L=960 A=640 timeout 900 node prove/tinozza-studio.mjs $U/$1 ospiti 2>&1 | tail -12 | cut -c1-600; echo "$1 esito ${PIPESTATUS[0]}"; kill $v; }
giro dopo 5420; giro dopo2 5421; git checkout -q FETCH_HEAD -- src; giro prima 5422; find $U -name '*.png' -o -name '*.jpg'
