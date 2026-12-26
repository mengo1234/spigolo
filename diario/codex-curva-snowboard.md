# Cambio di lamina degli snowboarder in pista

Il confronto parte da `47f0548`. Ho controllato le differenze di `origin/claude/clever-wright-73re2t` e `origin/claude/trusting-cray-89d8bt` rispetto a main. I lavori in arrivo su stile, gesti di gruppo, incontri e traiettorie rimangono nei loro file.

A persone: in `src/corpi-pista.js` la correzione si applica ai soli figuranti con tavola dopo la fusione delle pose. Gli snodi, gli attacchi e il giocatore, compresa la lettura del corpo, conservano il loro percorso.

## Movimento

Nel passaggio fra le due lamine il riferimento per il gomito poteva avvicinarsi all'asse spalla-polso fino a 4,4 mm. Invertendosi in un fotogramma portava il gomito prima sotto e poi sopra il braccio. Il caso è ripetibile sulla persona 41 fra i fotogrammi 67 e 68 a 60 Hz.

`src/curva-snowboard.js` mantiene l'orientamento dei gomiti rispetto al torace, rallenta la distensione delle braccia e allinea il polso alla direzione effettiva dell'avambraccio. La mano segue la posizione del gomito senza ritardo. Solo la rotazione del palmo attorno all'avambraccio ha inerzia. La guida si ritira in stacco e torna gradualmente dopo l'atterraggio, lasciando la presa alla mano che chiude sul bordo.

Lo scarto fra curva in ingresso e pressione già filtrata alimenta l'anticipo. Il bacino va verso l'attacco anteriore nel cambio e carica la coda nella curva piena. Le ginocchia seguono le punte con una piccola differenza di fase. Le braccia si compensano in versi opposti e smettono di aggiungere oscillazioni quando il peso si stabilizza o arriva un saluto.

## Prove

`node prove/curva-snowboard.mjs` usa lo scheletro vero. Simula 60 varianti di persona per due andature, ciascuna per 148 fotogrammi a 60 Hz, e nove saluti in curva a 30, 60 e 90 Hz. I valori sono i massimi osservati. Spostamenti e rotazioni fra fotogrammi sono normalizzati a 1/60 s. La flessione del polso è l'angolo tra avambraccio e asse della mano.

| Misura | Prima | Dopo |
|---|---:|---:|
| Spostamento gomito in curva | 10,64 cm | 3,89 cm |
| Rotazione braccio in curva | 29,18° | 6,95° |
| Rotazione avambraccio in curva | 31,00° | 6,01° |
| Flessione polso in curva | 38,19° | 6,65° |
| Spostamento gomito nel saluto | 44,96 cm | 7,53 cm |
| Rotazione avambraccio nel saluto | 127,82° | 10,59° |
| Rotazione braccio nel saluto | 107,00° | 11,21° |
| Flessione polso nel saluto | 37,57° | 5,97° |

La mano in curva ruota fino a 5,54° per passo contro 4,99° prima, perché ora segue il gomito. I 38.760 confronti fra caviglie e attacchi danno meno di 0,001 mm di scarto. `node prove/appoggi-pista.mjs` aggiunge il controllo sui vertici delle suole, sui bambini e sui cambi di distanza. Le altre prove mirate sono `node prove/gesti-pista.mjs`, `node prove/passo-pista.mjs` e `node prove/presa-pista.mjs`. Quest'ultima verifica anche il contatto delle cinque dita sul bordo della tavola a due livelli di dettaglio.

## Scatti da ripetere sul prima e sul dopo

Usare la stessa copia aggiornata di `prove/gesti-pista-studio.mjs` cambiando cartella di uscita e porta. Le prime tre viste mostrano le due lamine e il passaggio al centro. Le ultime tre seguono il gomito sinistro durante la transizione.

```bash
TAVOLA=1 CELLE='[["lamina",31,40,4.6,0.85,0],["lamina",61,40,4.6,0.85,0],["lamina",91,40,4.6,0.85,0],["lamina",68,30,1.55,1,0,"L"],["lamina",69,30,1.55,1,0,"L"],["lamina",70,30,1.55,1,0,"L"]]' PORTA=5420 CHROME=/percorso/chrome node prove/gesti-pista-studio.mjs prove/uscite/lamina-dopo.jpg
```

Le prove numeriche coprono il cambio di lamina e il saluto in condizioni ripetibili. Sul Pixel 10 Pro XL restano da valutare i transitori su pendio irregolare, il passaggio alla figura lontana durante il gesto, le inversioni con molte persone vicine e il tempo di disegno.
