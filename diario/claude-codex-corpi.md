# Corpi e vestiti: il lavoro di Codex portato avanti

Ramo `claude/spigolo-figure`. Facce e capelli sono di un'altra chat; tute, sci e scarponi pure.

## Che cosa c'era nei rami di Codex

| Esito | Rami |
| --- | --- |
| Finito, su main | pantaloni-vicini, giacca-in-pista, spirale, pieghe-rifugi, mani-tavola (la parte del gioco), labbra-rilievo, posa-polso, raccordo-piantata-2, pantalone-spinta-film, sostegno-puntali, mondo-locale (alberi) |
| Era già dentro altri | incroci, rinforzo, muffole, fodera-vicina, ascella, cavo, nocche-leggere, abiti-npc, ghetta-vicina |
| Superato | fianco-leggero, colpo-rilascio |
| Solo prove o studio | invio-oggetti, braccia-seduta (ora agganciata al gioco), costo-piega, perno-bimbo, ik43 |
| A metà, completato | giacca-dos-43 |

Su main: abiti e corpi `bee812d7`, alberi `33f59caf`, volto guanti e piantata `debf1e20`, protagonista `212d049d`.

## Che cosa ho cambiato

- **Spalla** (`src/spalla-gente.js`): a braccio alto il lato di sopra gira prima e si appiattisce, così non resta la tacca vicino al collo. `prove/giro-spalla.mjs` ripete gli stessi conti: vanno cambiati insieme.
- **Gomito**: la punta è più stretta e più sporgente, la manica piegata non sembra un tubo.
- **Fascia** (`src/berretti.js` e `pressioneLana` in `src/filamenti.js`, da cambiare insieme): bordo di sopra quasi in piano, quello di sotto scende sull'orecchio.
- **Figure** (`src/figure-forme.js`, `src/persone-corpo.js`): profilo tondo e continuo con la coscia, stoffa che cade, corporature e stature diverse. I minori non hanno nessuna forma da adulto: lo garantisce `prove/figure-misure.mjs` su 600 minori.
- **Cambio presa**: era rossa anche su main. La punta del bastone correva a 7,7 m/s mentre l'avambraccio le passava accanto e la torsione finiva nel braccio. Ora 6,2 m/s, e nella conduzione il busto sta a 32 gradi e non a 36. La spinta a 30 fotogrammi resta appena sotto il limite (59,94 su 60).
- **Tavola**: chi stringe gli attacchi da seduto porta le mani alla cinghia (`accompagnaMani` in `src/braccia-seduta.js`).

## Prove

Verdi: cambio-presa, figure-misure (0 fuori su 48000), vestiti-pose, figure-cappelli, figure-giunture, gente-viva, mani-cinghia, guanti-sagome, figure-lontane, mondo-npc, mondo-orli, mondo-vestiti-famiglia.

Rosse anche senza le mie modifiche: misure-sagome (0,715 su main, 0,710 qui, limite 0,45), snodi-folla. `mondo-postura-sagome` ha un elenco di pose già vecchio su main; io ne aggiungo due, le conduzioni 15 e 16.

## Dove i lavori si toccano

- `vestiti-tesi.js` e `spalla-gente.js`: prima la stoffa tesa sotto l'ascella, poi la spalla.
- `src/ordine-triangoli.js`: fluidità e spirale.
- `src/anima.js`: postura e spinta.

## Resta aperto

- Puntali che scivolano da 51 a 134 mm in alcune spinte.
- Entrata del braccio sulla tavola; ginocchia che si invertono nelle pose 8, 11 e 21; la taglia 6 è al limite.
- Piede degli alberi non guardato; un avviso della scheda grafica sul volto.
