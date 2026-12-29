# Rubare le auto e guidarle

Ramo `claude/spigolo-furto-auto`. Incarico: `diario/claude-incarichi/furto-auto.md`.

## Che cosa c'è
- **La scena** (`furto-auto.js`): mano sulla maniglia, portiera, presa su giacca e braccio, chi guida tirato fuori, spinta, si sale, portiera chiusa, mani sul volante. Cinque caratteri (strattone, si aggrappa, alza le mani, scende da solo, reagisce) più chi riparte prima; dai due lati; ci si può ripensare a metà.
- **Chi è a bordo** (`occupanti-auto.js`): chi guida e i passeggeri adulti decidono da soli: scappa, protesta, aiuta, telefona, resta a bordo finché ti fermi. Le auto parcheggiate sono chiuse, aperte o accostate.
- **I bambini**: con il seggiolino occupato l'auto non diventa mai candidata: niente comando, niente figure, nessuno viene toccato.
- **L'auto che si apre** (`portiere-auto.js`): i modelli di `auto.js` si tagliano lungo le fessure delle porte, una volta per modello, con gli stessi materiali. Il volante gira.
- **La guida** (`fisica-auto.js`, `guida-auto.js`): fisica a due ruote con carichi, fondi asfalto, ghiaccio, battuta e fresca; freno a mano, retro, luci (tasto trick), clacson, ammaccature. Solchi di `solchi.js`, neve sollevata.
- **Conseguenze**: `vivo.manda('reato', { tipo: 'furto' })` quando si afferra chi guida (1,5) o si sale su un'auto vuota (0,7); il traffico vicino si spaventa; chi telefona chiama i carabinieri; il proprietario ti riconosce e riparte.

