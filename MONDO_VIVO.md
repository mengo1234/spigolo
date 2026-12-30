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
| `botto` | `{ x, y, z, r, forza: 0..1, tipo: 'granata', 'granataNeve' o 'botti' }`: uno scoppio; chi ha oggetti che volano o si rovesciano li muove da qui | armi |
| `paura` | `{ x, z, r, perche }` | armi, animali |
| `reato` | `{ tipo: 'sparo', 'ferito', 'animale' o 'rissa', x, z, gravita: 1..3 }` | armi, incontri |
| `soccorso` | `{ x, z, male, premio, chi }`: hai dato una mano a uno a terra in pista | soccorsi-pista |
| `ricercato` | `{ stelle: 0..5 }` | carabinieri |
| `fumetto` | `{ n, testo }` | gente in pista, alla comparsa di una frase sopra la persona |
| `manette` | `{}` | suoni dell’azione, al primo scatto |
| `arresto` | `{ multa }` | carabinieri |
| `incontro` | `{ tipo, chi, scelta, esito }` | incontri |
| `rifugio` | `{ nome, dentro }` | rifugio |
| `acquisto`, `consuma` | `{ id, prezzo }` | rifugio, zaino |
| `energia` | `{ quanta: 0..1, livello: 'piena', 'media', 'bassa' o 'finita' }` (solo ai cambi di livello) | stanchezza |
| `fine` | `{ come: 'lupi' }` | finale |
| `animale` | `{ specie, stato: 'ferito', 'morto' o 'scontro', x, z, rif, come }` | animali |
| `frasca` | `{ x, z, forza }` | alberi |
| `missione` | `{ id, stato: 'parte', 'passo', 'fatta' o 'persa' }` | storia |
| `motore` | `{ x, y, z, vx, vy, vz, dist, forza: 0..1, sale }` ogni mezzo secondo, entro 1,3 km. Chi lo suona basta che ascolti: il ripiego tace da solo | regia-montagna (aereo) |
| `aereo` | `{ stato: 'lancia' o 'rinuncia', perche: 'vento', 'tempo', 'gente' o 'posto', x, y, z, meta }` | regia-montagna |
| `paracadute` | `{ stato: 'aperto' o 'visto', x, y, z, dist, resta, meta: { x, z } }`: `visto` è il momento di alzare la testa; `resta` = secondi al contatto, `meta` = dove cadrà | regia-montagna |
| `pacco` | `{ stato, id, x, y, z, dist, contenuto: 'festa', 'precisione', 'indizio' o 'comica', da: 'tu', 'altri' o 'insieme', premio }`. Stati in ordine: `posato` (`forza`), `arriva qualcuno`, `aperto`, `scatola` (`n` da 1 a 5), `prova` (`metri`, `rivale`, `vinta`), `trovato` (arrivi secondo), `portato via`, `tracce` | regia-montagna |
| `atterraggio` | `{ stato: 'arriva', 'tocca', 'fermo', 'salutato', 'decolla', 'insieme', 'riattacca' o 'tracce', x, y, z, dist, premio }` | regia-montagna (aereo sugli sci) |
| `mongolfiera` | `{ stato: 'arriva', 'presa', 'scappa', 'atterra', 'zavorra', 'via' o 'sacco', x, y, z, dist, tensione, premio }` | regia-montagna |
| `bruciatore` | `{ x, y, z, forza }` a ogni fiammata della mongolfiera | regia-montagna |
| `marmotta` | `{ stato: 'scappa', 'passa', 'presa', 'impigliata' o 'trovata', x, y, z, vx, vy, vz, premio }` | regia-montagna |
| `fiaccolata` | `{ stato: 'parte', 'accesa' o 'vola', n, x, y, z, premio }` | regia-montagna |
| `tunnel` | `{ stato: 'dentro', 'fuori', 'graffio', 'geode' o 'baule', id, x, z }`: `graffio` è la spalla contro il ghiaccio (con `lato`), `geode` un cristallo rotto a colpi; nel tunnel `cuccioli` anche `svegli` (i cuccioli di mammut si alzano) e `salvi` (lupi scacciati) | tunnel-ghiaccio |
| `mammut` | `{ stato: 'bruca', 'cammina', 'barrisce', 'avvisa', 'carica', 'fugge' o 'preso', x, z }`: la madre nella radura; `avvisa` viene quasi due secondi prima della carica, `preso` è chi viene travolto (con `vx`, `vz`) | mammut-bosco |
| `piccoli` | `{ stato: 'corre', 'preso' o 'tuffo', x, z }`: i piccoli yeti di notte, vicino alle orme della tana; `corre` quando ti vedono e scappano, `preso` con `n` da 1 a 3, `tuffo` quando spariscono nella neve (anche per uno sparo: non si colpiscono mai) | yeti-piccoli |
| `vassoio` | `{ stato: 'preso', 'cade', 'consegnato', 'lasciato' o 'se ne va', restano, x, y, z, premio }` | regia-montagna |
| `acqua` | `{ che, x, z, forza }`: `plana` (si surfa), `riva` (si esce sciando), `tonfo` (con `da`), `riemerge`, `bordo` (mani sull’orlo), `fuori` (con `secondi`); per i mezzi `cede` (con `chi`), `motore` (si spegne), `fondo`, `salvo` (l’autista è a riva) | sull-acqua, nuoto, peso |
| `gelo` | `{ che: 'zuppo', 'brina' o 'passato', quanto: 0..1 }` (solo ai cambi) | gelo |

