# Grafica a schermo · tema I

Ramo `claude/spigolo-schermo`, 28 dicembre 2026. **Nessuna comparsa nuova è stata ancora vista in partita**: sul PC non si apre il browser, quindi qui ci sono calcoli e prove Node. Il giudizio aspetta il giro Mac.

## Censimento
Letto dal codice, non da foto nuove. «Copre» viene dalle misure del foglio di stile sul telefono 412×915. Voto severo, prima di questo lavoro.

| Cosa | Quando | Chi la comanda | Copre | Quanto resta | Difetto | Voto |
|---|---|---|---|---|---|---|
| Avviso `#avviso` | gara, trick, danni, armi, sfide, feste | `avviso()` in `main.js`, circa 100 chiamate | centro alto | 0,8–5 s | l'ultimo cancella il precedente, anche una caduta; lettere scolpite chiare sulla neve; cinque fogli lo ridisegnavano | 4 |
| Consiglio del maestro `.lieve` | curva da correggere | `corregge()` | in basso col corpo, in alto con le levette | 2,4 s | stesso peso visivo di un pericolo | 5 |
| Premio `.premio` | grado, sfida, traguardo, pista finita | `festeggia()` | centro alto | 3 s | si perdeva se arrivava un altro avviso | 5 |
| Medaglia `.medaglia` | fine gara | `avventura.js` | centro alto | 7 s | tempo scolpito sopra pillole di un altro stile | 6 |
| Conto alla rovescia | gara, foto, sfida | `avventura.js`, `palco.js` | centro | 0,8 s | nessuno grave | 7 |
| Obiettivo `#impresa` | missione in corso | `compito()` di `imprese.js`, `regia.js` | in alto, in basso col corpo | sempre | sembra una pillola qualunque; sul telefono di traverso, col corpo, finiva sotto le stelle | 5 |
| Sottotitoli radio | qualcuno parla mentre scii | `regia.viaRadio` | alto | 1,6 s + lunghezza | l'avviso scendeva di 74 punti fissi: con tre righe gli finiva sopra | 4 |
| Dialogo | incontri e storia | `dialogo.js`, `regia.js` | terzo basso | finché si parla | ombra sfumata e nessun fondo: sulla neve al sole il contrasto non era garantito | 5 |
| Scelte | dialogo | `regia.js` | tutto il basso | 11 s | tre colonne strette, parole lunghe tagliate dalla colonna; con tre righe toccavano la frase | 4 |
| Fine missione `.cartello` | missione fatta | `regia.cartello` | centro | 5,2 s | sopra chi scia, si scontrava con la radio | 5 |
| Riquadro gara `#garaBox` | gara, percorso | `riquadro` in `main.js` | alto o basso | sempre | rosso pieno, il più pesante dello schermo | 5 |
| Primi passi `#compito` | prima partita | `impara()` | un quarto | fino al gesto | buono, ma di un altro stile | 6 |
| Trick: carta, targhetta, tasti | salto | `trick.js`, `trick-tasti.js` | centro | 1–3 s | tre disegni diversi per la stessa azione | 5 |
| «PIEGA!» | prima dell'atterraggio, col corpo | `atterraggio()` | centro basso | meno di 1 s | si muove molto, ma serve | 6 |
| Punti e combo | gara a punti | `main.js` | alto a destra | sempre | nessuno grave | 6 |
| Velocità | sciando | `main.js` | alto a sinistra | sempre | chiara | 7 |
| Tempo, pendio, monete `.pillole` | sciando | `main.js` | alto a sinistra | sempre | le monete prese non si vedono arrivare nel conto | 5 |
| Energia e zaino | mondo aperto | `sopravvivi.js` | alto a sinistra | sempre | quarta e quinta riga della stessa colonna | 5 |
| Meta e nome pista `#nomePista` | mondo aperto | `guida.js` | alto o basso | sempre | sparisce in missione, giusto; di traverso toccava le stelle | 6 |
| Cartina rotonda e cartina | mondo aperto | `libero.js` | angolo, poi tutto | sempre / a richiesta | la grande ha molte file di tasti | 6 |
| Stelle dei ricercati | caccia | `azione-riquadri.js` | sotto la cartina | sempre | sembrano lampeggianti, non un livello; toccavano radio e obiettivo | 4 |
| Arma, colpi | arma in mano | `azione-riquadri.js` | basso | sempre | già in ardesia, da qui è partita la lingua | 7 |
| Mirino, da dove arriva il colpo | armi | `armi.js`, `azione-riquadri.js` | centro | un attimo | nessuno grave | 7 |
| Cubo `#cuboBox` | oggetto in mano | `cubi.js` | lato | finché c'è | sfumature lucide, altro stile | 4 |
| Mezzi `#guidaBox`, neve sulla lama | vicino a un mezzo | `guidare.js` | basso | finché serve | altro stile | 5 |
| «Parla», «Torna in pista» | vicino a qualcuno, fuori pista | `invito-pista.js`, `torna-pista.js` | sopra la persona, basso | finché serve | stile scritto dentro il codice | 4 |
| Levette e tasti | sempre, col telefono in mano | `comandi.js`, `pulito.js` | basso | sempre | chiari, almeno 44 punti | 7 |
| Peso, piega, specchio | col corpo | `main.js` | basso e lato | sempre | utili, densi | 6 |
| Zaino aperto, banco | da fermi, al rifugio | `sacca.js`, `locanda.js` | molto | a richiesta | ognuno il suo stile | 5 |
| Strisce e salto scena | film | `cinema.js` | bordi | la scena | chiare | 7 |
| Fine corsa | finale coi lupi | `finale.js` | tutto | la scena | usa una sfocatura sul titolo | 6 |
| Copertina, caricamento, pausa, riepilogo, intoppo | fuori dalla discesa | `index.html`, `main.js` | tutto | a richiesta | coerenti fra loro, più giocose del resto | 6 |

