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
| `animale` | `{ specie, stato: 'ferito', 'morto' o 'scontro', x, z, rif, come }` | animali |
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

Il corpo: `src/scelta-corpo.js` manda `si` e `no` (piegarsi e tenere) e `zaino`. Chi deve far scegliere usa `new Scelta()` e chiama `passo(m, dt)` solo mentre la scelta è aperta.

## Stanchezza, rifugi, zaino, finale
`src/sopravvivi.js` tiene insieme tutto: `vivi` a ogni quadro, `smetti` quando si esce, `affamato(S)` prima di scegliere la meta della guida, `dentro()` per le prove.
- `src/fiato.js` energia, caldo e giri di testa; `src/dispensa.js` cibi, prezzi e carte dei rifugi (solo numeri: si provano da riga di comando).
- `src/bancone.js`, `src/locanda.js`, `src/lavoretto.js` il banco, il menu e il vassoio; `src/zaino.js` che cosa c'è nello zaino e la mano che ci pesca (il modello è di `src/zaini.js`); `src/sacca.js` lo zaino aperto: comando `zaino` da fermi, si guarda e si sceglie; in corsa esce da sé la cosa giusta; `src/finale.js`, `src/notte.js`, `src/voci-notte.js` la notte; i lupi sono quelli di `src/animali-branco.js`, scaricati prima che serva. `src/tavola-riposo.js` tutto questo per chi va in tavola.
- `src/scultura.js` è la bottega dei modelli morbidi: forme fuse, tornio, legno, vetro, pasta. Va bene per qualunque oggetto nuovo.
- Un quadro si prende così: `d.ritocca(posa, dt)` cambia la posa pronta, `d.ripresa(pos, mira)` sposta la camera, `d.rollio` la inclina, `d.trattieni` ferma la discesa per quel quadro.
- Mentre si è al banco o nel finale `S.fermati` è vero e `vivo.padrone` è `rifugio` o `finale`: gli altri aspettano.

## Animali
`mondo.animali?.branco({ x, z, quanti, da })` (`da`: da quanti metri partono, di solito 54) torna `{ passo(dt), corre(x, z), attacca(), togli(), lupi }`. Se manca, chi lo chiede se la cava da solo. Questi lupi li muove solo il `passo(dt)` di chi li ha chiesti: si avvicinano fra gli alberi e girano attorno finché non si chiama `attacca()`. In più ci sono `modo` ('accosta', 'gira', 'attacca', 'via') e `addosso` (quanti sono arrivati). Vengono avanti uniti e si aprono solo nell'ultimo tratto. `mondo.animali.notte` (0 giorno, 1 notte) accende gli occhi: lo scrive chi fa la notte. Gocce e pozze passano da `mondo.animali.tracce.metti(IMPRONTA.goccia | IMPRONTA.pozza, …)`: chi ha un sangue suo può prenderle da lì.

`mondo.animali.mira(x, y, z, dx, dy, dz)` torna il primo animale sulla linea, `{ rif, x, y, z, dist, parte }`, o `null`. `parte` è 'testa', 'collo', 'cuore', 'corpo' o 'zampa'. I cani dei rifugi non si mirano né si colpiscono. Poi si manda `colpito` con `chi: 'animale'` e quel `rif`; `giu: true` abbatte, `giu: false` ferisce soltanto, senza `giu` decide il punto.

Gli animali ascoltano `sparo`, `paura` e `colpito`. `mondo.animali.notte` (0..1) accende gli occhi al buio e fa avvicinare i lupi. Nel giro senza fotocamera, nei primi passi e in gara restano sullo sfondo: niente scontri, lupi o abbai. Il sangue segue `io.sangue`.

## Una scena per volta
`vivo.occupa(nome, peso)` prima di prendersi schermo, voce o camera; `vivo.lascia(nome)` alla fine. Pesi: incontro 1, rifugio 2, missione 2, arresto 3, finale 4.

## Memoria (in `io`, salvata con `memoria`)
`io.monete` c'è già: si paga con quelle. Nuovi: `io.vita = { energia, zaino: { id: quanti }, caldo, ebbro }`, `io.trama` (missioni; `io.storia` è già lo storico delle discese, non toccarlo), `io.sangue` (acceso; interruttore nel menu).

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