## Comandi
Chi ha bisogno di un gesto non legge né la fotocamera né i tasti: ascolta `vivo.su('comando', ({ che, giu, dx, dy }) => …)`. `giu` è vero quando comincia e falso quando finisce; `dx, dy` (da -1 a 1) servono a `mira`.

| `che` | corpo | joystick |
|---|---|---|
| `mira` | braccia tese avanti, come se tenessi il fucile | grilletto sinistro, tasto mirino. Le levette aggiungono `svelta: true`: `dx, dy` sono già il punto esatto, non vanno ammorbiditi |
| `spara` | mentre miri, tira indietro una mano | grilletto destro, tasto sparo |
| `parla` | alza una mano e salutala | triangolo o Y, tasto fumetto |
| `si`, `no` | pollice della scelta: piegati a destra o a sinistra e tieni | croce destra o sinistra, tocco sulla scelta |
| `zaino` | mano alla schiena | quadrato o X, tasto zaino |
| `usa` | gesto dell'oggetto che hai in mano | a piedi, vicino a un mezzo e alla guida: cerchio o B; sugli sci: croce su, o grilletto destro se non hai un'arma; E; tasto oggetto |
| `cambia` | – | L1 o LB, G: passa dall'arma alla cosa da lanciare e viceversa |
| `attacchi` | da fermi, chinati con le mani agli scarponi per 1,6 s | F, croce giù, pulsante verde: togliersi e rimettersi gli sci, raccogliere, rubare, o quello che offre `mondo.pedone.offri` |
| `resa` | tutte e due le mani in alto, tieni | tieni premuto `usa` (sugli sci: croce su) |

Il resto del pad: A o croce salta (tieni e molla), sugli sci B o cerchio racchetta (con la tavola spinge il piede; `comandi.mestiere` decide quando premi), R1 o RB tiene la presa in volo e a piedi fa correre, la levetta sinistra schiacciata è l'uovo, la destra schiacciata guarda dietro. Mentre ci sono i tasti dei trick a schermo (`comandi.combo.vive`) i quattro tasti colorati vanno a loro e non escono comandi. Per far tremare le mani: `comandi.trema(forza, ms)`, mai `playEffect` o `navigator.vibrate` diretti (`src/tremito.js` mescola tutto e rispetta la scelta in pausa).

Il joystick manda i suoi comandi da `src/comandi.js`; quelli del corpo li manda il modulo che li inventa, passando da `src/gesti.js`. In prova si simulano con `vivo.manda('comando', …)`.

Il corpo: `src/scelta-corpo.js` manda `si` e `no` (piegarsi e tenere) e `zaino`. Chi deve far scegliere usa `new Scelta()` e chiama `passo(m, dt)` solo mentre la scelta è aperta.

