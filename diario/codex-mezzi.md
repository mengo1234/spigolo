# Mezzi in movimento

A oggetti: per la motoslitta e l'elicottero dei carabinieri ho mantenuto i modelli, gli attacchi, le scritte, le pelli e i livelli di distanza. In `src/mezzi.js` ho collegato i tre moduli sotto. Nessuna modifica alle macchine parcheggiate in pista o agli impianti.

- `src/meccanica-motoslitta.js` segue i 44 gruppi di tasselli e graffe sui due tratti rettilinei e sui rinvii del cingolo. Le dodici ruote ruotano sui sei assi e i due pattini sterzano attorno ai propri perni. L'inclinazione del telaio e la presa del conducente rimangono quelle di Claude. Si muovono anche le ombre.
- `src/snodi-mezzi.js` completa le boccole, i dadi, la traversa che mancava sotto il muso e le teste orientabili. I raggi già modellati nelle ruote grandi si vedono attraverso i cerchi. Solo nella vista vicina si escludono gli indici dei dischi con cui il tornio chiudeva i fori.
- `src/ricerca-elicottero.js` orienta il proiettore e l'ottica sui rispettivi perni verso il punto illuminato. Il cono parte oltre la griglia. Le scie sono solidali alle quattro pale principali e alle due di coda. Per la coda dell'elicottero la sfumatura continua evita la sovrapposizione di archi che produceva righe sulla scia.

A rifugi: in `src/auto.js` ho tenuto la gestione delle istanze, i livelli e la simulazione di `traffico.js`. Ho corretto i centri di sterzo e differenziato gli angoli della ruota interna e di quella esterna secondo la geometria di Ackermann.

- Sotto i dieci metri si distinguono i tasselli a V, i canali longitudinali e la neve trattenuta nei solchi. Il disegno gira col pneumatico.
- `strumenti/macchine.mjs` chiama `strumenti/pneumatici.mjs` fuori dal gioco. Il generatore misura i quattro centri di ciascun modello, incluse le asimmetrie. I 68 cm uguali per tutte le auto facevano traslare il centro ruota della compatta di 63 mm alla massima sterzata. Sulla berlina la ruota anteriore sinistra è avanzata di 14,4 mm rispetto all'asse comune.
- `public/auto/macchine.bin` e `macchine.json` conservano colori, cerchi, UV e varianti delle otto vetture. Le spalle e il battistrada vicini passano da 20 a 40 settori. I due livelli ridotti sono identici byte per byte alla versione precedente. Aggiornata l'attribuzione in `public/auto/LICENZE.md` per il materiale di Comrade1280, CC BY 4.0.

## Costo e limiti

- A meno di 14 m la motoslitta aggiunge 2.296 triangoli ai 179.168 originali e una maglia. I cinque materiali mobili condividono la geometria fra i veicoli, ciascuno con le proprie trasformazioni. A meno di 45 m l'elicottero aggiunge 1.888 triangoli ai 107.772 del corpo. La separazione di faro, staffa e camera richiede otto maglie aggiuntive, incluse le tre dei particolari. Le nuove scie usano le due maglie dei dischi esistenti.
- Ogni auto vicina aggiunge 1.760 triangoli e nessuna chiamata di disegno. Il binario cresce di 250.880 byte per tutte e otto le vetture insieme, 126.721 byte in più misurati con gzip. La tabella cresce di 1.120 byte. Nessun caricamento separato.
- I giunti di motoslitta ed elicottero seguono l'ordine dei pezzi nei binari attuali. Se si rigenerano i file Blender occorre rieseguire la verifica e aggiornare gli intervalli se cambiano. In caso di conteggi incompatibili viene mantenuta la forma originale. Il telaio segue ancora il terreno nel suo insieme. Le sospensioni non simulano separatamente l'affondamento dei due pattini.
- Da provare su Pixel reale il cambio a 14 e 45 m durante l'inseguimento, l'aliasing delle pale e la fluidità nel piazzale con più auto vicine.

## Prove

`node prove/meccanica-mezzi.mjs` controlla i triangoli mobili, i centri dei tasselli dopo 18.000 passi a frequenza variabile, la separazione fra due motoslitte e il puntamento di faro e camera in 800 pose. `node prove/sterzo-auto.mjs` carica i binari del traffico, misura i 32 battistrada e verifica il centro di curva a 121 angoli per lato e modello. Entrambe superate.

Per il prima e dopo avviare Vite sulle due versioni a turno, poi eseguire lo stesso `prove/mezzi-3d.mjs` due volte cambiando la cartella di uscita. La prova usa la pagina vuota `/prove/marche.html?atlante` e supporta anche `foto(browser, cartella, nomi)` nel browser già aperto dalla suite.

```bash
PORTA=5420 node prove/mezzi-3d.mjs prove/uscite/mezzi-prima
PORTA=5420 node prove/mezzi-3d.mjs prove/uscite/mezzi-dopo
PORTA=5420 FOTOGRAMMI=12 node prove/mezzi-3d.mjs prove/uscite/mezzi-moto sterzo cingolo faro coda auto
```

Il confronto software delle viste sterzo, cingolo, faro e auto ha permesso di verificare le sagome e gli appoggi. Le nove viste WebGL prima e dopo mostrano anche superfici verniciate, luci e ombre. La vista del faro da sotto la fusoliera è una ripresa di studio. Durante la caccia l'elicottero vola più alto.
