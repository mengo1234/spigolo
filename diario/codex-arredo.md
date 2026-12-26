# Arredi alle piazzole

A oggetti: in [macchine.js](../src/macchine.js) solo un import e i due generatori degli oggetti, mantenendo le due stampe. La geometria si trova in [arredo-piazzole.js](../src/arredo-piazzole.js). [arredo-pista.js](../src/arredo-pista.js) usa già questi generatori per la serie delle panchine lungo la pista e per i cestini a valle e ai rifugi.

## Cosa ho cambiato

Ho confrontato il diario di Claude, le forme e le prove del banco. Le modifiche precedenti avevano già interessato motoslitta, akja, slitte, lance e webcam. Ho scelto la panchina e il cestino per gli appoggi poco convincenti e i particolari che mancavano da vicino.

- Panchina in larice con spalliera ad arco, due braccioli intagliati, traverso e saette, piatti di rinforzo e rivetti. La placca «BELVEDERE · AUSSICHT» poggia sulla seconda asse invece di rimanere sospesa di mezzo centimetro. Ho mantenuto i quattro listoni della seduta, i tre dello schienale, gli appoggi nella neve e i cumuli del gioco. La neve sui due braccioli è asimmetrica e quella sul dorso segue la curva.
- Cestino con doghe radiali in sette toni di legno, fondello chiuso, sacco ripiegato in rilievo, due attacchi ai cerchi di acciaio, perno del coperchio, maniglia con impugnatura in gomma, gonna metallica e calotta di neve. Resta la targhetta bilingue «RIFIUTI / ABFALL», fissata su una piastra curva. Il coperchio è fisso come prima.

## Misure

Il modello del banco è condiviso fra tutti gli esemplari della stessa serie. Resta una maglia per livello con il materiale del gioco e gli stessi spazi sull'atlante. Nessuna nuova immagine, trama scaricata o fase di aggiornamento a ogni fotogramma. Le distanze continuano a seguire la tabella di qualità.

|Modello|Vicino prima / dopo|Medio prima / dopo|Lontano prima / dopo|
|---|---:|---:|---:|
|Panchina|3654 / 3552|1404 / 948|660 / 600|
|Cestino|2160 / 3386|1212 / 998|546 / 537|

Il cestino costa 1226 triangoli in più da vicino, soprattutto per le pieghe sul bordo del sacco e la ferramenta. Il profilo medio semplifica le pieghe e i fissaggi.

## Controlli

`node prove/arredo-piazzole.mjs` misura gli ingombri, i punti di contatto, le aperture e i materiali a tre distanze. Verifica che il mondo usi i due modelli con gli stessi ostacoli sul pendio. Prova svolta anche sulle forme isolate in quattro viste per oggetto con rasterizzazione software. Per i confronti WebGL usare le medesime inquadrature nelle due copie, con il server di ciascuna e Chrome in sequenza.

```sh
L=760 A=530 PORTA=5420 node prove/oggetti.mjs banco prove/uscite/panchina.jpg macchine:panchina '32,1.94,.56,.58,41|-49,.82,.648,.34,38,-.55,0|144,2.1,.55,.49,38|19,1.05,.82,.16,39,0,-.26'
L=760 A=530 PORTA=5420 node prove/oggetti.mjs banco prove/uscite/cestino.jpg macchine:cestino '22,1.85,.64,.31,42|-48,1.62,.65,.36,48|13,.73,.886,.19,40|125,1.09,.92,.78,40'
```

Da verificare su Pixel il passaggio fra dettagli vicini e medi attorno ai rifugi, la leggibilità delle due targhette e la fluidità quando si arriva a valle durante una gara.