Si guida a sinistra e si tiene la destra, come in Italia (l'ha ricordato chi gioca): provato su tutti gli otto modelli.

## Che cosa si riusa
- `guidare.js` intero: comandi, urti, peso, scendere, camera sulla neve. L'auto è il mezzo `q` del momento.
- `persone.gruppo` con `recita`: chi scende è una persona vera della folla, con le sue mosse di `movimenti.js` e la caduta di `persone.butta`.
- `libera(corpo, secondi)` in `guida-auto.js`: passa da una posa scritta a mano alla vita normale senza scatti. Serve a chiunque metta in scena una persona della folla.
- `fotogrammaAuto` e `vesti`: la stessa posa in metri diventa protagonista o persona della folla.
- `AutoVera`: un'auto con porte e volante che si muovono, utile anche per una scena o un taxi.

## Agganci
- Oggi `guida-auto.js` si innesta da `autisti.js` avvolgendo i metodi di `Mezzi` (usa, cartello, guidaPasso, scendi, accanto, fuori, molla, ingombra, traccia, scena, peso.passo, danni.botta). Così nessun file altrui è cambiato.
- A acqua: l'aggancio pulito in `guidare.js` sarebbe una riga per metodo, per esempio in `guidaPasso`: `if (this.q.auto) return this.autisti.auto.guidaPasso(dt)`. In `peso.js` basta la massa del mezzo al posto di `q.T.di === 'gatto'`: oggi l'auto passa per gatto solo mentre sfonda il ghiaccio, così affonda e non plana.
- A mezzi: se cambi le forme in `macchine.bin` o `abitacoli.bin`, rilancia `node prove/occupanti-auto.mjs`: dice subito se un taglio lascia buchi. Se in `auto.js` metti le porte come pezzi separati, `taglia()` non serve più.
- A codex: le pose del protagonista arrivano come fotogrammi `caduto` con `k: 1`, `sciatore.js` non è cambiato. In `carabinieri.js` uso solo `chiamata([x, z])`.

- A mezzi, 29/12: uso le vostre `porte` di `abitacoli.json` appena ci sono (battuta, cerniera e maniglia, col taglio curvo); senza, restano le stime di prima. Provate tutte e due con `AUTO_DATI=<cartella>`. La porta scorrevole del furgoncino per ora resta chiusa e dietro non c'è nessuno. `tira` non è ancora usata.

## Misure (Node)
- Fisica: 65 km/h in 5 s su asfalto, 27 sul battuto, 7 sul ghiaccio; da 50 km/h si ferma in 10,8 m su asfalto, 24,2 sul battuto, 79 sul ghiaccio, 25,8 nella fresca. Scarto fra 30, 60 e 120 Hz: 2 cm.
- Scena: 288 varianti, contatti entro 0,8 mm nella posa calcolata; sulla figura della folla il polso sta a 9 cm dal punto di presa (è la lunghezza della mano).
- Aggancio (`prove/guida-auto.mjs`): 30 furti interi con Mezzi, persone e fisica veri a 30, 60 e 120 Hz, da 7 a 10 s; corpo mai oltre 3,4 m/s; un reato solo per furto.
- Bambini: su 20000 auto simulate 4038 hanno il seggiolino e nessuna si può rubare.

## Limiti
- Le auto rubate non restano fra una partita e l'altra. Ne restano tre alla volta.
- Con gli sci ai piedi il comando non compare: prima si tolgono.
- Chi guida viene disegnato in modo semplice da lontano e come persona vera da circa 15 m: i vestiti possono cambiare in quel momento.
- Un'auto rovinata fuma e si spegne, ma non prende fuoco.
- **Non ancora visto in partita**: aspetto il primo giro Mac.

## Dopo il giro Mac 52411085617 (visto in partita, col codice di prima)
Bene: furto completo in 6 scene su 8, volante a sinistra, nessuna foto nera. La scena neve non è partita per il tempo; bimbo non c'era ancora.
Difetti visti, corretti e poi rivisti a posto nel giro 52436522302:
- carrozzeria invisibile fino a 3-6 s: ora `GuidaAuto.pronti` aspetta la guardia dei materiali prima dello scambio;
- auto e persone affondate nell'asfalto (`altezza` è il terreno scavato sotto la strada): ora `GuidaAuto.sopra` usa il profilo di `traffico.tratti`, anche per chi cammina (`pedone.rialzo`);
- casco fuori dal tetto: posto `guido` più basso e reclinato.
Richiesta di Fabio: chi è buttato a terra cerca quasi sempre di riprendersi l'auto (`dopo: 'riprende'`): la rincorre, urla, batte sul vetro, tira la portiera. Altri urlano, telefonano o scappano.
gente-paese.js:186: `m.via` restava null con `m.sp` già scritto; corretto qui su incarico della regia (`m.via ??= [...]`).

## Prova PC `strattone neve` e giro Mac 52436522302 (codice d9e820f3)
Visti a posto: carrozzeria sempre intera, auto e persone sull'asfalto, casco sotto il tetto (sulla familiare la misura dà ancora 2 cm oltre l'imbottitura, dalle foto non esce), ginocchio non più attraverso la portiera, chi si rialza non scappa più; neve 50 km/h, traverso 11,4 m/s, solchi e polvere.
Cause: la carrozzeria era una maglia con due materiali e `guardia.js` ne ricorda uno solo per oggetto, quindi alla fotografia dei riflessi la vernice tornava in fila: ora vernice e vetri sono due maglie. Chi si rialza ha stato `fugge` da persone.js: ora torna alla sua auto.
Non riuscite sul Mac: `bimbo` (errore Metal, foto nera; la misura dice comando assente), `reagisce`, `resta-a-bordo`, `aggrappa` (pagina caduta dopo quell'errore).
Aggiunto dopo il giro (e9656ee1): se resti fermo 6,5 s con lui alla portiera ti tira fuori e ti butta a terra (`sfila`, `buttaGiu`), poi resta accanto all'auto; `riprende` più frequente; gomito dentro; `reato` con `cosa: 'auto'` per il fermo.

## Prova PC `strattone bimbo` (codice e9656ee1): nessun errore, mancano: niente
Visti in partita: il guidatore si rialza, rincorre l'auto, batte sul vetro e urla; se resti fermo apre, ti tira fuori e ti butta a terra, poi resta accanto all'auto. Con il bambino a bordo il comando non compare. L'errore di gente-paese.js:186 non si è più presentato.
Limiti visti: buttato a terra il giocatore attraversa in parte la portiera aperta; gli ricompaiono gli sci (vedi sotto); prima del furto, da fermo, le caviglie affondano un poco nell'asfalto; il proprietario non risale e non riparte. Non rivisti: `reagisce`, `resta-a-bordo`, `aggrappa` e il gomito dell'utilitaria dopo la correzione.
A chi cura in-giro.js: riga 163, dopo 1,5 s su un mezzo `P.dentro` diventa falso e `richiama()` riporta gli sci ai piedi, così chi era salito camminando scende con gli sci. Proposta (letta nel codice, non provata): aggiungere `&& !this.G.mezzo` alla condizione, e non far crescere `this.passato` mentre `this.G.mezzo` c'è.
