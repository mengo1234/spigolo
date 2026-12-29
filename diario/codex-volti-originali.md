# Volti originali in primo piano

I 14 attori e passanti mantengono le teste Rocketbox del gioco. Il confronto con un modello di studio diverso è rimasto su un ramo locale. In `src/profilo-viso.js` i punti tra due triangoli seguono i piani tangenti della pelle. Nove deformazioni, pesi delle ossa e coordinate della trama sono conservati. Nei dialoghi si aggiungono da 803 a 930 vertici per testa in base al profilo. Nessun aggiornamento della geometria sulla CPU durante il dialogo.

In `src/volti.js` il sorriso alza la guancia sotto la palpebra. Il materiale segue sorriso, fronte e sopracciglia, con una grana che si attenua quando è più piccola del pixel e riflessi sulla cornea che dipendono dalla luce. Il giocatore con la fotocamera mantiene la geometria precedente.

`node prove/volti-vicini.mjs` controlla la continuità dei nuovi triangoli, l'iride anche nel sorriso, il battito durante la risata, le labbra e i denti. `STUDIO=1 PORTA=5420 node prove/facce.mjs primi-piani sguardi luca risata` fotografa con luce e distanza controllate. Da verificare ancora i riflessi alla luce del rifugio e il tempo di creazione del primo dialogo sul Pixel.

A persone: in src/volti.js le deformazioni conservano gli stessi nomi e pesi, prove/facce.html e prove/facce.mjs offrono anche una sala con luce fissa.
