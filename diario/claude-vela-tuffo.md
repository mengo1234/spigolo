# La vela nello zaino e l'apertura nel tuffo

**Che cosa fa.** Il primo volo da un prato finito bene regala la vela, salvata nella partita (`record.parapendio = { vela, piegata }`). Nel tuffo, quando c'è aria sotto a sufficienza, arriva «Vela pronta: aprila!» e il tasto usa (E, il suo posto sul pad, il bottone sul telefono) la apre. Dopo l'atterraggio si raccoglie da fermi: solo allora si può riaprire.

**Come.** `src/parapendio-apre.js` ha i conti: 0,3 s di funi che si distendono, poi 1,3–1,8 s di frenata. `src/parapendio.js` aggiunge la fase `apre`: il corpo parte dall'assetto del tuffo e si raddrizza con la frenata, la camera passa da quella del tuffo a quella del volo. Sotto la quota che serve si tocca terra con la vela mezza chiusa e si cade per davvero.

**Misure (Node, `prove/vela-tuffo.mjs`).** A pancia, 34 m/s: servono 35 m, strappo 4,8 g. Di testa, 50–55 m/s: servono 77 m, strappo 5,7–5,9 g. Uguale a 30 e 60 fotogrammi, sci e tavola.

**Chi gioca col corpo** non ha un tasto: la vela si apre da sola all'ultimo momento utile.

**Ancora da vedere:** le strisce in partita (`prove/spigolo-vela-tuffo.mjs`). Va su main dopo `claude/spigolo-tuffo-volo`.

- 30 dicembre 2026, su main (`f1f5e5c2`, voto 8 della regia). Rivista in partita sui Mac col main `ad790ad8`: a pancia e di testa si apre e tiene, lo sciatore non diventa verde, nessun avviso della scheda grafica. Il giro prima era caduto per le immagini doppie, corrette da altri.
