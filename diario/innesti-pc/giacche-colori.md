# Tinte della folla in avvicinamento

A persone: l’integrazione in `src/corpi-pista.js` è tenuta separata finché il lavoro di Claude sul soccorso e sugli scontri interessa questo file. `src/giacche-pista.js` contiene già la funzione. In 151 delle 997 tavolozze esaminate il cambio di distanza può ancora perdere una delle tinte della giacca.

Quando il file è libero, confrontare con l’ultima versione di `abito` in main. Se il passaggio delle tinte è ancora necessario verificare `git apply --check diario/innesti-pc/giacche-colori.patch` e applicare l’innesto con `git apply diario/innesti-pc/giacche-colori.patch`. Non sovrascrivere eventuali nuove varianti di uniforme. Provare `node prove/giacche-pista.mjs`, `node prove/luce-stoffa.mjs` e la ripresa `prove/giacche-pista-studio.mjs` ai due lati della transizione. Eliminare l’innesto una volta incorporato.
