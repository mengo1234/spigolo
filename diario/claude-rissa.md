# Rissa

Ogni colpo arriva in un punto vero (17 punti) e il corpo reagisce secondo dove e da che parte. Prove: `reazione-punti`, `punti-corpo`, `reazione-guidata`, `rissa-risponde` (SU=metri: tu più in alto), `protetti-urti` in Node; `rissa-foglio` in studio; `rissa-partita` e `pugni` nel gioco.

Visto in studio: otto colpi dai due lati, voto 8. Visto in partita sul Mac (qualità alta): mandibola, naso, fegato, plesso, schiena, gamba, tu che le prendi; protetti davanti e accanto a una rissa mai toccati.

Difetti piccoli che restano:
- chi ti risponde: un colpo su venti entra 2 cm nella giacca, 4 se lui sta più in alto di te;
- in piedi non c'è ancora un colpo basso: alla gamba si arriva solo con chi è già a terra, o quando la mano la incontra.

Da fare, dall'incarico: scegliere se mirare alto, basso o di lato (tasti, pad, telefono); parare e schivare; chi hai davanti (ubriaco, pauroso, amici che separano); muri e cose prese in mano; suoni per punto.

## I Krampus

Pugni e palle di neve di chi gioca passano dalla porta `krampus:colpisci` (`alKrampus` in `src/pugni.js`, `nevica` in `src/granate.js`). Mira e affondo usano `mondo.krampusVicino(x, z, r)`, che aggiunge la trama; senza, vale il punto delle nocche per i pugni, e la palla passa oltre. Con un bambino, un allievo o un maestro entro un metro e mezzo il pugno non parte verso di loro. Prova: `node prove/krampus-mani.mjs`. Non ancora visto nel gioco: serve il villaggio.
