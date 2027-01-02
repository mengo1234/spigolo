# Il gioco pubblicato in Safari su un iPhone simulato (Mac di GitHub): sh prove/iphone-nuvola.sh <versione di gh-pages | qui | qui-copia>
V=$1; O=prove/uscite/iphone; mkdir -p $O sito; al() { perl -e 'alarm shift; exec @ARGV' "$@"; } # i comandi del simulatore a volte non tornano più
case $V in # qui: il gioco di questo ramo; qui-copia: lo stesso, coi vertici una volta sola anche sul telefono; qui-prima: la gente in fila davanti al caricamento, com'era
  qui*) [ "$V" = qui-copia ] && sed -i '' 's/if (!this.macchina.telefono) unaCopia/unaCopia/' src/scena.js; [ "$V" = qui-prima ] && sed -i '' 's/this.iphone ? this.iphone.subito(() => monta(true)) : null/null/' src/scena.js; npm ci --no-audit --no-fund > /dev/null 2>&1; npm run build > $O/build.txt 2>&1; rm -rf sito; cp -r dist sito ;;
  *) git fetch -q --depth 1 origin "$V" && git archive FETCH_HEAD | tar -x -C sito ;;
esac
node prove/iphone-servi.mjs sito 5480 > $O/pagina.txt 2>&1 &
xcrun simctl list runtimes | grep -i ios | tail -3
ID=$(xcrun simctl list devices available | grep -E "iPhone 1[5-9]" | tail -1 | grep -oE "[0-9A-F-]{36}"); xcrun simctl list devices available | grep "$ID"
xcrun simctl boot "$ID"; al 240 xcrun simctl bootstatus "$ID" -b | tail -1; sleep 8; al 40 xcrun simctl openurl "$ID" http://127.0.0.1:5480/
for i in $(seq 1 26); do sleep 10
  ps -axo rss,comm | grep -iE "WebKit.(WebContent|GPU)" | awk -v t=$((i*10)) '{n=$1; $1=""; m=split($0,a,"/"); printf "%ss %d MB %s\n", t, n/1024, a[m]}' >> $O/memoria.txt
  [ $((i%4)) = 0 ] && al 15 xcrun simctl io "$ID" screenshot $O/foto-$((i*10)).png > /dev/null 2>&1; grep -c "STATO sci" $O/pagina.txt | grep -qE "^([1-9][0-9])$" && break; done
al 15 xcrun simctl io "$ID" screenshot $O/foto-fine.png > /dev/null 2>&1
al 40 xcrun simctl spawn "$ID" log show --last 6m --style compact --predicate 'process CONTAINS "WebKit" AND (eventMessage CONTAINS[c] "crash" OR eventMessage CONTAINS[c] "terminat" OR eventMessage CONTAINS[c] "memory" OR eventMessage CONTAINS[c] "GPU process")' 2>/dev/null | tail -25 | cut -c1-260 > $O/registro.txt
echo "■ versione $V"; cut -c1-420 $O/pagina.txt | sed 's/^/■ /'; echo "■ memoria"; tail -8 $O/memoria.txt | sed 's/^/■ /'; echo "■ registro"; sed 's/^/■ /' $O/registro.txt