## Il linguaggio: i segnavia
Una lastra d'ardesia tagliata di spigolo, con una pennellata di colore, come i segni sui sentieri. Sta tutto in `src/segnavia.css`, uno solo; le regole vecchie sparse in cinque fogli sono state tolte.
- **Forma.** Punta a destra: dove andare. Taglio obliquo: che cosa è successo. Tre cartelli a punta: da che parte piegarsi per scegliere.
- **Colore, sempre con un segno.** Ghiaccio notizia, arancio attenzione, verde riuscito, rosso caduta, oro premio. Le scelte hanno tutte lo stesso colore: prima «Lascialo andare» era rosso e «È stato lui» verde, solo per il lato.
- **Lettere.** Barlow Condensed per tutto. Le scolpite restano solo a conto, medaglia e fine missione.
- **Misura.** Una sola, `--u`: grande col corpo, piccola col telefono in mano, media sul computer. Le altre sono sue frazioni.
- **Posti.** Obiettivo, sotto la radio, sotto l'avviso. Chi sta sopra spinge giù chi sta sotto.
- **Tempi.** Entra in 0,20 s, esce in 0,16 s. Si muovono solo opacità e posizione, niente sfocature.
- **Precedenze.** Conto, caduta e pericolo, attenzione, medaglia, premio e riuscito, notizia, consiglio. Un premio interrotto torna; una notizia vecchia si lascia andare. Con la radio accesa notizie e consigli tacciono.

## Prove
`node prove/schermo-lingua.mjs`, circa un secondo: 3443 controlli riusciti. Elementi e icone cercati dal codice, contrasti nel caso peggiore, misure su dodici formati anche col testo più grande del 30%, coda. Il contrasto delle scritte è almeno 7, dei nomi almeno 4,5; il segno rosso sulla lastra rossa 4.
`PORTA=… USCITE=… node prove/spigolo-schermo.mjs prima|dopo`: diciannove comparse su sette formati, con foto, sovrapposizioni, testo tagliato. Eseguita sul PC di Fabio, col suo permesso, sulla versione 2c4c3504 e su questa: il gioco è vero, le comparse sono accese dalla prova. Una partita giocata dall’inizio alla fine non è stata guardata.

Le misure sono calcolate con le larghezze vere del Barlow (`prove/larghezze-barlow.json`), non prese da un browser. Le foto hanno confermato la forma e trovato quello che i conti non vedevano: tachimetro toccato di traverso, scelte basse per il dito, cartelli dei mezzi sopra la meta.