## Stanchezza, rifugi, zaino, finale
`src/sopravvivi.js` tiene insieme tutto: `vivi` a ogni quadro, `smetti` quando si esce, `affamato(S)` prima di scegliere la meta della guida, `dentro()` per le prove.
- `src/fiato.js` energia, caldo e giri di testa; `src/dispensa.js` cibi, prezzi e carte dei rifugi (solo numeri: si provano da riga di comando).
- `src/bancone.js`, `src/locanda.js`, `src/lavoretto.js` il banco, il menu e il vassoio; `src/oste.js` chi sta dietro al banco e l'ospite seduto (persone di `mondo.persone`; se mancano, bicchieri e piatti si muovono da soli); l'evento `avviso` (`stanco`, `riserva`, `tasca`) dice che le forze calano, `io.vita.tasca` se la caramella d'emergenza c'è ancora; `src/zaino.js` che cosa c'è nello zaino e la mano che ci pesca (il modello è di `src/zaini.js`); `src/sacca.js` lo zaino aperto: comando `zaino` da fermi, si guarda e si sceglie; in corsa esce da sé la cosa giusta; `src/finale.js`, `src/notte.js`, `src/voci-notte.js` la notte; i lupi sono quelli di `src/animali-branco.js`, scaricati prima che serva. `src/tavola-riposo.js` tutto questo per chi va in tavola.
- `src/scultura.js` è la bottega dei modelli morbidi: forme fuse, tornio, legno, vetro, pasta. Va bene per qualunque oggetto nuovo.
- Un quadro si prende così: `d.ritocca(posa, dt)` cambia la posa pronta, `d.ripresa(pos, mira)` sposta la camera, `d.rollio` la inclina, `d.trattieni` ferma la discesa per quel quadro.
- Mentre si è al banco o nel finale `S.fermati` è vero e `vivo.padrone` è `rifugio` o `finale`: gli altri aspettano.

## Animali
`mondo.animali?.branco({ x, z, quanti, da })` (`da`: da quanti metri partono, di solito 54) torna `{ passo(dt), corre(x, z), attacca(), togli(), lupi }`. Se manca, chi lo chiede se la cava da solo. Questi lupi li muove solo il `passo(dt)` di chi li ha chiesti: si avvicinano fra gli alberi e girano attorno finché non si chiama `attacca()`. In più ci sono `modo` ('accosta', 'gira', 'attacca', 'via') e `addosso` (quanti sono arrivati). Vengono avanti uniti e si aprono solo nell'ultimo tratto. `mondo.animali.notte` (0 giorno, 1 notte) accende gli occhi: lo scrive chi fa la notte. Gocce e pozze passano da `mondo.animali.tracce.metti(IMPRONTA.goccia | IMPRONTA.pozza, …)`: chi ha un sangue suo può prenderle da lì.

`mondo.animali.mira(x, y, z, dx, dy, dz)` torna il primo animale sulla linea, `{ rif, x, y, z, dist, parte }`, o `null`. `parte` è 'testa', 'collo', 'cuore', 'corpo' o 'zampa'. I cani dei rifugi non si mirano né si colpiscono. Poi si manda `colpito` con `chi: 'animale'` e quel `rif`; `giu: true` abbatte, `giu: false` ferisce soltanto, senza `giu` decide il punto.

Gli animali ascoltano `sparo`, `paura` e `colpito`. `mondo.animali.notte` (0..1) accende gli occhi al buio e fa avvicinare i lupi. Nel giro senza fotocamera, nei primi passi e in gara restano sullo sfondo: niente scontri, lupi o abbai. Il sangue segue `io.sangue`.

