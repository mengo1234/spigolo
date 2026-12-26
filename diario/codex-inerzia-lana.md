# Pompon del casco e berretti degli attori

`src/inerzia-lana.js` usa il punto in cui la lana è cucita sul cappello. Dalle posizioni successive calcola l'accelerazione della cucitura, la riporta nelle coordinate del copricapo e aggiunge gravità e vento. La molla di `urti-conti.js` accompagna il pompon, più rigido, e le due trecce più lente del berretto norvegese. Ogni treccia ha la propria radice, così quando l'attore si volta le due estremità non si muovono in parallelo.

In `src/sciatore.js` la chiamata è alla fine di `colloca`, dopo il posizionamento della testa. Il riconoscimento del corpo e la posa restano indipendenti. La deformazione del vertice è nulla alla radice e diventa una rotazione piena in punta. Colore e ombra direzionale leggono gli stessi angoli. Geometrie, trame e numero di chiamate di disegno restano invariati. Ogni copricapo vicino ha le sue uniformi e copie dei soli materiali. Cambiando cappello si ripristinano gli originali e si rilasciano le copie.

Con i punti di attacco preparati da `berretti.js` e `copricapi.js` il movimento si limita al primo piano del personaggio, anche quando il guardaroba cambia. La ricerca avviene solo sui figli diretti della testa quando cambia ciò che si indossa. Il dettaglio lontano e i copricapi istanziati della folla non vengono simulati. I campioni si azzerano dopo un teletrasporto, un cambio di livello o una pausa lunga.

## Controlli

- `node prove/inerzia-lana.mjs` controlla la risposta a 30, 60 e 120 Hz, due attacchi indipendenti, il riposo, il vento, un salto di 25 metri, il cambio di berretto e i materiali delle ombre. Il centro dei pompon si sposta al massimo di 8–9,8 mm durante la prova sinusoidale, le nappe arrivano a 52,7 mm su 170 mm di treccia. Fra i tre passi temporali la differenza di picco è al massimo 1,8 mm.
- La stessa prova sposta la camera da 1 a 12 e 40 metri e torna a 1 metro. Verifica tre livelli in Ultra, due in Media e le matrici mondiali di testa, piedi e guanti in 96 pose di discesa con e senza il pompon. Coincidono entro 10⁻⁸. Nella discesa il centro si sposta lateralmente da −12,8 a +12,9 mm.
- `PORTA=5420 CHROME=… node prove/inerzia-lana-studio.mjs cartella` crea `fermo.jpg` e `mobile.jpg` con le stesse geometrie e la stessa traiettoria della testa. Inquadra il casco e il berretto norvegese a riposo e nelle due inversioni di direzione.

## Da verificare dal vivo

Il limite dell'angolo riduce la possibilità che le nappe entrino in viso, ma non calcola una collisione con la giacca o i capelli. Sul Pixel provare un cambio di lamina rapido, una caduta e un dialogo con passaggio da vicino a lontano. Controllare soprattutto il primo caricamento degli shader, il ritorno a riposo e il cambio di dettaglio quando le trecce stanno oscillando.
