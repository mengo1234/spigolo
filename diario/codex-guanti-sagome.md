# Guanti delle sagome e presa dei bastoncini

Ramo `codex/guanti-sagome` da `c767979`. Controllato `origin/main` fino a `d50cec9` e rilanciato `strumenti/novita.sh` prima e dopo.

A persone: in `src/folla.js` ho agganciato la presa alla costruzione della sagoma, rastremato il fondo della manica dentro il manicotto e chiuso la testa della manopola. `src/imbottiti.js` usa lo stesso riferimento per la mano a cinque dita in fila. La presa degli sci in spalla continua a usare le superfici della lamina, con i suoi indici e i suoi controlli.

## Il problema e la modifica

Nella coda della seggiovia le quattro dita arrivavano a stringersi nel vuoto, mentre il manico attraversava il polso. In tre pose della sosta la manopola era proprio al centro del polso. Il pollice della sagoma leggera seguiva il busto anche quando si girava la mano. Restavano aperte le sommità dei manici e spuntavano triangoli di manica attraverso il polsino.

`src/guanti-sagome.js` costruisce un riferimento lungo il manico e perpendicolare alla linea di presa. Ruota il bastone attorno alla punta, conserva la lunghezza di 1,10 m e lascia andare le aste già cadute o appoggiate. L'arco della mano parte dal manicotto. In primo piano all'imbarco le quattro dita chiudono con lunghezze differenti e il pollice le contrasta di traverso. Camminando verso la cabina la presa sinistra si allunga per abbracciare insieme due manici se presenti. Le nocche rinforzate e il pollice della muffola hanno un riflesso diverso dalla stoffa.

L'intervento riguarda le sagome di `folla.js` che usano i bastoncini. Restano separati il corpo con scheletro degli sciatori da vicino, il giocatore, i comandi e la lettura del corpo. La fila imbottita entra nel gioco entro 5,6 m in Ultra e 3,8 m in Alta.

## Misure

`node prove/guanti-sagome.mjs` usa i vertici disegnati e i delta reali fra le pose. Verifica discesa, curva, spinta con il bastone, gesto da fermo, fila e passi di avvicinamento con uno o due bastoni. Il confronto usa per ogni dito la minima distanza fra i suoi vertici e i triangoli della manopola.

| Misura | Prima | Dopo |
| --- | ---: | ---: |
| Maggiore distanza delle quattro dita in fila, su 48 dita | 21,44 mm | 1,52 mm |
| Maggiore distanza del pollice sul manico singolo, inclusa la muffola | 24,74 mm | 1,86 mm |
| Distanza minima fra asse e centro del polso | 0 mm | 59,41 mm |
| Maggiore distanza di contatto della mano sui modelli fini | 2,97 mm | 1,50 mm |

183 prese su pose chiave, 26 casi di bastone libero e 429 campioni intermedi. Nessun triangolo rovesciato rispetto alla normale su 207.552 controlli del guanto. Le dita sul secondo manico arrivano entro 2,50 mm. La punta nelle pose di pista cambia di meno di 0,0001 mm rispetto alla posizione di partenza. Sono misure sui punti di presa. Restano da verificare visivamente lo schiacciamento locale dell'imbottitura e le intersezioni durante le cadute.

Altri controlli superati con `node prove/imbarco-npc.mjs`, `node prove/sci-portasci.mjs`, `node prove/scarpe-sagome.mjs` e `node prove/imbottiti.mjs`. Per quest'ultimo ho usato la prova dal commit `3e0f9ce` che forza la fila piena. Nella copia precedente falliva già prima delle modifiche perché il nuovo calendario della stazione lasciava vuota la corsa osservata.

| Maglia | Vertici invariati | Triangoli prima | Triangoli dopo |
| --- | ---: | ---: | ---: |
| Fila vicina, giacca 9 | 6.032 | 6.458 | 6.462 |
| Salita in cabina, giacca 1 | 9.784 | 11.868 | 11.872 |
| Sci, corpo 0, vicino | 4.441 | 4.520 | 4.530 |
| Sci, corpo 0, medio | 1.848 | 1.630 | 1.634 |
| Sci, corpo 0, lontano | 640 | 548 | 548 |

Gli indici in più chiudono le manopole. Per paio sono 60 byte sul modello vicino, 24 sul medio, zero sul lontano. Stesso numero di vertici, materiali, chiamate di disegno e pose. I conti si fanno alla costruzione della maglia. Sul Pixel provare i passaggi tra fila leggera e imbottita, la rotazione al cambio di direzione e la leggibilità delle dita sui guanti scuri.

## Riprese

Per confrontare la versione precedente e quella corrente eseguire lo stesso copione contro ciascun server cambiando la porta e il suffisso del file.

```sh
PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/guanti-sagome.studio prove/uscite/guanti-sagome-dopo.jpg 3
```

Le prime quattro viste mostrano l'attesa, le due successive la camminata verso la cabina. Seguono le pose in pista e i due campi più larghi. In locale ho lasciato la verifica geometrica a luce e scala costanti in `prove/uscite/guanti-sagome/prima.jpg` e `dopo.jpg`. Queste due immagini CPU usano colori sui vertici, senza atlante e ombre WebGL.
