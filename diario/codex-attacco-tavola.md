# Attacchi da snowboard

Base di confronto `269796d`. Il ramo incorpora anche lo shader comune di `a71cbd7` e la lavorazione condivisa delle viti in `src/viti-attacchi.js` tramite `9ef34ad`. Nessun modello o marchio esterno. Le quote derivano da `superficieMorbida` e dagli scarponi già disponibili nel gioco.

## In gioco

- Tutte e sette le tavole conservano la livrea di Claude. Le geometrie degli spoiler differiscono per altezza, svasatura e profilo. La Lamina ha spalle alte e nervatura larga, la Parco ha una flessione concava e la Bimba ha bordi più bassi e arrotondati. Direzionale e Pesce hanno rinforzi asimmetrici, in versi diversi. La Mista ha una tacca centrale più corta rispetto alla Parco.
- `src/attacco-snowboard.js` costruisce traversi solidali con i montanti, disco graduato, boccole, brugole incassate, archetto del tallone rinforzato, registro con battuta e spoiler a due pareti. Quattro trafori veri vicino e a media distanza, una superficie continua da lontano. La schiuma lascia spazio alla ghetta.
- L'attacco e le due fasce si specchiano per il piede sinistro, compreso il verso del cricchetto. Il nastro ha un rivestimento cucito, un cordoncino in rilievo, un fermo metallico, denti inclinati e una leva a ponte con impugnatura morbida. Lo shader comune distingue l'EVA, il nylon, la vernice, i tessuti e il metallo spazzolato. L'attributo esistente `strato.y` mantiene la coordinata locale con uno scarto di 20 per le parti di tavola e di 40 per le teste tornite. Le UV delle viti sono in metri.
- L'uscita e il rientro del piede seguono un arco. La fibbia si libera prima di sollevare la suola e si chiude dopo l'appoggio. In spinta, la scarpa passa sul lato esterno rispetto al perno della punta. Le tre deformazioni dell'attacco già in memoria descrivono gli estremi, la rotazione e la flessione del nastro davanti al gambale. Il cambio di distanza conserva tutti e tre i pesi.

A oggetti: in `src/attacchi.js` e `src/attacchi-finiture.js` sono cambiati i soli attacchi da snowboard. In `src/attrezzi-gente.js` la chiamata alla geometria usa la quota di appoggio effettiva delle tavole degli NPC, anche quando si cambia il dettaglio.

A tavola: `src/tavola-posa.js` corregge il percorso del piede libero. `src/tavola-3d.js` applica le deformazioni alle sole fasce e conserva i pesi passando ad un altro dettaglio. Restano invariati fisica, input della fotocamera, movimento delle braccia e animazioni di caduta.

## Verifiche

| Dettaglio | Vertici prima | Vertici dopo | Triangoli prima | Triangoli dopo |
|---|---:|---:|---:|---:|
| 0 | 7.938 | 7.914 | 12.136 | 11.376 |
| 1 | 4.289 | 3.943 | 5.734 | 5.024 |
| 2 | 1.555 | 1.288 | 2.152 | 1.572 |

I numeri si riferiscono a un attacco. Una sola maglia e lo stesso numero di attributi, deformazioni e texture. Le tavole degli NPC usano gli stampi ai livelli 1 e 2 da vicino e conservano le sagome precedenti da lontano.

- `node prove/attacco-tavola.mjs` controlla le geometrie speculari e i 105 abbinamenti fra sette tavole, cinque scarponi e tre livelli di dettaglio. Verifica gli appoggi anteriore e posteriore con raggi e i contatti fra gli spigoli e le facce dei due oggetti in entrambi i versi. Nei primi 0,5 mm sopra il sottopiede ammette la pressione nella gomma. Prima, la sola coppia Cresta e Duna aveva 11.486, 7.304 e 4.136 attraversamenti di spigoli alle tre distanze. Ora il conteggio è zero. Verifica anche che il modello di riferimento formi un unico insieme di parti in contatto con le fasce aperte, chiuse e a metà.
- `SOLO_MOVIMENTO=1 node prove/attacco-tavola.mjs` isola la seconda parte. Prima, 17 fotogrammi su 22 dell'aggancio del piede posteriore dopo la camminata avevano intersezioni a 30 Hz. Le verifiche coprono camminata dalla cabina, uscita dalla seggiovia, sgancio e rientro dalla spinta. Si provano regular e goofy a 30, 60 e 90 Hz per tutte le tavole. Sono 7.560 appoggi e 66 coppie di maglie in movimento controllate su Cresta e Duna. Picco della traiettoria provata di 2,677 m/s, nessun attraversamento rilevato.
- `node prove/appoggi-pista.mjs` misura 4.688 appoggi. Scarto verticale nullo e scarto laterale massimo di 1,343 mm. Passano anche `node prove/tavola.mjs` e `node prove/tavola-corpo.mjs`.

## Foto ripetibili

Lo script usa i file caricati dal server indicato. Eseguire due volte con la stessa risoluzione e con cartella e porta diverse per il prima e il dopo. La porta 5420 è un esempio.

```bash
PORTA=5420 CHROME=/percorso/chrome ANGOLO=swiftshader node prove/attacco-tavola-foto.mjs prove/uscite/attacchi-dopo t-cresta t-gomma t-marmotta t-larice t-lampo t-fiocco t-notturna
```

Per ogni tavola il foglio inquadra la pedana aperta, il retro dello spoiler, il cricchetto a 21 cm e lo scarpone allacciato. `FINE=1` e `FINE=2` permettono di provare i modelli meno costosi. La luce di studio è costante.

## Limiti

La prova geometrica usa lo scarpone reale senza la flessione della tibia. I 66 controlli ravvicinati campionano il movimento e non coprono ogni istante di ogni combinazione. La neve è simulata dal materiale. Sul Pixel 10 Pro XL servono ancora il confronto in movimento in piena luce e in ombra, la verifica dei riflessi sulle viti e della trama minuta, il cambio di dettaglio durante lo sgancio e la misura dei tempi di disegno con la folla. Da verificare dal vivo anche il rientro in pista con una spinta iniziata immediatamente dopo il viaggio.