## Armi, paura, carabinieri
Tutto passa da `src/azione.js` (`extra.azione`). Chi porta nel mondo qualcuno o qualcosa che si può colpire non deve chiamare niente: basta che si faccia trovare.
- **Persone fuori dalle piste** (rifugi, incontri): `mondo.persone = { mira(ox, oy, oz, dx, dy, dz, max), vicine(x, z, r, lista) }`; `mira` torna `{ t, y, rif }`, `rif` ha `x y z alto` e, se è un bambino, `bambino: true`: allora il colpo non parte. La persona presa arriva come `colpito` con `chi: 'gente'` e quel `rif`: a farla cadere pensa chi la muove.
- **Animali**: vedi sopra; arriva `colpito` con `chi: 'animale'`, senza `giu`.
- **Sangue**: `azione.sangue.schizzo(x, y, z, dx, dy, dz, forza)`, `.macchia(x, z, disegno, larga, lunga, giro, forza, secondi)`, `.striscia(stato, x, z, forza)`. È a numero chiuso e rispetta già `io.sangue`.
- **Corpi con le ossa** (`src/corpo-vero.js`): entro 28 m carabinieri e sciatori in azione (spaventati o colpiti) prendono un corpo di `persone-corpo.js`, sei per volta al massimo; oltre 34 m tornano a `folla.js`. `azione.veri.veste(n, chi, giunti, dist, dt)` lo dà a una figura, `azione.veri.lascia(n)` lo rende. Le ferite su questi corpi sono `Carne` (`src/ferite-ossa.js`) e seguono la pelle.
- **Rifugi e animali**: la gente delle terrazze e gli animali cadono da soli; `src/festa-colpita.js` aggiunge ferite, gocce e pozze, anche sopra la pedana. Gli animali tengono le loro ferite sul pelo e decidono quanto è grave; sulla neve il sangue è uno solo. Chi cerca bersagli usa `bestie(mondo, x, z, r)` di `src/armi.js`; `mondo.animali.mira(…)` torna `{ rif, x, y, z, dist, parte }`.
- Una posa può tenere un'arma con `p.tiene` anche in tavola: `src/tavola-posa.js` lascia libere le braccia tranne in caduta e nelle prese.
- `azione.occupato` è vero mentre si mira o si viene arrestati; `azione.carabinieri.caccia.stelle` è il livello di ricerca.

## Persone (feste e terrazze dei rifugi)
`mondo.persone` c'è da quando nasce il mondo aperto (`src/persone.js`); chi lo usa si accontenta anche se manca (`mondo.persone?.…`). Tutte le quote e le misure sono in metri, nelle coordinate del mondo.

Ogni persona ha un **`rif`**, un oggetto solo che resta lo stesso finché la festa esiste (non copiarlo: i suoi numeri cambiano mentre si muove):

| campo | cosa dice |
|---|---|
| `id` | numero che non cambia mai |
| `x, y, z` | dove ha i piedi adesso (se è sul tavolo, `y` è quella del tavolo) |
| `r`, `alto` | cilindro da colpire: raggio (circa 0,32) e altezza sopra `y`, adesso (da seduta o a terra è più bassa) |
| `bambino` | vero: non si mira, non si colpisce, `butta` torna sempre `false` |
| `stato` | `'festa'`, `'paura'` (urla, si accuccia, filma, resta di sasso), `'fugge'`, `'riparo'`, `'giu'` (a terra), `'via'` (fuori scena, non si può colpire) |
| `rifugio` | nome del rifugio |

| chiamata | cosa fa |
|---|---|
| `persone.butta(rif, { vx, vy = 0, vz, come = 'sparo', forza = 1 })` | la persona passa alla caduta con la fisica, spinta da `vx, vy, vz` (m/s). `come`: `'sparo'`, `'palla'`, `'scontro'`, `'botto'`. Torna `true` se cade, `false` se è un bambino, è già a terra o non è in scena. Dopo un po' si rialza zoppicando (o la portano via gli amici) |
| `persone.mira(ox, oy, oz, dx, dy, dz, lontano = 200)` | la prima persona sulla traiettoria (direzione lunga 1): `{ rif, t, x, y, z }` oppure `null`. I bambini non fermano il colpo e non tornano mai. L'oggetto è riusato: leggilo subito |
| `persone.vicine(x, z, r, lista = [])` | aggiunge a `lista` i `rif` colpibili entro `r` metri e la torna (per le granate) |

Basta **una** delle due strade: chiamare `persone.butta(rif, …)`, oppure mandare `colpito` con `chi: 'gente'` e `rif` di una persona: le feste lo ascoltano e la buttano da sole (se è già a terra non succede niente due volte). Le feste ascoltano anche `sparo` e `paura`: la musica si ferma, ognuno reagisce a modo suo, i bambini escono di scena per primi. I ragazzi delle feste mandano `reato` solo se glielo chiede la storia: il conto con i carabinieri lo tiene chi spara.