## Agganci richiesti
**A regia:** la coda è pronta in `src/turno.js`, ma `avviso()` è in `main.js`. La modifica completa è in `diario/claude-schermo-main.patch`: `git apply diario/claude-schermo-main.patch`. Verificata per sintassi e applicazione, non in gioco. Senza, i colori e i posti nuovi ci sono già, ma l'ultimo avviso cancella ancora il precedente.
**A trama:** frasi alla radio entro 90 caratteri, scelte entro 18, parole sotto le 14 lettere. L'obiettivo mostra solo il numero: `compito()` può aggiungere un verbo breve davanti.
**A cloud:** se nelle impostazioni arriva «Testo grande», basta `document.body.style.setProperty('--grande', 1.3)`. Il testo segue comunque la misura scelta nel browser.
**A bivio e aereo:** per un premio con figura usare `A.avviso(nome, '', ms, { premio: 'moneta', sopra: '+5' })`. `locanda.js` riga 203 passa `figura`, che nessuno legge: la moneta lì non compare.

## Limiti e prossimi pezzi
- Secondo pezzo: anche gara, primi passi, trick, cubi e mezzi sono segnavia. In gara l’obiettivo di missione si nasconde e la radio scende sotto il tempo.
- Terzo pezzo: stelle dei ricercati, nome sul tasto «Parla», banco e zaino, cartello di fine capitolo (`q.capitolo`, riga `cartello` di `src/regia.js`). Arma e tasti di vetro restano come in `armi.css`: sono già sobri e coerenti.
- Le parole oltre 18 lettere si spezzano senza trattino.
- Da giudicare in foto: lastra troppo scura di notte, cartelli delle scelte sopra chi parla nel telefono in piedi, peso dell'oro.

## Foto sul PC, notte del 29/12
Prima `2c4c3504`, dopo questo ramo. Nell'ultimo giro 0 sovrapposizioni e 0 testi tagliati sui cinque formati da telefono; computer e schermo largo già a 0 nel giro precedente. Fogli: `prove/fogli/schermo-1-levette.jpg`, `schermo-2-corpo.jpg`, `schermo-3-computer.jpg`, `schermo-4-traverso.jpg`.
Le comparse sono accese dalla prova, non da una partita. Il riquadro nero nel modo corpo è il posto della fotocamera, che qui non c'è. Col corpo le lastre sono grandi perché si leggono da tre metri: da giudicare se coprono troppo.

## Sottotitoli: decisione di Fabio
Li preferiva com’erano: scritte staccate e centrate, senza lastra; alla radio una striscia per riga. Rimessi così. Resta solo lo spazio che impedisce di coprire gli avvisi. I nomi sulla neve si leggono grazie all’ombra: il contrasto dei nomi non è più garantito dalla prova.

## File condivisi toccati, su richiesta della regia
- `src/main.js`: la coda degli avvisi, cioè `diario/claude-schermo-main.patch` e niente altro (13 righe aggiunte, 9 tolte).
- `src/regia.js`: due righe. Il cartello legge `q.capitolo` e in quel caso resta 7,5 s. La battuta alla radio dice quanto è alta (`--h-radio`), così l’avviso le sta sempre sotto anche se è lunga.
- Il giro Mac 52399431437 era sul vecchio b9324553. I difetti in `corpotraverso` erano veri: avvisi, radio e cartelli toccavano il tachimetro o la meta. Corretti stringendo le lastre e facendo tacere la meta o i contatori, senza cambiare le soglie.

## Avvisi in fila, da vedere in partita
`prove/spigolo-schermo.mjs`, scena `fila`: con la radio accesa si chiedono al gioco due avvisi a un quarto di secondo, con la sua funzione `avviso()`. Tre foto: resta il primo (`fila1`), silenzio finché la voce parla (`fila2`), finita la voce arriva il premio (`fila3`). La radio è accesa dalla prova, non da una missione. Vista sul PC nei quattro formati da telefono: funziona.

## Segno sulle persone da seguire
`src/segno-persona.js` disegna il segno, `prove/segno-persona.mjs` ne controlla contrasto e forma. Due persone: vai con lui. Rombo: stagli dietro. Punto esclamativo: ti guarda. Visto solo in un disegno di prova, su neve chiara e su fondo notte, da 150 a 24 pixel. La trama l’ha messo in `punta` sul suo ramo senza cambiarlo; «passaggio» resta fra chi segui, perché sono guardie da evitare. **Non ancora visto in partita**: le foto escono dal suo prossimo giro Mac, `fianco` di giorno e `guardie-buio` di notte.

