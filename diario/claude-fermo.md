# Il fermo dei carabinieri
Ramo `claude/spigolo-fermo`. Presi non vuol più dire per forza arresto: conta che cosa hai fatto, che cosa hanno visto e come rispondi.

## L'ingresso unico, per tutti i temi
```js
const F = S.R.extra.azione.carabinieri.fermo // l'istanza di Fermo (src/fermo-scena.js)
F.ferma({ reati: ['erbaPoca'], visto: 2, addosso: { erba: 2, roba: 0, arma: false }, pattuglia: null, resa: false })
```
- `reati`: nomi o `{ tipo, visto }`. Tipi: `pericoloso urto insulti danni animale erbaPoca erbaTanta attrezzi rissa arma fuga auto sparo ferito resistenza sospetto`.
- `visto`: 2 l'hanno visto loro, 1 l'ha raccontato chi c'era, 0 è un sospetto. `addosso`: `erba` in grammi (oltre 5 è tanta); se manca, guarda il gioco. `pattuglia`: le persone della ronda, se si sa quali; se manca, usa chi è entro 60 m.
- **Attenzione al nome:** `Carabinieri` ha già un metodo `fermo()` per le gare. Con l'aggancio convivono; senza, `carabinieri.fermo` è quel metodo e `ferma` non c'è. Controllate `carabinieri.fermo?.ferma`, non solo `carabinieri.fermo`.
- Torna `'subito'`, `'attesa'` (arrivano appena possono, al massimo 12 s) o `false`: nessuno qui vicino, o c'è già una scena. Il reato resta in mente lo stesso.
- **Di solito non serve chiamarlo**: basta `vivo.manda('reato', …)`. Se la pattuglia ti raggiunge o ti arrendi, il fermo parte da solo con i reati degli ultimi tre minuti.
- Fatti mandati su `vivo`: `'fermo' { esito, livello, multa }`, con esito `lascia ramanzina multaPiccola multaGrande valle skipass arresto fuga`; `'sequestro' { cosa: 'erba' | 'roba' | 'arma' }`.

## Agganci richiesti
**1. `src/azione.js` (Codex cloud). È l'unico indispensabile.**
```js
import { Fermo } from './fermo-scena.js'
// nel costruttore, subito dopo `this.carabinieri = new Carabinieri({ … })`
this.fermo = new Fermo(this.carabinieri)
```
`carabinieri.js` e `pattuglia.js` non cambiano: `Fermo` avvolge i metodi dell'istanza. Se cambiate nome a `comincia scena vesti regia veste passo salita azzera restituisci figura vesteTutti` o a `caccia.vaVia`, ditelo qui.

**2. Tema sballo: niente da aggiungere**, leggo i campi che già passa (`bec46be9`): `reati`, `visto`, `visti: { comprare, fumare }`, `buttata`, `addosso: null`, `pattuglia`, più i grammi da `fonti`. Valgono sia in `ferma` sia nel fatto `reato`.
- Buttata con `visto: 2`: pesa di più e la bugia non regge. Buttata con `visto: 0` e niente addosso: la bugia regge, al massimo una ramanzina.
- Se ne hai ancora addosso, l'odore è un motivo per guardare nello zaino. Se i grammi calano mentre ti parlano, l'hanno vista cadere.
- Quando la tengono parte `vivo.manda('sequestro', { cosa: 'erba' })`, una volta sola, anche in arresto. Il tuo zaino si svuota lì.

**3. Tema furto auto**, in `src/furto-auto.js`: aggiungere `cosa: 'auto'` al `vivo.manda('reato', { tipo: 'furto', … })`. Senza, si capisce lo stesso se chi gioca è sul mezzo.

**4. Audio**, quando si vuole: le frasi di `src/fermo-dialoghi.js` non sono incise, parla la voce di riserva. Gli id sono `fermo-moroder fermo-pichler fermo-sanna fermo-costa fermo-rinaldi`.

## Come funziona
- `fermo.js`: peso dei reati, risposte, esiti, memoria (`io.fermo`: precedenti, bugie, chi ti conosce, frasi già dette). Auto rubata, sparo, ferito e resistenza provati finiscono sempre in arresto. I precedenti sbiadiscono: uno ogni quindici minuti.
- `fermo-dialoghi.js`: tre caratteri (paziente, rigido, ironico), cinque persone. Il copione si scrive mentre si parla.
- `fermo-scena.js`: si accostano, segnale con la mano, documento, zaino, taccuino, radio, congedo. Lo mostra il palco di sempre. L'arresto passa alla scena con le manette che c'era già.
- Skipass sospeso: si sale lo stesso, ma la corsa si paga 5 monete per tre minuti. Nessuno resta bloccato.