**Aggiungere persone** (incontri, storia): `const g = mondo.persone?.gruppo({ G, nome, gente, suolo: (x, z) => y, ostacoli: [{ x, z, w, d, giro }] })`. `G` è un `Object3D` già in scena, `gente` è una lista di `{ tipo, fa, x, z, giro, y, m, cose: [['R', 'boccale']] }` nel sistema di `G`; ogni voce di `g.gente` ha `corpo` (pose e bersagli), `rif`, `m`. Tipi: `sciatore`, `sciatrice`, `maestro`, `piumino`, `montanaro`, `nonno`, `nonna`, `tirolese`, `dirndl`, `cameriera`, `cameriere`, `anni80`, `mucca`, `leopardo`, `marmotta`, `dj`, `bagnante`, `bagnina`, `bambino`, `bambina` (`src/persone-guardaroba.js`: lo stesso `seme` dà sempre la stessa persona).

**Movimenti** (`src/movimenti.js`): `AZIONI[fa](corpo, t, m)` scrive i bersagli, `corpo.quadro(dt, riga)` li insegue con molle, tiene i piedi piantati e porta le mani dove servono. Ci sono `sta`, `parla`, `beve`, `balla`, `siede` (`fa2`: `mangia`, `canta`, `dorme`, `batte`, `scarponi`), `abbraccio`, `trenino`, `brinda`, `scigrappa`, `instabile`, `selfie`, `fuma`, `scalda`, `sdraio`, `vassoio`, `dj`, `fisa`, `bagno`, `male`, `trema`, `angelo`, `gioca`, `paura`. Una recita tutta sua passa da `recita(p, dt, persone)` (esempi in `src/follie.js`).

**Caschi**: solo a chi ha i capelli che ci stanno dentro (`spec.casco`); ricci, lunghi e coda portano la fascetta. I modelli sono quelli di `src/caschi.js`, scelti in `ADDOSSO` (`src/persone-cose.js`) con due finezze (vicino, lontano: `casco` e `caschi` in `QUALITA`); `prove/volti.mjs` controlla che testa e capelli ci stiano dentro.

**Livelli**: tutti i numeri (quante persone intere, a che distanza cambiano, ogni quanto si muovono, ombre, trame, invitati in più) stanno in `QUALITA` di `src/persone.js`: `leggera`, `media`, `alta`, `ultra`. `persone.qualita('alta')` li cambia mentre si gioca; se c'è `src/qualita.js` si usa il suo `ora.gente` e si ascolta `suCambio`. Le stoffe a 2048 (`public/gente/alta`, 2,9 MB) le scarica solo `ultra` e restano fuori dalla copia per giocare senza rete.