A trama, in `punta` (al posto del disegno della freccia e di `material.color.set`):
```js
import { disegnaSegno, segnoDi } from './segno-persona.js'
const segno = (k) => ((this.segni ??= {})[k] ??= Object.assign(new THREE.CanvasTexture(disegnaSegno(k)), { colorSpace: THREE.SRGBColorSpace }))
this.freccia ??= new THREE.Sprite(new THREE.SpriteMaterial({ map: segno('segui'), depthWrite: false, fog: false })) // e this.G.add la prima volta
f.material.map = segno(segnoDi(t.q.tipo, C.scruta)); f.scale.set(l * 0.8, l, 1) // il colore resta bianco
```

## Foto sul PC, primo giro coi pezzi nuovi
44 foto guardate, quattro formati da telefono, 8 segnalazioni. Corretti: nome di chi parla illeggibile sulla neve nelle scelte di traverso; fascia del capitolo con la lastra sbagliata e alta mezzo schermo; radio di tre righe che toccava l’avviso; stelle accese che sembravano spente; contatore dei fotogrammi sotto i tasti di banco e zaino e sopra la fascia; colori del banco che restavano quelli vecchi.
Limiti delle foto: il cibo sul banco è una moneta segnaposto, il riquadro nero in alto a sinistra è la telecamera che la prova non ha. Restano da rivedere.

## Giro Mac 52409419576, sulla versione ee2e9310
189 foto guardate, sette formati, 14 segnalazioni: tutte già fra quelle corrette in 771b9588, nessun difetto nuovo. Lo schermo largo non ha segnalazioni; telefono piccolo e computer solo il contatore sotto i tasti di banco e zaino. Da confermare con le foto sul PC della versione corretta.
Resta aperto, a giudizio di Fabio: col corpo in piedi le lastre sono grandi e coprono la testa di chi scia.

## Frase lunga sotto la X (segnalato dalla trama, giro 52410759745)
Di traverso, con le scelte, la frase sta in alto e poteva finire sotto la X. Ora lascia 78 pixel liberi per lato, in `src/segnavia.css`: su questo ramo comanda lui, `dialogo.css` non serve toccarlo. La scena `lunga` della prova accende la X e misura.

### Il segno visto in partita, e rifatto
Prima foto vera (trama, scena `fianco`, di giorno): a venti metri era alto 24 pixel sul computer e 16 sul telefono steso, quasi tutto nero. Ora la lastra è piena del colore, con bordo e figura scuri, e a `punta` va data una misura più grande: `l = 0.55 + r * 0.028`. Il rosso sulla notte più chiara si misura con la soglia dei segni grafici, 3, non quella dei testi; col bordo resta 4,5. Versione nuova vista solo incollata sulle foto, non ancora nel gioco. La notte manca.

## Foto sul PC con le correzioni (7cef1c0a)
60 foto guardate: quattro formati da telefono e il computer. Confermati: nomi leggibili nelle scelte di traverso, frase lunga fuori dalla X, radio e avviso separati, contatore lontano dai tasti, stelle accese distinguibili, banco e zaino coi colori nuovi, avvisi in fila.
Quattro segnalazioni della prova, tutte false: misurava durante una dissolvenza e la foto subito dopo era giusta. Ora aspetta che lo schermo sia fermo; le soglie sono le stesse.
Corretti dopo queste foto: la fascia del capitolo aveva ancora la lastra vecchia; con una frase molto lunga l'ombra non arrivava alle prime righe.

## Ultime foto sul PC (3df5a3bf)
20 foto guardate, telefono in piedi e steso, nelle due modalità: 0 difetti segnalati. Confermate la fascia del capitolo nuova e l'ombra che copre tutte le righe delle frasi lunghe.
Non rivisti dopo le correzioni: telefono piccolo, schermo largo, e sul computer la fascia e l'ombra nuove. In modalità corpo col telefono in piedi la fascia copre la testa dello sciatore per qualche secondo: scelta lasciata a Fabio.
