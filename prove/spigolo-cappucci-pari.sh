# I cappucci prima e dopo, su Linux: bash prove/spigolo-cappucci-pari.sh <commit di prima> <scene, es. giu,su>   oppure   <commit> compila. Esce in prove/uscite/nuvola
export CHROME=$(command -v google-chrome || command -v google-chrome-stable) ANGOLO=swiftshader ATTESA=900000; V=prove/uscite/prima-src; mkdir -p prove/uscite/nuvola $V
git cat-file -e "$1^{commit}" 2>/dev/null || git fetch -q --depth=1 origin "$1"; git archive "$1" src prove/cappucci-studio.html prove/luce-studio.js package.json | tar -x -C $V
if [ "$2" = compila ]; then cp prove/gente-compila.* $V/prove/; echo PRIMA; (cd $V && node prove/gente-compila.mjs); echo DOPO; node prove/gente-compila.mjs; exit $?; fi
E=0; for q in prima dopo; do node prove/cappucci-studio.mjs prepara $q && node prove/cappucci-studio.mjs "$2" $q || E=1; done; cp prove/uscite/cappucci/* prove/uscite/nuvola/; exit $E