## Eventi della montagna (`mondo.montagna`, `src/regia-montagna.js`)
Aereo col pacco, aereo che atterra, mongolfiera con la fune, marmotta gonfiabile, fiaccolata, vassoi: uno per volta, con almeno due minuti e mezzo di quiete in mezzo. Mai in Scuola, giro dimostrativo, primi passi e gare; non cominciano durante dialoghi, missioni, inseguimenti, sfide e in seggiovia.
- **Premi e suoni si prendono dal fatto**: nell'ascolto di `vivo.su('pacco', (d) => …)` si mette `d.preso = true` e la regia non dà le monete; `d.suonato = true` e non fa il suono di ripiego. Se nessuno risponde, monete e note le dà lei.
- Si legge `mondo.montagna.regia.ora?.id` (evento in corso) e `mondo.montagna.aereo.E.volo` (posizione e velocità dell'aereo). `mondo.montagna.parti('aereo')` lo fa partire subito, se qui e adesso si può.
- Un evento nuovo è `{ id, peso, riposo, adatto(k), inizia(k), passo(dt, k), disegna(dt, camera), attivo, chiudi(), salva(), riprendi(q) }` aggiunto a `eventi`. Resta in `io.record.montagna` quello che è a terra e il pacco ancora in volo.
- Prove: `node prove/aereo.mjs lanci|esiti|vista|regia|altre|neve|gente|scena`.

## Una scena per volta
`vivo.occupa(nome, peso)` prima di prendersi schermo, voce o camera; `vivo.lascia(nome)` alla fine. Pesi: incontro 1, rifugio 2, missione 2, arresto 3, finale 4.

## Memoria (in `io`, salvata con `memoria`)
`io.monete` c'è già: si paga con quelle. Nuovi: `io.vita = { energia, zaino: { id: quanti }, caldo, ebbro }`, `io.trama` (missioni; `io.storia` è già lo storico delle discese, non toccarlo), `io.sangue` (acceso; interruttore nel menu).

## Convivere con storia e incontri
- `S.fermati` è vero durante un dialogo o una missione: chi mette altro in pista (cubi, cartelli, percorsi) si fa da parte. `segnali.zitti` spegne i cartellini di gare e stelle.
- Un dialogo occupa `incontro` (peso 1), una missione `missione` (peso 2): chi occupa con un peso più alto li chiude puliti, e la missione resta da rifare.
- `S.R.extra.vivi.H` è il copione: `H.storia.ora` la missione in corso, `H.dialogo` il dialogo aperto. Si legge, non si scrive.
- Chi ascolta `comando` solo per parlare lo dichiara nella funzione (`soli: ['parla', 'si', 'no']`, come in `src/copione.js`): con le levette si accendono allora solo parla, sì e no, senza mira e colpo.
- Le missioni leggono `sparo` (spaventa il camoscio e chi pedini) e `ricercato`; non mandano `fine`.

## Cielo, ora e tempo (`mondo.cielo`, `src/cielo.js`)
```js
mondo.cielo.ora(18.2, 60)          // arriva alle 18:12 in un minuto; senza secondi cambia subito; ora() dice che ora è
mondo.cielo.meteo('nevicata', 40)  // sereno · variabile · velato · coperto · nevicata · bufera · nebbia; meteo() dice che tempo fa
mondo.cielo.auto = false           // chi racconta una storia ferma il pomeriggio e il tempo che cambiano da soli; poi rimette true
```
- `mondo` qui è il mondo aperto (`scena.ap`). Il sole sorge verso le 6:50 e tramonta verso le 17:40; luce d'oro dalle 16:30, crepuscolo fino alle 18:40, poi notte piena con luna e finestre accese.
- **Chi vuole il buio chiama `ora`**: sole, luna, neve, foschia, finestre, insegne ed esposizione seguono insieme. Non scurire a parte luci, nebbia o materiali: si scurirebbe due volte.
- Le finestre e le lampade leggono `LUCE.uGiorno` (y = finestre accese, w = notte 0-1). Il chiarore sulla neve attorno ai rifugi lo mette il cielo da solo.

## La nevicata (`mondo.nevicata`, `src/nevicata.js`)
Quando il tempo è `nevicata` o `bufera` la neve si accumula da sola, e quando smette se ne va piano. Quattro numeri da 0 a 1: `posata` (tetti, staccionate, tavoli, sassi, rami), `addosso` (persone, mezzi, animali), `pista` (la fresca sul battuto, fino a 17 cm), `fuori` (in più fuori pista, fino a 26 cm).
```js
mondo.nevicata.imposta({ posata: 1, addosso: 0.6, pista: 1, fuori: 1 })  // subito, senza aspettare
mondo.nevicata.sotto(x, z, margine)                                      // metri di neve nuova in quel punto
```
- Un oggetto nuovo non deve fare niente: ci si posa da sola sulle facce in su. Sotto tetti di rifugi, stazioni e case del paese non nevica (li disegna `src/suolo.js`).
- Un materiale che non deve imbiancarsi: terzo numero, `materiale.userData.insieme = [colori, piede, 0]`.
- Chi scrive uno shader da sé (`insieme = [0, 0]`) legge `uFresca`: x posata, y pista, z quanta ne cade adesso, w fuori.
- La fisica la legge `src/neve.js`: con la fresca si affonda, si frena, si fa polvere e il ghiaccio sparisce.
- `nevicata.pesta(x, z)` pesta la neve in un punto, `pestata(x, z)` dice quanto lo è (0-1), `umida` quanto il sole l'ha bagnata. Chi scia arriva con `d.pestata` e `d.pesante`.
- **Un colpo fa cadere la neve**: chi fa sbattere qualcosa chiama già `urti.suona(materia, forza, x, z)`, e basta quello. Se sai com'è fatta la cosa aggiungi in fondo `{ base, alto, largo }`. Senza suono: `mondo.nevicata.scuoti(x, z, { base, alto, largo, forza, vx, vz })`. Lì la neve sparisce davvero e ricresce nevicando.
- **Un fuoco acceso** scioglie la neve attorno: `mondo.nevicata.scrollata.calore(x, y, z, r)`, da ripetere almeno ogni due secondi finché arde; `y` è la quota da terra, ne vale uno per volta.
- **Impronte e scie sul legno** (`src/orme-legno.js`, `mondo.nevicata.legno`): scarponi, sci, tavola e gente le lasciano da soli su terrazze e gradini, con ogni tempo se c'è un velo di neve o se la neve è sotto le suole. Per altre cose: `striscia(x0, z0, x1, z1, quota, mezzaLarghezza, quanto 0..1)`.
- **Le terrazze dei rifugi si calpestano a piedi** (`src/terrazze-piedi.js`): `mondo.terrazze.trova(x, z, quota)` dice se c'è un piano, e a che altezza. Si sale dai varchi di `terrazza` (`edile.js`).
- **Scritte, adesivi e vetri** (materiali trasparenti): quelli con una trama sono disegni appoggiati, e la neve li copre; quelli senza sono vetri, funi e teli, e la neve ci si posa sopra. Per decidere tu: `userData.insieme = [colori, piede, neve]`, con neve −1, 0 o 1. Censimento di tutti i materiali: `node prove/neve-ovunque.mjs`.
- Il tasto «Tempo» della cartina ferma il tempo scelto (`TEMPO.scelto`, `src/aspetto.js`). Le storie mettono `cielo.auto = false` e comandano loro.
- Prova: `node prove/nevicata.mjs` (i conti), `node prove/nevicata.mjs foto cartella` (le viste, e che nessun punto dello schermo resti senza valore).

### Il vento (`VENTO`, `src/vento.js`)
`VENTO.brezza` e `VENTO.qui` sono l'aria: ci si muovono rami, bandiere e suono. `VENTO.vela` è quanta neve sollevata si vede: una foschia tenue, quasi sempre zero fuori dalla bufera. Chi vuole mostrare il vento sulla neve usi `vela`, non `brezza`. Per provarla: `prove/foschia-vento.js`.

### La bufera (`mondo.nevicata.bufera`, `src/bufera.js`)
Si accende da sola con `mondo.cielo.meteo('bufera')`. Il vento frena, spinge e sposta chi scia e chi cammina; a ogni raffica porta via cose leggere dai tavoli, qualche berretto, e rovescia sdraio, lavagne, slitte, tavolini e ombrelloni aperti. Dietro una casa si è al riparo.
- `bufera.in(x, z)` dà `[vx, vz, metri al secondo]` in quel punto (sempre lo stesso vettore: copialo se ti serve). `bufera.forza` 0-1, `d.raffica` 0-1 quanto la sente chi gioca.
- Le cose sfuse (`persone.sfuse`) sono spinte dal vento finché si muovono: chi ha `aria` alta in `ROBA` corre lontano. Un mobile nuovo si rovescia se il suo tipo sta in `VOLA`. Vicino ai bambini e a chi è seduto non si muove niente di pesante.
- Quanto porta via lo decide il livello (`PORTA`). Prova: `node prove/bufera.mjs` (i conti), `node prove/bufera.mjs foto cartella`.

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
| una cosa lucida che specchia quello che ha attorno | niente: basta un materiale `MeshStandard` o `MeshPhysical` opaco con `roughness` sotto 0,46 (o `clearcoat`); più è bassa, più specchia |
| quota giusta | `ap.altezza(x, z)` |

- Chi disegna già l'ombra negli angoli dentro il modello (`occlusione.js`) scurisca solo gli angoli suoi: l'ombra al piede la mette `src/contatti.js`.
- I costi stanno tutti in `ASPETTO` (`src/aspetto.js`), un numero per voce, con la tabella `LIVELLI`. Una trama nuova del paesaggio passa da `nitida(trama)`.
- I riflessi li cerca un raggio sullo schermo (`mSpecchi` in `src/finitura.js`), a mezza misura e solo sui punti lucidi: quanti passi fa sta in `specchi` (`src/qualita.js`, 0 = spento). Un materiale lucido lo scrive da solo nel quarto canale della foto: chi disegna una cosa opaca con un suo `gl_FragColor.a` lo lasci a 1. Prova: `node prove/riflessi.mjs`.
- L'occhio si abitua: `cielo.occhio` moltiplica l'esposizione all'ombra dei monti e delle nuvole e nel bosco fitto (da 1 a 1,42). `cielo.monti.ombraIn(x, y, z)` dice da 0 a 1 quanto un punto è all'ombra di un monte.
- Prove: `node prove/amalgama.mjs cartella [viste]` scatta le viste fisse (`ORA=18 METEO=nevicata LIVELLO=leggera`); `node prove/appoggi.mjs` cerca ciò che galleggia o è sepolto e deve finire a zero.

## Misura
- Scorre sangue, ma i bambini e i gruppi della scuola di sci non si possono mirare né colpire: se si spara, escono di scena. Nessuna tortura, nessun premio. Arti che si staccano e ferite aperte (chieste il 26/12) solo sugli adulti, solo da vicinissimo o con uno scoppio, solo col sangue acceso.
- Niente stemmi, marchi o persone vere. I carabinieri si capiscono dalla divisa blu con la banda rossa.
- Nessun vicolo cieco: senza monete, senza forze o in arresto si riparte sempre (da un rifugio; dopo un arresto dalla stazione a valle più vicina), con la guida che dice dove andare.
- Il quadro resta entro i 60 al secondo del Pixel 10 Pro XL: poche animazioni vicine, il resto semplificato, niente memoria nuova a ogni quadro.

## Prove su un altro computer
`CHROME=/percorso/di/chrome ANGOLO=swiftshader node prove/avventura.mjs` (server: `node node_modules/vite/bin/vite.js --port 5410 --strictPort`). Senza queste variabili valgono i percorsi di Windows.

Le prove dell'azione: `node prove/armi.mjs` (oppure solo `conti`, `gioco`, `corpo`, o una parte: `gioco:arresto,fuga`), `node prove/caccia.mjs 30` per la tabella degli inseguimenti, `node prove/armi-foto.mjs cartella sangue caduta caccia` per le foto.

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
- **Oggetti di pista da un metro** (`src/sostanze.js`, `src/banco.js`): `ARREDO.sfuma` fa morire i bordi della neve posata a granelli invece che con un taglio (per la sostanza `neve` l'alfa del vertice vuol dire «quanto è già svanita»; si dà con `uv: B.svanisce(f, coordinate)`); `ARREDO.nitide` ricalca i contorni delle scritte quando la stampa è ingrandita oltre la sua grana. Tutti e due si possono spegnere sui telefoni lenti. `B.filo()` è il cordone sottile di neve sui bordi stretti. Chi ha due gambe si posa con `dueGambe()` in `cartelli.js`: si misura il terreno sotto le gambe, non nel mezzo. Foglio: `prove/fogli/da-vicinissimo.jpg`.
- **Zaini** (`src/zaini.js`): cuciti sulla giacca con le stesse ossa, quindi non c'è nessuna posizione da regolare. `sciatore.zaino` ha `riempi(0–1)`, `apri()`, `chiudi()`, `porta(oggetto)` (sci in diagonale), e i punti `mano` (dove si fruga) e `termos`, che seguono il busto. `sciatore.metti(tipo, colori)` cambia modello: `cresta`, `vetta`, `lampo`, `rullo`, `scuola`; finezza con `QUALITA_ZAINI`. Se cambia la tuta si riadatta da solo; poi va rilanciato `node prove/zaini.mjs`. Sulla seggiola passa da solo sulle ginocchia. Per un altro corpo con lo scheletro: `new Zaino({ gruppo, B: { Spine2 }, scala: 1, pelle, rapporto }, tipo, colori)`.

## Sera sulle terrazze (`src/lanterne.js`)
Lanterne, aloni delle lampadine e lume sulla gente si accendono da soli quando `mondo.sole` si abbassa o si indebolisce sotto metà del suo massimo. Chi fa la notte può deciderlo da fuori: `festa.sera = 0..1` (null = segue il sole). `sera.value` è il valore già ammorbidito, buono per qualunque altro materiale. Di giorno gli aloni non si disegnano.