## Rifatto dopo il voto 7 (29 dicembre, `claude/spigolo-fermo-corto`)
- **Dura la metà.** Mediana 28 s, massimo 50 s (prima 37 e 68). Per esito: lascia 23, ramanzina 25, multa piccola 30, multa grande 39, valle 37, skipass 40, arresto 23. `node prove/fermo-copione.mjs` scrive una scena riga per riga.
- **Nessuna frase due volte** nella stessa scena, e niente «Tutto a posto» prima delle manette.
- **L'esito si spiega.** Auto, sparo, ferito, resistenza: una sola risposta, poi arresto. Per il resto al massimo due risposte. Prima dell'esito dicono il perché: reato, risposta data, precedenti.
- **Gli agenti non cambiano corpo a scena iniziata**: `vestiti()` aspetta i corpi veri mentre si avvicinano, al massimo 9 s. Dopo, il corpo resta quello che c'è.
- **I mucchietti di neve erano i puntali dei bastoni**, che da fermi ribattevano sempre lì (`effetti.js`, `puntale`): ora un buco solo ogni mezzo metro.
- **Le 20 monete erano il premio di un'impresa** arrivato in mezzo alla scena: ora i premi aspettano che il fermo sia finito (`main.js`).
- **La camera** non resta dietro la schiena di un agente: `regia.js` prova anche il primo piano.
- Le frasi nuove non sono incise: parla la voce di riserva.
- **Visto nello studio, non in partita** (`node strumenti/turno-pc.mjs fermo --minuti 5 -- node prove/fermo-studio.mjs [auto erba bugia]`): tre scene intere. Auto 27 s, erba 37, bugia 39. Nessun cambio di corpo, nessun viso coperto a lungo, documento passato con le mani a 2,5 e 0,7 cm.
- **Rivisto nello studio con la camera nuova dei dialoghi** (`src/inquadrature.js`, arrivata da main; ora evita anche i due agenti): auto 26 s, erba 37, bugia 40. I visi si vedono e la bustina sta nella mano.
- **Difetti piccoli rimasti**: a mani in vista il bastone pende accanto al palmo; sopra la spalla il casco di chi gioca sfiora quello dell'agente (bugia, 15 e 23 s); sul bordo a volte si vede mezzo secondo agente.

## Prima di questo giro
- **Fatto:** decisioni, parole, scena, memoria, fatti dello sballo. `node prove/fermo.mjs` passa tutto, con carabinieri finti e corpi semplificati.
- **Prova nel gioco vero sul PC (codice di `2e75e90e`):** tre scene fino in fondo, chi gioca torna sempre libero. Erba: ramanzina e sequestro in 54 s. Auto rubata: manette a 78 s, a valle a 85 s. «Scappo» a 23 s: l'inseguimento riparte con tre stelle. Guardata una parte delle foto, non tutte.
- **Si vede bene:** l'alt, i due che si mettono davanti e dietro, le mani in vista, chi fruga nello zaino, il passaggio alle manette, la fuga, le scelte a schermo.
- **Rotto in partita e corretto dopo, NON rivisto in partita:** il corpo con le ossa arrivava a 21 s, dopo il documento; la carta non passava e alla fine le mani restavano a 69 cm. Ora i corpi si cuciono prima (`cuce`) e la carta passa comunque. Nella prova Node col corpo in ritardo la resa sta sotto i 3 cm. Il sequestro si inquadra di lato, da chi lo fa (prima la busta non si vedeva); le tre risposte arrivano sempre dopo una domanda; niente resa se il documento non è stato chiesto.
- **Aperto:** attorno ai piedi crescono mucchietti di neve con un buco che coprono in parte gli sci: causa non trovata, il fermo non scrive neve. Il cambio dal corpo leggero a quello vero si vede se arriva a scena iniziata. Nella scena dell'auto il saldo è salito di 20 monete: il fermo le monete le toglie soltanto, da dove vengano non è accertato. Il caso grave è lungo: 78 s prima delle manette.
- **Prossimo passo:** una prova sul PC dopo l'aggancio in `azione.js`, guardando documento, resa e sequestro.
