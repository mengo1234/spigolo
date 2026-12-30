# Rissa

Ogni colpo arriva in un punto vero (17 punti) e il corpo reagisce secondo dove e da che parte. Prove: `reazione-punti`, `punti-corpo`, `reazione-guidata`, `rissa-risponde` (SU=metri: tu più in alto), `protetti-urti` in Node; `rissa-foglio` in studio; `rissa-partita` e `pugni` nel gioco.

Visto in studio: otto colpi dai due lati, voto 8. Visto in partita sul Mac (qualità alta): mandibola, naso, fegato, plesso, schiena, gamba, tu che le prendi; protetti davanti e accanto a una rissa mai toccati.

Difetti piccoli che restano:
- chi ti risponde: un colpo su venti entra 2 cm nella giacca, 4 se lui sta più in alto di te;
- in piedi non c'è ancora un colpo basso: alla gamba si arriva solo con chi è già a terra, o quando la mano la incontra.

Da fare, dall'incarico: scegliere se mirare alto, basso o di lato (tasti, pad, telefono); parare e schivare; chi hai davanti (ubriaco, pauroso, amici che separano); muri e cose prese in mano; suoni per punto.

## I Krampus

Pugni e palle di neve di chi gioca passano dalla porta `krampus:colpisci` (`alKrampus` in `src/pugni.js`, `nevica` in `src/granate.js`). Mira e affondo usano `mondo.krampusVicino(x, z, r)`, che aggiunge la trama; senza, vale il punto delle nocche per i pugni, e la palla passa oltre. Con un bambino, un allievo o un maestro entro un metro e mezzo il pugno non parte verso di loro. Prova: `node prove/krampus-mani.mjs`. Non ancora visto nel gioco: serve il villaggio.

## Dove miri, e le difese

Il pugno va dove guardi (`scelta` in `src/difesa.js`): in alto la testa, in basso il corpo, ai piedi un calcio alla gamba; la levetta di lato sceglie il gancio da quella mano. Guardando dritto varia da solo. Visto in partita sul Mac, coi tasti del pad. Prove: `difesa`, `difesa-comandi` (i comandi veri a confronto con main).

Guardia, parata e schivata sono accese, solo in una lite: «mira» senza arma alza la guardia, il salto con la guardia su schiva. Contro la guardia chi mena sta 17 cm più indietro e il pugno si ferma sulle braccia (prima, in foto, le teste si toccavano). Viste in partita sul Mac (d63c067c): sei parate su sei, sei parate all'ultimo su sei, la schivata esce di 73 cm.

Il piede che scivolava (5 e 9 cm in due giri sul Mac): nell'affondo il piede già a terra seguiva l'altro che cadeva. Ora resta dove si è posato (`piedi` in `src/colpi.js`, prova `piedi-affondo`). Resta da capire perché dal 30 dicembre al primo giro di `pugni.mjs` non c'è nessuno davanti; gli altri giri vanno.

## I suoni delle botte

`src/botte-suoni.js`: ogni punto toccato ha la sua voce. Osso (mandibola, tempia e nuca senza casco, ginocchio, stinco), naso, casco (tempia e nuca se ce l'ha ancora in testa), pancia (plesso, fegato, gola), giacca (petto, spalla, schiena, fianco, coscia), braccia (guardia, braccio, mano). Sintesi nostra, quattro versioni l'una, mai la stessa due volte di fila; più forte è più chiaro, da lontano resta il tonfo. Si passa sempre da `lotta.suoni(punto, forza, chi)`. Prova: `botte-suoni` (`SCRIVI=cartella` li salva per ascoltarli). Misurati a calcolo, non ancora ascoltati in partita.
