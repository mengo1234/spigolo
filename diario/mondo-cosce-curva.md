# Cosce e ginocchia in curva

Ramo codex/mondo-cosce-curva da 8c3e85d3, main già incluso. Preflight iniziale e finale su novità, PR, sovrapposizioni e rami Claude. Foto di riferimento Mac 52464832738, retro 90 e lati 45 e 135 della 43. L'apertura era a punta e il profilo conservava quasi lo stesso spessore fino alla rotula.

## Interfaccia con Pascal

Unico sorgente di gioco modificato src/pantaloni-sagome.js. Conservati fiancoLeggero, calotta, primi due anelli, UV, indici, livelli e orli. Solo nel vicino con sci, a costruzione della posa, il carico governa il profilo alle quote .34–.61. Il tessuto avanza sul quadricipite e si raccoglie dietro la rotula. L'interno si apre su tre anelli .22, .34 e .41 dopo la proiezione sulla forma. Inclinando il busto di lato l'apertura sfuma con lo stesso intervallo del fianco. Senza questa precauzione una sonda della cintura perdeva l'appoggio sulla taglia 5, posa 18. Nessun aggiornamento per fotogramma, nessun intervento su shader o scheletro. 312 triangoli per gamba vicina.

## Misure

Sulla 43 nel fotogramma 90 i diametri antero-posteriori alle quote .34, .50, .55 passano da 210, 216, 207 a 215, 203, 199 mm. In proiezione stimata sulla camera posteriore, le aperture fra le gambe alle righe 368, 372, 378, 385, 395 passano da 8, 13, 20, 29, 40 a 12, 16, 22, 32, 47 pixel. Stessi risultati arrotondati inserendo il fianco fc079d02 in memoria su entrambe le versioni. È una stima del contorno con abbassamento della 43 approssimato. Serve ancora il confronto in gioco sulle tre viste e in movimento, in particolare sul cambio di livello e sul bordo alla radice delle gambe.

## Prove Node 24 in serie

- node prove/mondo-cosce-curva.mjs
- node prove/mondo-cosce-curva.mjs --pascal
- node prove/mondo-modelli.mjs
- node prove/pantaloni-sagome.mjs
- node prove/mondo-profilo-leggero.mjs
- node prove/mondo-bacino-43.mjs
- node prove/mondo-bacino-curva.mjs
- node prove/mondo-orli.mjs --passaggi --fitto

Passate. Escursione da 0 a 120 gradi verificata anche in memoria con sci espliciti sul campione sintetico. 180.320 facce, zero rovesci, nessuno dei 9.240 punti del fondo fuori dalla cuffia. Rotula minima 77, 73 e 66 mm. Nessun browser, Mac, workflow o voto.

## Prove storiche in un commit separato

Le versioni precedenti di mondo-incroci e mondo-fianco-leggero vincolavano anche le cosce e le ginocchia alla perfetta identità numerica con i tagli storici. Fallivano dopo 1722220f sui vertici modificati. Ho mantenuto i confronti di identità isolando il taglio di 8c3e85d3 a parità di fianco corrente. Verifico in aggiunta direttamente il nuovo taglio, le parti immutate, gli anelli interessati, i limiti di spostamento e la copertura della cintura. Nessuna soglia numerica allentata.

- node prove/mondo-fianco-leggero.mjs
- node --max-old-space-size=320 prove/mondo-orlo-seduta.mjs

Superate, inclusi i 528 casi di mondo-incroci sul taglio nuovo senza intersezioni statiche fra orlo e pantaloni. Le transizioni diagnostiche di seduta sulla tavola conservano gli incroci preesistenti. Il ramo dell'orlo 303c8c44 ha toccato anche mondo-incroci. Conservare entrambi i confronti nella fusione.
