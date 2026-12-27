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

## Prova la scheda

Grafica → «Prova» (`src/prova-scheda.js`), solo in pista: col gioco fermo disegna la stessa vista a ogni livello, misura i millisecondi della scheda grafica e consiglia il livello più alto sotto 12,5 ms, cioè 60 al secondo con un quarto di margine per i posti affollati. Poi toglie una cosa alla volta (ombre, luci, bosco, risoluzione) e dice quanto pesa. Si ferma al primo livello oltre 40 ms: una scheda debole non deve aspettare. Alla fine, anche se la si lascia a metà, tutto torna com'era.

- «Copia il resoconto» mette negli appunti scheda, schermo e numeri. Non parte niente da solo.
- Estrema si prova prima con l'upscaling in qualità e poi piena.
- Sui PC che disegnano più fitto dello schermo (oltre 1,3 volte) la foto ha 2 campioni per punto invece di 4: a 1080p in Estrema sono circa 110 MB in meno.
- Debole: si misura una vista sola, quella dove ci si ferma. Nel resoconto non c'è quanto pesano gente e impianti.

Prove: `node prove/prova-scheda.mjs`, `PORTA=… node prove/prova-scheda-gioco.mjs [foto]`. Chiamate e triangoli per famiglia: `PORTA=… LIVELLI=estrema LUOGHI=0 node prove/costo-quadro.mjs 16`.

## Sagome: sedere e cosce

Il bacino era un pezzo a parte e pendeva come una scodella sopra le cosce. Ora la parte alta delle gambe segue la forma intera (`sullaForma` in `src/bacino-sagome.js`), la stoffa cade tesa dal gluteo a dietro la coscia, e gambe e bacino prendono la luce dalla stessa forma. Foglio: `prove/fogli/sedere-sagome.jpg`.
