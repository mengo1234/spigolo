# Mondo vivo: regole comuni

Racines diventa un gioco a mondo aperto, come i grandi giochi d'azione ma sugli sci: incontri, armi, animali, carabinieri, stanchezza, storia. Chi impara a sciare continua ad avere la Scuola, che resta com'è.

## Dove vale
- Solo nel mondo aperto (`S.giro`), mai nella Scuola, nel giro senza fotocamera (`S.demo`), nei primi passi (`S.passi`) e in gara (`gare.attiva`, `gare.griglia`).
- Due modi di giocare, li sceglie chi gioca: **corpo** (fotocamera, telefono lontano, schermo mai toccato) e **joystick** (levette sullo schermo, gamepad o tastiera). Ogni cosa nuova deve funzionare in tutti e due. Poco testo, figure grandi.
- Sci o snowboard: `io.attrezzo = 'sci' o 'tavola'`. Chi mostra o muove il giocatore non dia per scontati due sci e due bastoni.
- Ogni sistema sta nei suoi file. In `main.js`, `avventura.js`, `giochi.js`, `index.html` solo agganci di una riga.

## Fatti (`import { vivo } from './vivo.js'`, `vivo.manda(tipo, dati)`, `vivo.su(tipo, f)`)
| fatto | dati | chi lo manda |
|---|---|---|
| `sparo` | `{ x, y, z, dx, dy, dz, da: 'tu' o 'carabiniere' }` | armi |
| `colpito` | `{ chi: 'gente', 'animale', 'carabiniere' o 'tu', rif, x, y, z, vx, vz, come: 'sparo', 'palla' o 'scontro', giu }` | armi, incontri |
| `paura` | `{ x, z, r, perche }` | armi, animali |
| `reato` | `{ tipo: 'sparo', 'ferito', 'animale' o 'rissa', x, z, gravita: 1..3 }` | armi, incontri |
| `ricercato` | `{ stelle: 0..5 }` | carabinieri |
| `arresto` | `{ multa }` | carabinieri |
| `incontro` | `{ tipo, chi, scelta, esito }` | incontri |
| `rifugio` | `{ nome, dentro }` | rifugio |
| `acquisto`, `consuma` | `{ id, prezzo }` | rifugio, zaino |
| `energia` | `{ quanta: 0..1, livello: 'piena', 'media', 'bassa' o 'finita' }` (solo ai cambi di livello) | stanchezza |
| `fine` | `{ come: 'lupi' }` | finale |
| `frasca` | `{ x, z, forza }` | alberi |
| `missione` | `{ id, stato: 'parte', 'passo', 'fatta' o 'persa' }` | storia |

## Comandi
Chi ha bisogno di un gesto non legge né la fotocamera né i tasti: ascolta `vivo.su('comando', ({ che, giu, dx, dy }) => …)`. `giu` è vero quando comincia e falso quando finisce; `dx, dy` (da -1 a 1) servono a `mira`.

| `che` | corpo | joystick |
|---|---|---|
| `mira` | braccia tese avanti, come se tenessi il fucile | grilletto sinistro, tasto mirino |
| `spara` | mentre miri, tira indietro una mano | grilletto destro, tasto sparo |
| `parla` | alza una mano e salutala | triangolo o Y, tasto fumetto |
| `si`, `no` | pollice della scelta: piegati a destra o a sinistra e tieni | croce destra o sinistra, tocco sulla scelta |
| `zaino` | mano alla schiena | quadrato o X, tasto zaino |
| `usa` | gesto dell'oggetto che hai in mano | cerchio o B, tasto oggetto |
| `resa` | tutte e due le mani in alto, tieni | tieni premuto `usa` |

Il joystick manda i suoi comandi da `src/comandi.js`; quelli del corpo li manda il modulo che li inventa, passando da `src/gesti.js`. In prova si simulano con `vivo.manda('comando', …)`.

## Animali
`mondo.animali?.branco({ x, z, quanti })` torna `{ passo(dt), corre(x, z), attacca(), togli(), lupi }`. Se manca, chi lo chiede se la cava da solo.

## Una scena per volta
`vivo.occupa(nome, peso)` prima di prendersi schermo, voce o camera; `vivo.lascia(nome)` alla fine. Pesi: incontro 1, rifugio 2, missione 2, arresto 3, finale 4.

## Memoria (in `io`, salvata con `memoria`)
`io.monete` c'è già: si paga con quelle. Nuovi: `io.vita = { energia, zaino: { id: quanti } }`, `io.trama` (missioni; `io.storia` è già lo storico delle discese, non toccarlo), `io.sangue` (acceso; interruttore nel menu).

