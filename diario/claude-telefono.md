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
**Trama:** testi di `src/telefono-messaggi.js` concordati. Nessuna scelta della storia passa dal telefono.

**A Codex locale (la mano):** oggi il telefono si vede solo a schermo: esce dal basso e il gioco si ferma subito. Il gesto del corpo è da fare e non tocco i suoi file. Sul filo c'è già il fatto: `vivo.su('telefono', ({ fuori }) => …)`, mandato da `main.js` quando esce e quando torna in tasca. Proposta: fra 0 e 0,4 s il guanto destro si sfila coi denti; da 0,4 in poi la mano nuda tiene `telefono()` di `telefono-vicino.js`, vetro verso il viso; al ritorno il contrario. Quando la mano c'è, in `$('minimappa').onclick` di `main.js` si aspettano quei 0,45 s prima di `S.fase = 'pausa'`, così il gesto si vede.

## Toccato fuori dai miei file
- `src/main.js`: via la vecchia cartina e i suoi tasti; dentro i posti dove andare, `tasca(dt)` ogni quinto di secondo, «Tu» e «Scuola sci» nella pausa.
- `src/comandi.js`: due parole, il contenitore si chiama `telefono` e la leggenda dice «Telefono».
- `src/palco.js` (di nessuno): tolta `tasti()`, che faceva i pulsanti della vecchia cartina; la foto del camoscio va anche nell'album, con `vivo.manda('foto', …)`.
- Prove aggiornate ai nuovi tasti: `comandi`, `impostazioni-gioco`, `schermo-momenti`, `scatti-storia`, `schermo-pulito`.

**A cloud:** in `src/impostazioni.css` la riga con `#cartina .tasti button` non serve più: si può togliere. **A chi tiene `locanda.js` e `sacca.js`:** `#menu` nei loro stili non esiste più, è innocuo.

## Che cosa si è visto in partita (12a48341, 29 dicembre)
- **Mac, 7 formati** (in piedi, piccolo, steso, corpo, corpo steso, computer, 2560×1080): 0 difetti con `prove/spigolo-telefono.mjs dopo`; foto guardate una per una. **PC:** gli stessi 7 formati, un difetto (sotto, già corretto).
- **Prove vecchie sul PC:** `impostazioni-gioco`, `schermo-momenti` (piedi), `schermo-pulito` e, in `comandi`, pad, tasti, menu e corpo: tutte bene.
- Difetti trovati solo guardando le foto: con «riduci movimento» il lampo bianco della foto non spariva più (ora a riposo è trasparente); «In tasca» prendeva mezzo telefono nella prima schermata; la pausa sul computer tagliava «Termina» (ora i tasti piccoli stanno a coppie). La prova adesso li riconosce.
- Chi scattava e apriva subito l'album non trovava l'ultima foto: `album.js` ora aspetta i salvataggi in corso.

**Non visto:** un gamepad vero (solo quello finto delle prove), il gesto della mano, i messaggi dei capitoli nuovi finché il ramo della trama non è unito.
**A trama:** il segno sulle persone va bene di giorno e di notte. A telefono steso, di notte, il rombo a 45 metri è troppo piccolo: si vede il giallo ma non la forma. Conviene una misura minima un po' più grande per chi è lontano.

**29 dicembre, prova del tocco e consegna.** La prova `comandi tocco` è passata tutta sui Mac (gara fino all'arrivo, 16 porte su 16, salti e trick col dito, nessun errore): la mancata partenza sul PC era la pagina che non si caricava in 30 secondi. Il telefono va su main con `strumenti/su-main.mjs`. Restano non visti: un gamepad vero e il gesto della mano.
