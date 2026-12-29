# Sulle macchine Linux di GitHub, tre pose insieme: bash strumenti/sarto-nedo/nuvola.sh <lato mm> <suffisso> pose… (le altre variabili di simula.mjs passano dall'ambiente)
L=$1; export SUFFISSO=$2; shift 2; mkdir -p prove/uscite/nuvola prove/uscite/sarto-nedo; node -e "import('./strumenti/sarto-nedo/cuci.mjs').then(m => { m.giacca($L / 1000); process.exit(0) })" 2>/dev/null
for p in "$@"; do node strumenti/sarto-nedo/simula.mjs $p $L > prove/uscite/nuvola/$p$SUFFISSO.txt 2>&1 & done; wait
cp prove/uscite/sarto-nedo/*-14*.json prove/uscite/sarto-nedo/*.png prove/uscite/sarto-nedo/*.film.gz prove/uscite/nuvola/ ; grep -hv Warn prove/uscite/nuvola/*.txt
