# Deriva dei puntali e quarto impulso

Ramo sperimentale `codex/mondo-deriva-puntali` da `1f250acb3ddc6acbb6c0285d053b0d8bae7300bd`, con main 01fb7b9e compreso. Controllati novita.sh a turni, CANTIERE, PR, sovrapposizioni e rami Claude. Claude interviene su anima.js nei rami unito. Unico sorgente di gioco modificato qui `src/sciatore.js`. Nessun intervento su camera, lettura del corpo, rendering, tempi, fisica o file cloud.

## Presa

Prima di impugna compenso in parte lo spostamento laterale del polso verso una linea d'appoggio a 55 cm dal centro, senza imporre un punto fisso. Peso ridotto con mano alta, vicino al fianco in velocità e nel rilascio. Il vincolo originale di presa, polso e passaggio esterno al ginocchio ha l'ultima parola. Il segnale vento di Anima codifica la velocità oltre 4 m/s. La correzione laterale si esaurisce tra 6 e 6,5 m/s. Oltre 6,5, nella dissolvenza, la sola quota richiesta si abbassa al massimo di 1,5 mm fra 14 e 27 mm. A 7 m/s manca la richiesta e la posa coincide con quella originale. Nessuno storico del quadro precedente.

Scartate una discesa più aggressiva al quarto colpo (8,73° al polso in un quadro), una compensazione simmetrica che peggiorava il lato interno e una versione che perdeva il confronto a velocità costante di 6,5 m/s. Nessuna modifica alle soglie della prova a velocità costante.

## Racines, Mac 52457594755 riprodotto in Node

`prove/mondo-deriva-puntali-racines.mjs` usa il copione di gioco, i dati locali di Racines, i metodi di Aperto, la traccia di Saxner II da 200 m e le gobbe a mezzogiorno (0,42). Niente renderer, neve spostata dai mezzi, strade o asperità fuori pista. A 3 m/s, 60 Hz, la versione 63f90c6c replica le coordinate e la quota minima dei 75 vertici per punta dei quadri 0–71 in entrambe le viste di dopo-spinta-misure.json. Verificati anche i massimi e la deriva di appoggi.json. Sei quadri per finestra, cinque intervalli XZ senza il passo di arrivo.

| Quadro e lato | Max 63f90c6c mm | Max 1f250acb mm | Max qui mm | Deriva 1f250acb → qui mm |
|---|---:|---:|---:|---:|
| 23 sx | 7,547 | 0,921 | 0,929 | 123,63 → 102,38 |
| 23 dx | 5,529 | 0,991 | 0,982 | 59,61 → 51,00 |
| 66 sx | 4,606 | 0,980 | 0,975 | 122,75 → 90,46 |
| 66 dx | 3,786 | 0,966 | 0,948 | 113,06 → 97,04 |

Il superamento di 5 mm era al termine della prima finestra. Già risolto su 1f250acb in questa riproduzione. Le due nuove versioni richiedono conferma visiva sul Mac.

## Accelerazione sui cambi di pendenza

`prove/mondo-deriva-puntali.mjs` confronta 1f250acb e gioco nei quattro percorsi di 181 quadri con Cresta e Fuorivia, profili opposti, 2,87–9,10°, accelerazione da 2 a oltre 7 m/s. Matrici gruppo, piedi e sci, velocità e comandi identici. Impulsi 23, 66, 110, 155. Lunghezze spalla–gomito e gomito–polso identiche alla base quadro per quadro, asta di 1,11 m e presa verificata. Nessun vertice sotto neve. Sui primi tre colpi 151 campioni lato-quadro entro 1 mm in entrambe le versioni. Il massimo passo tangenziale tra due contatti passa da 49,75 a 47,88 mm e il massimo percorso in appoggio da 228,91 a 177,68 mm. Somma a finestra fissa dei sei passi dopo ciascuno dei primi tre impulsi 3212,49 → 2666,99 mm. Restano aumenti locali, ad esempio al secondo colpo Cresta +1 sx. Picco della rotazione relativa adiacente agli impulsi invariato 4,34°, sull'intera discesa 10,14°.

Quarto impulso ancora in aria in tutti gli otto casi. Quota media al quadro 155 da 23,22 a 22,74 mm. Su Cresta il distacco cala di 0,70–1,25 mm ma aumenta fino a 3,12 mm il cammino nei sei intervalli in aria. Fuorivia resta invariata. In `prove/mondo-neve-puntali.mjs` sostituita la precedente identità integrale del quarto colpo con identità di punta e orientamento relativo fuori correzione e limiti su quota, posizione e rotazione per tutti i quadri 147–168. Conservati i controlli precedenti di penetrazione, passi, cammino, polsi e 100 esclusioni.

Fissando la punta nominale alla verticale dell'impulso sulla neve per 100 ms, il vincolo necessario di portata dalla spalla lascia almeno 117 mm di margine. Non garantisce una soluzione con gomito e polso nei limiti. Con la traiettoria attuale del polso la distanza richiesta differisce dal raggio reale polso–punta fino a 73,54 mm al quarto colpo. Bloccare la punta richiederebbe riposizionare il braccio. Nessuno stiramento introdotto. Verificare su Mac il passaggio vicino al ginocchio e il recupero fra i colpi.

## Ripetizione seriale Windows, Node 24

```sh
node --max-old-space-size=320 prove/mondo-deriva-puntali-racines.mjs
node --max-old-space-size=320 prove/mondo-deriva-puntali.mjs
node --max-old-space-size=320 prove/mondo-neve-puntali.mjs
node --max-old-space-size=320 prove/mondo-appoggio-giocatore.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs
node --max-old-space-size=320 prove/mondo-spinta.mjs
node --max-old-space-size=320 prove/mondo-polsi.mjs
```

Per confrontare anche i JSON passare al primo comando la cartella immagini di 52457594755 come unico argomento. Le prove richiedono la storia Git dei riferimenti. Frequenze 30/60/120 Hz a 3 m/s, altre velocità a 60 Hz. Nessun browser, Mac, workflow, benchmark o voto locale.
