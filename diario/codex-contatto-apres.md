# Le scarpe sotto il tavolo

A persone: in `src/terrazza.js` il posto sulla panca passa ora anche alla posa. In `src/movimenti.js` il piede di chi siede riceve la destinazione all'inizio della seduta. `src/piedi-panca.js` usa le dimensioni del tavolo, l'orientamento della panca, la taglia e la calzatura. Uno dei due piedi arretra e, vicino a un sostegno, la coppia si sposta verso l'interno. Le suole restano ferme mentre si beve, si canta o si conversa. Restano le transizioni di `raccordi-passo.js`.

La correzione è circoscritta alle panche delle tre terrazze. Lo sgabello del chiosco, il palco, la pista da ballo e la seduta della bambina, che tiene naturalmente i piedi sollevati, conservano le proprie pose. Il piano del palco e quello dei piedi del DJ e del fisarmonicista sono a 55 cm. Alla cassa del chiosco la seduta è a 54 cm, sul cuscino imbottito sopra il tronco. Non ho modificato le geometrie degli arredi o delle scarpe.

## Misure

`node prove/piedi-panca.mjs --prima` esclude il riferimento alla panca. `node prove/piedi-panca.mjs` controlla la nuova posa. La prova genera i 25 avventori effettivi di Ratschingser Stub'n, Saxnerhütte e Kalcheralm e misura i vertici delle scarpe deformate dalle matrici delle ossa su quattro livelli, sei istanti per ciascuna seduta. Le distanze sono proiezioni sulle facce degli ingombri dei sostegni, senza lo smusso. Il controllo della mezzeria rileva anche il rischio d'incrocio se di fronte non c'è nessuno.

| Verifica | b96a487 | Nuova posa |
|---|---:|---:|
| Persone con calzatura nei sostegni | 12 | 0 |
| Persone con punta oltre la mezzeria | 8 | 0 |
| Margine minimo rispetto al sostegno | −44,93 mm | 21,02 mm |
| Margine minimo dalla mezzeria | −106,48 mm | 28,93 mm |

Con lo scafo ravvicinato dell'altro ramo il margine minimo dai sostegni è 22,99 mm. Le suole degli adulti poggiano sul pavimento. Passano anche `node prove/appoggi-ballo.mjs` e `node prove/passi-ballo.mjs`.

## Riprese CPU

```bash
node prove/piedi-panca.mjs --prima --studio
node prove/piedi-panca.mjs --studio
blender --background --factory-startup --threads 1 --python prove/piedi-panca-studio.py -- 720 prove/uscite/panca-{prima,dopo}-{birra,pesante}.json
```

Stessa prospettiva in ciascuna coppia. Le riprese usano geometria, colori ai vertici e matrici del gioco, con materiali semplificati e illuminazione di studio. Gli scatti di questo giro includono lo scafo ravvicinato già provato in memoria. Sul telefono resta da verificare la transizione dei dettagli fra tavoli e pista da ballo.
