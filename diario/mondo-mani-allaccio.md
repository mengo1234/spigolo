# Mani nella sosta della tavola

Base 31238c81, ramo codex/mondo-mani-allaccio. Main incluso. Preflight su novità, PR, sovrapposizioni e rami Claude. Gente-pista è riservato. Nessuna modifica a quel file, tecnica, orlo, geometrie o tempi.

## Aggancio da integrare nel file riservato

In src/gente-pista.js importare

```js
import { maniAllaccio } from './allaccio-tavola.js'
```

Solo in AltriSciatori.muoviFermo, appena dopo il ciclo di convergenza di T e prima di this.pesi(n, w), inserire

```js
maniAllaccio(n, w, F)
```

Il ramo lascia questa chiamata al responsabile del file. Il solo import di allaccioTavola non attiva la funzione. La prova applica la chiamata sul proprio oggetto al passaggio dei pesi, prima della copia alle tre maglie, se arrivano ancora i pesi originali. Dopo l'aggancio ripetere anche node prove/mondo-allaccio-regia.mjs.

## Criterio

La posa 7 appoggia i guanti dietro i fianchi e la 6 davanti agli scarponi. L'interpolazione lineare attraversa le gambe. Per il passaggio completo i pesi di 7, 8, 6 diventano (1−t)², 2t(1−t), t². La posa 8 allarga i gomiti. Se resta un peso neutro la curva ne usa una frazione 4 × peso6 × peso7, perché la seduta reale oscilla. Il test copre anche 0,87, 0,93 e 0,99. Nessuna posa aggiuntiva. Ai due estremi i pesi restano identici. Le tre maglie ricevono gli stessi pesi visivi e n.pesi conserva la convergenza originaria. Al rientro di 87 a 30 Hz i due pesi laterali arrivano a 0,798 e 0,321. La compensazione toglie la parte comune mantenendo la differenza e si spegne con il residuo dell'allaccio.

## Controlli Node seriali

- node prove/mondo-allaccio-regia.mjs sulla base. A 3 secondi, identità 87, otto coppie braccio o guanto contro gamba sia a 30 che a 60 Hz. Il test di origine verifica gli incroci solo fino a 2 secondi. Ripetuto anche con la chiamata inserita in memoria via registerHooks in muoviFermo. Zero coppie al rientro, 2952 casi identici e 120 chiusure. Passata anche la prova mondo-allaccio-tavola.mjs.
- node prove/mondo-mani-allaccio.mjs confronta i 33 campioni speculari 7→6 e 6→7 sulle due sole corporature della tavola (8, 9) ai livelli 0, 1, 2. Le tre identità della regia, 3, 45 e 87, usano tutte la corporatura 8. La prova verifica ogni fotogramma dei tre secondi a 30 e 60 Hz, inclusa l'uscita verso guarda. 810 campioni per livello. Nessun incrocio rilevato nei gruppi controllati. Distanza massima di presa ai campioni di regia a 1,5 e 2 secondi pari a 4,96 mm.
- Da osservare sul Mac per entrambi i versi il sollevamento del bacino. Con la posa 8 l'anca locale passa da 170 a 471 e poi 68 mm. Il raccordo agisce su tutta la sagoma. La sosta reale delle tre identità parte in piedi. Le combinazioni arbitrarie di più pose non sono coperte dalla verifica. Nessun voto, browser o workflow.
