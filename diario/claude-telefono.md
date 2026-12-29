# Il telefono di Bomba (ramo `claude/spigolo-telefono`)

Un oggetto solo al posto dei menu sparsi: Bomba lo tira fuori, ci guarda dentro, lo rimette in tasca.

## Che cosa c'era di confuso o doppio
| Oggi | Perché confonde | Che cosa succede |
|---|---|---|
| La cartina a tutto schermo | fa cinque mestieri: mappa, viaggi, missioni, sfida del giorno e menu del gioco | tolta: la mappa diventa un'app |
| Quattro file di posti da scorrere (`#partenze`) | tutte insieme, senza vedere dove sono; un tocco sbagliato ti porta via | una linguetta per volta, il posto si accende sulla mappa e parti con «Portami lì» |
| Cambia, Opzioni, Esci sotto la cartina | gli stessi tre stanno anche nella pausa, con altri nomi (Cambia, Impostazioni, Termina) | restano solo nella pausa, che prende anche «Tu» e «Scuola sci» |
| Il tasto `#menu` | faceva la stessa cosa della mappa piccola ed era nascosto in tutte e due le modalità | tolto |
| La striscia della sfida sopra la mappa | copriva la mappa; la stessa sfida è già in copertina e nella pagina «Tu» | va nella prima schermata del telefono |
| I tasti della storia (`palco.tasti`) | dicono il titolo della missione, non chi ti cerca e perché | diventano messaggi: chi ti scrive, che cosa puoi rispondere, dove andare |
| La chiamata alla radio che ti invita | se in quel momento guardi altrove è persa | la radio resta voce; l'invito resta scritto nei messaggi |
| La foto del camoscio | compare tre secondi e sparisce | resta nell'album |
| Il tempo che fa | si vedeva solo guardando il cielo | app Meteo, con gradi, vento e impianti |

`foto-ricordo.js` è la posa di chi si fa una foto in pista e `telefono-vicino.js` è il modello che ha in mano: non sono doppioni, restano. `turno.js` resta l'unica porta degli avvisi: anche «nuovo messaggio» passa di lì.

## Le regole
- **Freddo:** la batteria scende, più in fretta sotto zero e con il telefono in mano. Al chiuso si ricarica. Sotto il 15% va in risparmio: niente foto né meteo nuovo, ma cartina e messaggi restano sempre. Non ti lascia mai bloccato.
- **Campo:** forte vicino alle stazioni e in seggiovia, niente in fondo al bosco. I messaggi arrivano quando ne esci e le tue risposte partono allora. Il meteo dice a che ora è stato letto. La cartina funziona sempre.
- **Un posto solo per viaggiare:** la mappa. Le altre app ci portano, non la copiano.
- **Il gioco si ferma** finché il telefono è fuori, come con la cartina.

## Agganci chiesti
**A trama:** i testi sono in `src/telefono-messaggi.js`, da concordare. Chi scrive, quando e che cosa si può rispondere.

**A Codex locale (la mano):** `S.d.telefono` va da 0 a 1 mentre lo tira fuori e torna a 0. Il gioco aspetta 0,45 secondi prima di fermarsi, così il gesto si vede. Fatto sul filo: `vivo.su('telefono', ({ fuori }) => …)`. Proposta: il guanto destro si sfila coi denti fra 0 e 0,4; il telefono di `telefono-vicino.js` (`telefono()`) sta nella mano nuda da 0,4 in poi, vetro verso il viso; al ritorno il contrario. Senza questo pezzo il telefono si vede solo a schermo.
