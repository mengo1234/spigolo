# Cubo della pista · ghiaccio di fusione

Base `53f5d3f`. In CANTIERE e nel diario oggetti risulta consegnato il cubo di Claude. Nessun aggiornamento in attesa su `src/ghiaccio.js` nel ramo clever-wright.

A oggetti: in `src/ghiaccio.js` ho collegato `src/colata.js` nella sola costruzione del guscio. Restano il blocco tagliato e scheggiato, il mucchio di neve con l'angolo franato, il regalo visto attraverso il ghiaccio, i cocci e le due finezze. Nessuna modifica agli shader, alla raccolta o ai premi vicini.

Delle dieci famiglie di ghiaccioli ho conservato i semi e l'ordine sul perimetro. La radice sporge sotto la neve e il fusto piega prima di crescere quasi verticale. Alcune punte finiscono in una goccia rigelata, altre hanno una rottura obliqua. La colata si richiude sul primo spigolo. Quattro rivoli sottili seguono i triangoli delle facce già deformate, ai lati del pacco.

## Verifica ripetibile

`node prove/ghiaccio-misure.mjs` controlla indici, normali, chiusure, contatto tra triangoli e passaggio di distanza. Le 34 forme vicine e le 30 lontane sono chiuse, attraversano la colata e conservano la posizione delle radici comuni. Due coppie si incrociavano sotto la parte fusa nella prima versione. Aumentata la distanza minima, il test esclude nuovi incroci delle punte sotto i primi 12 cm. Ogni rivolo tocca il blocco.

| Guscio | Vertici | Triangoli |
| --- | ---: | ---: |
| Vicino | 11.674 → 10.862 | 20.392 → 19.226 |
| Lontano | 1.479 → 1.401 | 2.044 → 2.044 |

Nessuna nuova trama o chiamata di disegno. Le sezioni della colata sono riutilizzate nella costruzione delle normali.

## Inquadrature

Dalla copia nuova, `PORTA=5420 node prove/ghiaccio-studio.mjs prove/uscite/ghiaccio-prima` con il server della versione precedente. Ripetere con la nuova e una cartella diversa. La vetrina premi di `prove/oggetti.html` fornisce cinque angoli identici. Le forme sono state confrontate anche in rasterizzazione software senza rifrazione. Sul Pixel controllare il luccichio dei bordi sottili in rotazione, la leggibilità del pacco e la transizione tra le due finezze.
