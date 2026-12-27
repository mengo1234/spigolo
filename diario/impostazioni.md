# Impostazioni

Una schermata sola (`src/impostazioni.js`, `src/impostazioni.css`), dall'ingranaggio in copertina, da «Opzioni» nella cartina e dalla pausa. Dietro resta il gioco fermo, spostato nella parte libera: quello che si cambia si vede subito.

- **Upscaling spento in partenza.** Il vecchio `io.nitida` si butta: chi lo vuole lo accende. Misure: Prestazioni ×2, Bilanciato ×1,7, Qualità ×1,5, Nativo ×1 (solo bordi più puliti). I conti sono in `src/risoluzione.js`.
- **Risoluzione**: Automatica la decide il livello; una percentuale è quella dello schermo e non la tocca più nessuno, nemmeno la regolazione automatica.
- **Fotogrammi**: si propongono solo parti intere di quelli dello schermo (a 120 Hz: 24, 30, 40, 60, massimi), così il passo resta regolare. Il browser non lascia andare oltre lo schermo.
- **Ombre, luci, bosco, gente, neve, trame**: «Come la qualità», o i numeri di un altro livello (`GRUPPI` in `src/qualita.js`). Restano anche quando l'automatico sale o scende.
- **Suono**: quattro manopole in `src/suono.js` (`tutto`, `vocale`, `g`, `musica`). Chi suona una voce nuova la attacca a `suono.vocale`, la musica a `canaleMusica`.
- **Info**: tutti i crediti che stavano sotto «Entra», più quelli che erano solo nel LEGGIMI. Le licenze li chiedono: non si tolgono, si aggiungono.

Una riga nuova: nome, valori, quello di adesso, che cosa fare; se si salva in `io.opz` va anche in `DI_FABBRICA` e `AMMESSI`.

Prove: `node prove/impostazioni.mjs` (a tavolino), `PORTA=… node prove/impostazioni-gioco.mjs [foto]` (`VISTA=pc|piedi|traverso`, `PARTE=righe|resto`).
