# Case nel ceppo sul Sentiero degli Gnomi

Base `e119ab7` con `origin/main` già integrato. Le tre case sono elementi di fantasia del percorso segreto.

A in-giro: in [bosco-segreto.js](../src/bosco-segreto.js) ho mantenuto le tre posizioni, le rotazioni di avvicinamento, le scale, i raggi degli ostacoli e la lanterna originale. L'assemblaggio ora usa [casette-gnomi.js](../src/casette-gnomi.js). Nessuna modifica ad alberi, movimento degli abitanti, premi, collisioni o logica del percorso.

## Forme

Il ceppo ha radici che scendono nella neve, doghe di corteccia irregolari, una porticina ad arco e tre finestre ricavate nello spessore del legno. Il piano delle tavole sta 13 cm dietro la faccia delle modanature. Cerniere, pomolo, soglia e davanzali hanno un profilo proprio. La luce ambrata delle aperture usa il gradiente di Claude e il foglio comune delle lanterne. La neve sul tetto a fungo ha un orlo irregolare che lascia a vista la fascia rossa e le lamelle sotto la gronda.

| Progressiva | Scala | Casa | Segno distintivo |
|---|---:|---|---|
| 106 m | 1 | Stella | Porta rossa, stella nel vetro, funghi innevati accanto al gradino |
| 182 m | 1,15 | Luna | Porta blu, falce di luna, legna accatastata e camino sull'altro lato |
| 310 m | 0,95 | Abete | Porta verde, abete intagliato e sci in legno sotto la finestra |

## Misure

`node prove/gnomi.mjs` controlla nove geometrie, aree e normali dei triangoli, ingombro rispetto alla collisione, neve in sommità, vani liberi, profondità di telai e battente, appoggio del gradino e visibilità dei livelli a 2, 8, 40 e di nuovo 2 m. Prova superata sui quattro profili di qualità.

| Triangoli del ceppo | Lontano | Vicino, leggera e media | Vicino, alta e ultra |
|---|---:|---:|---:|
| Stella | 2.304 | 5.978 | 9.217 |
| Luna | 2.394 | 6.030 | 9.207 |
| Abete | 2.245 | 5.763 | 8.870 |

Ogni casa aggiunge una sola maglia visibile con il materiale comune. La lanterna e gli otto triangoli dei vetri restano nei gruppi esistenti del percorso, esclusi dai conteggi della tabella. La distanza di cambio è 8, 12, 17 o 24 metri secondo il profilo attivo, con isteresi del 9%. La densità della geometria vicina è scelta alla costruzione del sentiero. Cambiando qualità durante una partita si aggiorna la distanza, la densità si aggiorna al caricamento successivo.

## Confronti ripetibili

Eseguire lo stesso [studio](../prove/gnomi-studio.mjs) dalla copia aggiornata, una sessione alla volta. Indicare il percorso di Chrome in `CHROME`. Nel primo giro puntare al server della copia precedente, nel secondo a quella nuova.

```sh
PORTA=5420 node prove/gnomi-studio.mjs prove/uscite/gnomi-prima ultra
PORTA=5421 node prove/gnomi-studio.mjs prove/uscite/gnomi-dopo ultra
```

Lo studio chiama `creaBosco` in entrambe le versioni e isola la casa prescelta sul piano di neve della sala di prova. Salva cinque JPEG per variante. A 2 m la mira è la porta, a 8 e 40 m il centro della casa. Le altre inquadrature sono la finestra in tre quarti e il tetto da sopra.

Ho controllato le forme dei solidi con una proiezione software locale. La resa WebGL dei vetri e delle ombre è da verificare sulle foto accodate. In gioco verificare la soglia sulla pendenza reale e il cambio di dettaglio in discesa su Pixel. Non ho avviato browser, server o sessioni su telefono.
