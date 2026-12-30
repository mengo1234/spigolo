# Le foto dello studio su Linux: bash prove/spigolo-cappucci.sh giu,su   oppure   krampus berretto cammina. Escono in prove/uscite/nuvola
export CHROME=$(command -v google-chrome || command -v google-chrome-stable) ANGOLO=swiftshader ATTESA=900000; mkdir -p prove/uscite/nuvola
if [ "$1" = neve ]; then export SOLO=neve; set -- gioco; fi # solo chi ha già il cappuccio su
if [ "$1" = gioco ]; then SERVER=1 LIVELLO=alta L=640 A=400 USCITE=prove/uscite/nuvola node prove/spigolo-cappucci-gioco.mjs; exit $?; fi
if [ "$1" = krampus ]; then shift; node prove/krampus-mosse-studio.mjs prepara && node prove/krampus-mosse-studio.mjs krampus-mosse "$@"; E=$?; cp prove/uscite/krampus-mosse/* prove/uscite/nuvola/; exit $E; fi
node prove/cappucci-studio.mjs prepara dopo && node prove/cappucci-studio.mjs "$1" dopo; E=$?; cp prove/uscite/cappucci/* prove/uscite/nuvola/; exit $E