## Cielo, ora e tempo (`mondo.cielo`, `src/cielo.js`)
```js
mondo.cielo.ora(18.2, 60)          // arriva alle 18:12 in un minuto; senza secondi cambia subito; ora() dice che ora è
mondo.cielo.meteo('nevicata', 40)  // sereno · variabile · velato · coperto · nevicata · bufera · nebbia; meteo() dice che tempo fa
mondo.cielo.auto = false           // chi racconta una storia ferma il pomeriggio e il tempo che cambiano da soli; poi rimette true
```
- `mondo` qui è il mondo aperto (`scena.ap`). Il sole sorge verso le 6:50 e tramonta verso le 17:40; luce d'oro dalle 16:30, crepuscolo fino alle 18:40, poi notte piena con luna e finestre accese.
- **Chi vuole il buio chiama `ora`**: sole, luna, neve, foschia, finestre, insegne ed esposizione seguono insieme. Non scurire a parte luci, nebbia o materiali: si scurirebbe due volte.
- Le finestre e le lampade leggono `LUCE.uGiorno` (y = finestre accese, w = notte 0-1). Il chiarore sulla neve attorno ai rifugi lo mette il cielo da solo.

## Stare nell'insieme (luce, neve, contatto)
Ogni materiale di three.js riceve da solo stesso sole, stesso cielo, stessa aria, ombre di monti e nuvole, colori da cose vere e neve al piede (`src/luce.js`). Chi scrive un modello non deve fare niente. Le eccezioni:

| cosa serve | come |
|---|---|
| si muove (persone, sci, animali, veicoli): niente neve al piede | `senzaPiede(oggetto)` da `src/luce.js`; i corpi con le ossa ne sono già fuori |
| una tinta che non va toccata | `materiale.userData.insieme = [colori, piede]`, 0-1 ciascuno |
| un `onBeforeCompile` definito sull'oggetto | chiamare `aggancia(materiale, s)` in fondo |
| neve ammucchiata attorno a un palo, un masso, una macchina | `cumuli(ap, [{ x, z, r, alto, largo }])` da `src/appoggio.js`: è lo stesso manto del terreno, senza bordo |
| un edificio | `appoggia(ap, o, { muri, piani, sentieri })`: neve ai muri, scarpata a valle, vialetti |
| sta in aria apposta (monete, seggiole, insegne appese) | `oggetto.userData.inAria = true`, così la prova non lo segna |
| ombra anche da lontano | `oggetto.layers.enable(STRATO)` da `src/ombre-lontane.js` |
| quota giusta | `ap.altezza(x, z)` |

- Chi disegna già l'ombra negli angoli dentro il modello (`occlusione.js`) scurisca solo gli angoli suoi: l'ombra al piede la mette `src/contatti.js`.
- I costi stanno tutti in `ASPETTO` (`src/aspetto.js`), un numero per voce, con la tabella `LIVELLI`. Una trama nuova del paesaggio passa da `nitida(trama)`.
- Prove: `node prove/amalgama.mjs cartella [viste]` scatta le viste fisse (`ORA=18 METEO=nevicata LIVELLO=leggera`); `node prove/appoggi.mjs` cerca ciò che galleggia o è sepolto e deve finire a zero.

## Misura
- Scorre sangue, ma i bambini e i gruppi della scuola di sci non si possono mirare né colpire: se si spara, escono di scena. Nessuna tortura, nessuno smembramento.
- Niente stemmi, marchi o persone vere. I carabinieri si capiscono dalla divisa blu con la banda rossa.
- Nessun vicolo cieco: senza monete, senza forze o in arresto si riparte sempre, da un rifugio, con la guida che dice dove andare.
- Il quadro resta entro i 60 al secondo del Pixel 10 Pro XL: poche animazioni vicine, il resto semplificato, niente memoria nuova a ogni quadro.

## Prove su un altro computer
`CHROME=/percorso/di/chrome ANGOLO=swiftshader node prove/avventura.mjs` (server: `node node_modules/vite/bin/vite.js --port 5410 --strictPort`). Senza queste variabili valgono i percorsi di Windows.

## Caschi e occhiali (`src/caschi.js`)

Chi disegna una testa usa queste funzioni; il vecchio `casco` di `src/attrezzi.js` resta solo come ripiego.

