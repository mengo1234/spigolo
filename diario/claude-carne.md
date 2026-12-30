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
- **Visto in partita sul Mac** (giro 52653922466, c9efea50): cervo e lepre si raccolgono, lo zaino mostra i pacchi, i conti con l'oste tornano (42 monete per due pezzi di cervo). Le foto dell'oste erano nere.
- **Schermo nero entrando al rifugio da lontano:** `metti()` in `src/locanda.js` leggeva la quota del banco (`visto`) prima che `sposta()` la calcolasse, e l'affondo diventava NaN. Arrivando con gli sci il banco è già a posto; da lontano (la prova, e chi si risveglia dopo essere svenuto) no. Prova: `node prove/locanda-lontana.mjs`, rossa col codice di prima.
- **Lo scatto della prima raccolta:** pacco e coltello si costruiscono a passi (`prepara()` in `src/cibi.js`, `passo()` in `src/carne-raccolta.js`) da quando un animale è colpito. Stessa forma, byte per byte.
- I modelli di `src/carne-fresca.js` (su main) non sono in uso: i loro passi durano da 60 a oltre 1200 ms su questo PC carico. Vanno spezzati prima di metterli in partita.
- Fuga e branco sul main di oggi (PC, 30 dicembre): due rosse, non confrontate col main di prima perché tolte dalla fila dalla regia. Una lepre su quattro passa sulla pista (0,125); il branco non arriva al gracchio -1439,1455, 1 posto su 28.
- **Seconda partita sul Mac** (giro 52657420312, f8c9e58d), quattro casi verdi: ora l'oste si vede, il passo più lungo di preparazione è 13,4 ms (prima uno scatto di 24,7), 42 monete per due pezzi.
- **Da sistemare, visti nelle foto:** sulla lepre le mani restano sopra il corpo senza toccarlo (`comincia()` e `posa()` in `src/carne-raccolta.js`: distanza e altezza vanno misurate sugli animali piccoli); nella vendita l'oste non era ancora dietro al banco, è comparso circa tre secondi dopo l'inizio del piatto. La prova entra da lontano e accelera il tempo: non è dimostrato che succeda anche arrivando con gli sci.
- **Mani a contatto:** `palpa()` in `src/carne-raccolta.js` cerca due punti veri della pelle, `posa()` si accuccia di più se l'animale è basso. `node prove/carne-mani.mjs`: sei specie per tre posizioni, mani entro 5,5 cm dalla pelle (prima fino a 24 sulla lepre e sulla marmotta).
- **Oste tardi:** la causa (chi serve si prepara dopo boschi e rocce) la corregge la chat schermo nel ramo `spigolo-braccia` (81a663af, 33017c67, 1c0a7f54) e la porta lei su main; qui non c'è. Qui `src/locanda.js` posa i pacchi solo quando dietro al banco c'è qualcuno, al massimo dopo cinque secondi.
- **Fuga e branco, confronto su Linux (giro 52672539467):** le due rosse non sono nuove. Main prima degli animali colpiti (5f6b9c84): lepre sulla pista 2 volte su 4, branco che manca il posto `gracchio -1439 1455` su 28. Main dopo (3f085e08): lepre 1 su 4, lo stesso posto. Non si rilanciano.
- **Terzo giro Mac (52672691044):** lepre a posto, mani a contatto. Due difetti: col cervo sono partiti gli sci; durante la vendita dietro al banco non si vede nessuno, anche se `oste.vicino` dice sì. Scatto di 58,8 ms in un passo della preparazione del pacco.
- **Corretto dopo, non ancora visto in partita:** la carne offerta resta offerta fino a 3 m e vince sugli sci sotto i piedi (caso nuovo in `prove/carne-sci.mjs`); la vendita aspetta `oste.visibile` quando arriva con il ramo di schermo (9f0c2868), fino ad allora `vicino`; lo spago del pacco si fa a pezzi più piccoli, forma identica.
- **Schermo nero al risveglio:** su main da solo, 3c91ed65.
