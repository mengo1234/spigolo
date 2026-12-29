# Mascherine da sci su misura (ramo claude/spigolo-mascherine)

**Prima**: un modello solo per tutti, preso dal casco «monte». Sugli occhi buchi fino a 12,7 mm e naso dentro la maschera fino a 17,9 mm; sulla lana la lente sporgeva e la fascia dietro stava staccata.

**Adesso**
- `src/pelle.js`: una maglia qualunque diventa una tavola di raggi visti dal centro della testa. `src/pelle-teste.js`: la pelle delle due teste della gente, cotta da `strumenti/cuoci-pelle.mjs` (da rilanciare se cambiano le teste).
- `src/mascherine.js`: `pelleDi` (viso di una persona con la sua forma), `pelleMaglia` (testa modellata: chi gioca e i dialoghi, letta com'è in quel momento), `calza` (sposta la spugna), `Calzate` (lo stesso per le vasche a istanze: una riga di numeri a persona, i punti li sposta il programma, nessuna chiamata di disegno in più), `lana` e `premi` (il berretto e come si schiaccia).
- `src/caschi.js`: taglie piccola, media, larga, bimbo; nasello più libero; il bordo alto sale fino al casco; sulla lana la maschera segue la fronte del berretto e la fascia gira aderente fin sopra la nuca.
- Gente: `mascherina0…9`, una per ogni berretto (`berretto3m` è il berretto 3 schiacciato lì sotto), con modelli e colori diversi. Piste, corpi veri, chi gioca e dialoghi: stessa strada.
- Dopo una caduta la lente di chi gioca è bianca di neve dai bordi e si pulisce in una ventina di secondi (di più se fermo).

**Misure** (`node prove/mascherine-misure.mjs`: 8 tipi di persona, 6 modelli, 6 caschi più il bimbo, 10 berretti; ferma, testa girata con bocca aperta, che ride). Sugli occhi buco più grande 1,7 mm ed entra 1,9 mm (limite 2). Sulla lana buco 2,7 ed entra 2,9 (limite 3). `node prove/mascherine-vasche.mjs`: ognuno tiene la sua riga anche quando i posti si rimescolano.

**Non fatto**: il segno sulla pelle quando la togli. Va scritto nel disegno della pelle, in `persone-corpo.js`, che sta cambiando con claude/spigolo-figure.

## Coi personaggi nuovi (corpi di claude/spigolo-figure, su main dal 29 alle 18:02)
- I berretti ora si allargano sul cranio di chi li porta (`calzaLana`): la mascherina alzata e il berretto premuto si allargano con loro (`LANA_VERA` in persone.js, `testa` in corpi-pista.js). Quella sugli occhi no: resta sul naso.
- La misura veste le persone come nel gioco: col casco non c'è berretto, e la pelle sotto la lana si schiaccia (`orecchieSotto`). Col vestito sbagliato segnava buchi di 3,9 mm che nel gioco non ci sono.
- Rimisurato: occhi buco 1,4 mm, entra 1,8; lana buco 2,4, entra 2,1.
- Premendo il berretto gli strati si schiacciano tutti insieme (`premi`): prima cedeva solo il risvolto e sotto la fascia spuntavano macchie del colore del berretto (visto nello studio). Taglia bimbo larga come la media: restava un filo di pelle alla tempia.
- Su main cadono già da sole `berretti-misure` (norvegese largo 190 mm, il minimo è 190) e `capelli-berretti`: vengono dai berretti nuovi, non dalle mascherine.
- Bimbi: mascherina larga 1,04, e la fascia sale sul casco prima (`sale` in `taglio`): con la salita degli altri l'imbottitura della tempia le passava attraverso (visto nello studio, poi a raggi).
- A chi tiene `fermo-scena.js`: su main `cac5a6c6` la prova `refurtiva` è caduta una volta su due con «Cannot set properties of undefined (setting 'dopo')» (azione.js `azzera` ← fermo-scena.js `lascia`).
- `refurtiva` da noi è caduta una volta su tre in un altro modo: presa la mascherina a chi è steso, la persona esce dalla lotta prima che si prenda il casco.
- Giro finale (su `75575b02`): filo alla tempia chiuso, refurtiva passata due volte su due da noi e su main, tempo mediano 7,2 ms contro 7,1. Le chiamate di disegno del banco salgono da 113 a 141 perché ogni berretto ha la sua mascherina.
- Difettino rimasto: sui bimbi una scheggia nera sottile sulla fascia, accanto al gancio. È un pezzo della mascherina, c'era già prima più grande.
- Coi berretti rifatti su main (`2e2106c9`) la lana dà buco 2,4, entra 0,7. Il cappellino con la visiera (`berretto8`) dà 3,7: la prova lo stampa ma non lo conta, perché `orpelliDi` non gli mette mai la mascherina. Se un giorno la portasse, va rifatta lì.