- `casco(tipo, colori, dettaglio)` → `THREE.Group`. Origine al centro della testa, il viso guarda −z, metri. `dettaglio`: 0 da vicino, 1 a media distanza, 2 da lontano; la sagoma è la stessa. Tipi in `CASCHI`: `monte`, `gara`, `parco`, `bosco`, `visiera`, `cuoio`, `bimbo`, `soccorso`. Colori: `{ base, riga, terzo, finitura, grafica, fodera, adesivi, usura, seme }`; finiture `opaca lucida carbonio scaglie metallo cuoio`, disegni `cresta curve lampo fascia bolli schizzi schegge nessuna`.
- `occhiali(tipo, colori, dettaglio, { casco, dove })` → `THREE.Group`, stessa origine. Tipi in `OCCHIALI`: `cilindro`, `sfera`, `aperta`, `calamita`, `gara`, `sopra`, `aviatore`, `ghiacciaio`, `sportivi`. `casco` è il tipo di casco su cui gira l'elastico (`null` = testa senza casco), `dove` è `'occhi'`, `'casco'` o `'collo'`. Colori: `{ telaio, fascia, scritta, filo, lente: { colori, velo, specchio, fondo } }`.
- `forma(tipo)` dà le superfici del casco (`punto`, `quota`, `bordo`), `testa(az, y)` quanto sporge la testa: per appoggiarci altro senza buchi.
- `abbina(n)` → `{ casco, occhiali }`: un insieme che sta bene, sempre lo stesso per lo stesso numero.
- `BRINA.value` (0–1): neve e brina su tutti i caschi e le lenti.
- Lo sciatore cambia con `sciatore.acconcia({ casco: { tipo, colori }, occhiali: { tipo, colori, dove } })`; `occhiali: null` li toglie.

- `src/copricapi.js`: `copricapo(id, dettaglio)` → gruppo da appendere alla testa sopra il casco `monte` (corona, pompon, punte, stambecco); lo usa `vesti()` in `src/guardaroba.js`.
- `src/ghiaccio.js`: `formaGhiaccio(d)`, `formaPacco(d)` (solo la neve in cima: il pacco lo disegna lo shader), `formaScheggia()`, `materialeGhiaccio(passi)`. In `src/cubi.js` due finezze, cambio a `VICINO` metri.
- Misure giuste su una testa larga 15–16 cm: casco 20,5–24,5 × 25,5–29,5 cm, mascherina 16–18,5 × 6,6–10 cm, occhiali da sole 13–15,5 × 3,8–5,2 cm. `node prove/caschi.mjs` le controlla su ogni casco, ogni occhiale e ogni corporatura della folla: chi aggiunge un tipo la rilanci.
- Per le altre persone: `vestiTesta(abbina(n), { larga: 0.156, dettaglio, davanti })` (`src/caschi.js`) dà casco e occhiali già a misura di quella testa; da lontano `testaLeggera(abbina(n), { larga, lod })` (`src/folla.js`) dà una geometria sola da usare con `materialeGente`.
- **Berretti, cappellini, fasce, cappucci** (`src/berretti.js`): `cappello(tipo, colori, dettaglio)` come `casco()`; `vestiCappello({ cappello: abbinaCappello(n), occhiali }, { larga, dettaglio, davanti })` a misura di ogni testa; da lontano `testaLeggera({ cappello }, { lod })`. Tipi in `CAPPELLI`: `pompon`, `marinaio`, `morbido`, `norvegese`, `cappellino`, `fascia`, `cappuccio`. I disegni della maglia sono in `SCHEMI`, un colore per punto. Sopra un berretto gli occhiali vogliono `{ casco: null, sopra: 0.013 }`.
- **Zaini** (`src/zaini.js`): cuciti sulla giacca con le stesse ossa, quindi non c'è nessuna posizione da regolare. `sciatore.zaino` ha `riempi(0–1)`, `apri()`, `chiudi()`, `porta(oggetto)` (sci in diagonale), e i punti `mano` (dove si fruga) e `termos`, che seguono il busto. `sciatore.metti(tipo, colori)` cambia modello: `cresta`, `vetta`, `lampo`, `rullo`, `scuola`; finezza con `QUALITA_ZAINI`. Se cambia la tuta si riadatta da solo; poi va rilanciato `node prove/zaini.mjs`. Sulla seggiola passa da solo sulle ginocchia. Per un altro corpo con lo scheletro: `new Zaino({ gruppo, B: { Spine2 }, scala: 1, pelle, rapporto }, tipo, colori)`.
