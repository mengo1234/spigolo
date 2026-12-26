# Papaline e cappucci

I cinque berretti di maglia seguono un profilo più arrotondato sui lati della calotta. I punti di diminuzione formano spicchi in cima. Il risvolto ha una curva continua al posto dei cambi netti di spessore e si stringe alla tempia. Le etichette riprendono tre ricami della sartoria di Spigolo. Il cappuccio alzato segue un soffietto più largo sotto l'orecchio con riprese sulla nuca e una piega sopra la fronte.

`src/copricapi.js` e `src/berretti.js` condividono la stessa trama di lana fra giocatore, dialoghi e folla. Per i dialoghi il livello dipende dalla qualità del corpo e dalla distanza. Le trecce lunghe si vedono fino a 30 m. In `src/guardaroba.js` il pompon del giocatore è una copia del gruppo con geometrie e materiali condivisi, pronta per l'oscillazione indipendente. L'attacco e le radici delle due nappe sono in coordinate locali.

`node prove/berretti-misure.mjs` controlla sagome, vertici, costi, 14 varianti, 171 punti di cucitura e 80 passaggi di dettaglio. Margine alla testa di almeno 2,8 mm sui campioni. Su Pixel verificare il primo caricamento dei dialoghi e lo stacco da vicino a lontano. Resta da controllare il contatto fra cappuccio alzato e spalla in forte rotazione.

A persone: in src/volti.js il cappello dei dialoghi usa il livello del corpo e passa alla sagoma lontana. In prove/facce.html la sala di posa seleziona Ultra.
