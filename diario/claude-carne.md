# Carne fresca (ramo claude/spigolo-carne)

Chiesto da Fabio: gli animali danno carne da vendere ai rifugi, di più o di meno secondo la specie.

- `src/selvaggina.js`: l'elenco unico (pezzi, chili, valore), resa secondo i colpi, freschezza, gusti e posti degli osti, frasi. Una specie nuova (pernice, forcello) è già nell'elenco; chi sta in `MAI` non dà carne mai.
- `src/carne-raccolta.js`: offerta a piedi accanto a un animale fermo, gesto col coltello, pacco, sequestro. Un pacco per volta; lepre, marmotta e uccelli si portano via interi. Sangue spento: niente coltello.
- `src/cibi.js`: modelli `pacco` e `selvaggina`. Se la chat oggetti fa un pacco suo basta cambiare `FATTI.pacco`.
- La carne sta in `io.vita.carne`, gli osti in `io.vita.osti`. Occupa gli stessi quattro posti delle merende.
- Prove: `node prove/carne-fresca.mjs` (senza browser), `prove/spigolo-carne.mjs` (in partita).
- Da fare dopo: la voce dell'oste incisa per le frasi di `commento()`; ora le dice il testo.
- `prove/ascolta-a-piedi.mjs` è rossa anche su main (velocità della testa 484 contro 190): non dipende da qui.
