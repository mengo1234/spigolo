# Tutta la catena su Linux di GitHub: simula le tre pose e la sciata insieme, impara, fotografa. bash strumenti/sarto-nedo/tutto.sh
export PIEGA=${PIEGA:-.012} PESO=${PESO:-.4}; O=prove/uscite/nuvola; bash strumenti/sarto-nedo/nuvola.sh 14 -m inpiedi curva seduto sci-curve
node strumenti/sarto-nedo/modello.mjs public/atleti/giacca-sarto.bin 14 $O/{inpiedi,curva,seduto,sci-curve}-m-14.film.gz 2>&1 | grep -v Warn | tee $O/modello.txt; cp public/atleti/giacca-sarto.bin $O/; bash strumenti/sarto-nedo/foto.sh
