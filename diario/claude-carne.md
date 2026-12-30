# Carne fresca (ramo claude/spigolo-carne)

Chiesto da Fabio: gli animali danno carne da vendere ai rifugi, di più o di meno secondo la specie.

- `src/selvaggina.js`: l'elenco unico (pezzi, chili, valore), resa secondo i colpi, freschezza, gusti e posti degli osti, frasi. Una specie nuova (pernice, forcello) è già nell'elenco; chi sta in `MAI` non dà carne mai.
- `src/carne-raccolta.js`: offerta a piedi accanto a un animale fermo, gesto col coltello, pacco, sequestro. Un pacco per volta; lepre, marmotta e uccelli si portano via interi. Sangue spento: niente coltello.
- `src/cibi.js`: modelli `pacco` e `selvaggina`. Se la chat oggetti fa un pacco suo basta cambiare `FATTI.pacco`.
- La carne sta in `io.vita.carne`, gli osti in `io.vita.osti`. Occupa gli stessi quattro posti delle merende.
- Prove: `node prove/selvaggina.mjs` e `node prove/carne-sci.mjs` (senza browser), `prove/spigolo-carne.mjs` (in partita).
- Da fare dopo: la voce dell'oste incisa per le frasi di `commento()`; ora le dice il testo.
- `prove/ascolta-a-piedi.mjs` è rossa anche su main (velocità della testa 484 contro 190): non dipende da qui.

## 30 dicembre 2026
- Giro Mac 52620619906 in partita: nessun animale a terra proponeva la raccolta, e zaino e oste non si aprivano. **Causa della raccolta:** gli sci appena tolti restano a un passo e «Rimettili» vinceva sempre; ora vince l'animale che si guarda (`offerta()` in `src/carne-raccolta.js`, prova `node prove/carne-sci.mjs`). Zaino e oste: ipotesi non dimostrata, un dialogo della storia aperto durante la prova; ora la prova parte da una partita vera con la storia chiusa.
- Pacco di carta rifatto (`pacco` in `src/cibi.js`), visto nello studio. `prove/cibi-foto.mjs` fotografa le cose da mangiare senza aprire il gioco.
- **In arrivo dalla chat degli oggetti** (`src/carne-fresca.js`, ramo `claude/spigolo-cibi`, non ancora su main): `paccoCarne(grande)` (origine al centro della base), `taglioCarne(0|1|2)`, `coltelloCaccia()` con `o.apri(0–1)` (origine al centro del manico, lama verso +y, filo verso +z). Ognuno ha `o.livello(0|1)`; si costruiscono a passi con `for (const _ of preparaCarne())`; le geometrie sono condivise, quindi niente dispose. Quando scrivono che è su main si mettono al posto del pacco e del coltello di `src/carne-raccolta.js` (il nostro coltello ha la lama verso −z: va girato).
