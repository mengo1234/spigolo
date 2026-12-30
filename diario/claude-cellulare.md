# Spigolo sul cellulare (30 dicembre 2026)

Fabio: «ovviamente ottimizzando e spremendo il massimo, però non deve laggare minimamente e non devo vedere proprio tutto sgranato».

## Da dove si partiva
Emulato, non misurato su un telefono vero: Chrome senza scheda video su Linux, schermo da 3 punti per punto della pagina. Triangoli, chiamate, memoria e foto valgono; i tempi no.

| Posto (livello Media) | Punti disegnati | dello schermo | Triangoli | di cui ombre | Chiamate | Memoria scheda |
|---|---|---|---|---|---|---|
| Pista, Pixel in piedi | 627 × 1260 | 47% per lato | 1,45 M | 0,67 M | 230 | 999 MB |
| Paese (ma guardava il bosco: posto corretto dopo) | 627 × 1260 | 47% | 1,48 M | 0,36 M | 209 | 1.044 MB |
| Bosco | 627 × 1260 | 47% | 2,50 M | 0,35 M | 383 | 1.083 MB |
| Festa, iPhone in piedi | 562 × 1036 | 47% | 3,3 M | 1,05 M | 317 | 1.147 MB |
| Pista, Pixel di traverso, Leggera | 997 × 400 | 33% | 1,15 M | 0,31 M | 257 | 861 MB |

- **Lo sgranato** veniva da qui: a Leggera ogni punto calcolato ne copriva nove dello schermo, e l'automatico poteva scendere fino al 27% per lato. Non c'era un minimo.
- **Alla prima apertura** si scaricavano 198,5 MB in anticipo, mentre si giocava.

## Decisioni
- **Un minimo di punti** (`mano` in `src/qualita.js`): 1,75 per punto della pagina a Media, 1,5 a Leggera. Scelto guardando la stessa inquadratura ferma a 1,12 · 1,4 · 1,75 · 2 · 2,25 · 3: a 1,4 bastoncini e zaino hanno ancora la scaletta, a 1,75 no, oltre si guadagna poco. Le scritte sono sempre alla risoluzione piena.
- **Si scende di passo, non di punti** (`src/ritmo.js`): sul telefono 60, poi 40 (schermi da 120), poi 30, sempre regolari. Per risalire si prova, e ogni volta che va male si aspetta di più. La grafica non sale mentre il passo è tirato, e se salendo costa fotogrammi torna indietro.
- **Scaricare solo quello che serve** (`corto=1` in `vite.config.js`): 40,6 MB alla prima apertura; il resto resta salvato la prima volta che si usa. In Impostazioni, Gioco, «Senza rete» scarica tutto. Sul computer niente di diverso.
- **Ombre con meno triangoli** (`src/ombre-magre.js`): un punto della carta è largo 4 cm, le maglie erano da millimetri. Solo telefono.

## Prove
`prove/ritmo.mjs`, `prove/qualita.mjs`, `prove/impostazioni.mjs`, `prove/ombre-magre.mjs`; dopo `vite build`: `prove/telefono-offline.mjs`, `aggiorna-offline`, `voci-offline`, `tute-offline`.
Emulata: `bash strumenti/cellulare-qui.sh dopo`. Sul telefono di Fabio: indirizzo del gioco con `?provatelefono` in fondo, un minuto, si fotografa la tabella (`&minuti=15` per il caldo).

## Il sarto acceso anche sul telefono
Tagliare e cucire i vestiti della gente sono 10,7 secondi di conti sul PC di Fabio (`vestiti` 4,6, `scoperti` 6,1), con un picco di 178 MB. Sui telefoni l'operaio era spento per risparmiare memoria, e quei conti cadevano sul filo principale mentre si sciava: nel profilo del Mac virtuale 72 ms per fotogramma in pista. Acceso, tiene una ventina di MB e dà le stesse 126 maglie, numero per numero (`prove/sarto-fuori.mjs`). Il suo file ora è anche in `sw.js`: prima ne era escluso, e senza rete si sarebbe tornati a cucire sul filo principale.

## Da dove parte ogni telefono (`indovina` in `src/qualita.js`)
- Buono (Pixel 10, iPhone, Adreno 740 e oltre, Immortalis, Xclipse 9xx): Media piena.
- Medio: Media con meno punti (1,75). Debole, o con 2 GB: Leggera (1,5).
- Nessuno parte da Alta: se non la regge scende mentre si scia. Chi ha agio ci sale da solo.
- I tablet Android ora contano come telefoni: il browser dice `mobile: false`.

## Numeri da non usare
- **«Prova di Fabio» sui Mac di GitHub prima del giro 52662538049**: la sonda si presentava solo col nome da Android, il gioco si credeva su un computer e disegnava 358 × 720. Le quattro scene della sonda invece erano giuste (`telefono true`). Ora la pagina scrive «Telefono» o «Computer».
- I fps dei Mac virtuali ballano molto da un giro all'altro (in Pista il processore è passato da 29 a 53 ms con codice quasi uguale): servono a capire chi pesa, non quanto va un telefono.
- Fino a qui **nessuna misura su un telefono vero**.

## Ombre magre: viste uguali
Stesso istante fermo, elenco magro contro elenco vero (`MAGRE=1` nella sonda), in Pista, Bosco, Festa e Paese. In Pista 1,14 milioni di triangoli contro 1,25; la differenza, ingrandita otto volte, è un filo sul bordo dell'ombra. Negli altri tre posti cambia quanto cambia l'immagine da sola fra due foto. La preparazione prende al massimo un millesimo per fotogramma mentre si gioca (prima 6: alla festa si sentiva).

## La memoria della scheda (30 dicembre)
Alla festa, Media, sul Mac: da circa 1,6 GB a 1.079 MB appena arrivati e 976 dopo mezzo minuto (giro 52692972041; Paese 720–760, Pista 590–720, Bosco 630–850). **L'obiettivo era 900 e alla festa non c'è ancora**: mancano il rilievo dei tessuti (64 MB, a 512 ne farebbe 16 ma i vestiti da vicino vanno guardati) e un centinaio di MB di forme vicine alle spalle, che a toglierle si rischia uno scatto girandosi. Solo sul telefono, e senza togliere punti alle immagini che si vedono (tranne il rilievo della tuta, a 1024: lo schermo non ne mostra di più):
- **Il magazzino** (`src/magazzino.js`): scendono dalla scheda le immagini lontane e non viste e, oltre un tetto di 760 MB, anche le forme. Se servono, risalgono prima. Chi è vicino resta anche alle spalle.
- **Trame strette** (`src/strizza.js`): i colori fermi e grandi vengono riscritti dalla scheda stessa in ASTC 4×4, un quarto del peso. All'avvio un collaudo: se la scheda non la fa bene, non si usa. Esclusi i rilievi (canali indipendenti) e le immagini che ritagliano (alberi, pelo).
- La stanza del negozio si carica a 40 m e non a 85: da lontano basta la scatola di `negozio-casa.js`. Pose dei corpi a 16 bit. Carta delle ombre della copertina buttata.

**Vale anche sul computer**: le stanze del negozio e della Stub'n avevano cinque viste sullo stesso file, e three.js le mandava alla scheda come cinque copie intere. Un elenco per cosa: negozio da 95 a 24 MB, numeri identici punto per punto (`leggi` in `src/stubn-viva.js`).

Difetti trovati prima di consegnare:
- Il magazzino contava il tempo d'orologio. Dopo una pausa lunga fra due fotogrammi (sul telefono: il gioco in secondo piano) credeva che niente servisse più, e buttava terreno e terrazza sotto gli occhi. Ora conta il tempo giocato, un secondo al massimo per fotogramma, e terreno, case e cose vicine non vengono mai saltate.
- Le forme coi numeri in fila (i muri) per lui pesavano zero, e non scendevano mai.

I pantaloni che diventano verdi nelle foto sono il «bravo» del gioco (`evidenzia` in `src/sciatore.js`), non un errore di colore.

Prove: `prove/magazzino.mjs` (Node); `prove/strizza.mjs` (serve un browser: strizza immagini vere e misura quanto cambiano); `MAGAZZINO=1 NOMI=1` nella sonda dice chi occupa la scheda, per nome.

## Aperto: la memoria del gioco
Il gioco tiene 1,8–3,1 GB di memoria normale, in gran parte elenchi di vertici copie di quelli sulla scheda. Sul computer la copia si butta (`una-copia.js`), sul telefono no: il magazzino ne ha bisogno per rimandare su le forme. Nel giro Mac 52685342825, alla fine della «prova di Fabio», il processo grafico è caduto: poco prima la macchina aveva 274 MB liberi in tutto. È il rischio più grosso che resta.

## Solchi e scritte
- Sul battuto il canale dietro gli sci nasceva già profondo: 11 cm in 14 cm di corsa. Ora nasce e finisce a punta in circa un metro (`src/solchi.js`, vale anche sul computer).
- Di traverso il cartello dei mezzi e le frasi lunghe finivano sul contatore dei fotogrammi: spostati (`segnavia.css`, `pulito.css`). `prove/spigolo-schermo.mjs`: nessuna sovrapposizione in piedi, sullo schermo piccolo, col corpo, di traverso e di traverso col corpo.

## Prima e dopo (emulato su Linux senza scheda: contano punti, triangoli, memoria; niente tempi)
| Posto | Punti prima | Punti dopo | Triangoli | di cui ombre | Memoria scheda |
|---|---|---|---|---|---|
| Pista, Pixel in piedi, Media | 627 × 1260 | 851 × 1710 | 1,45 → 1,15 M | 0,67 → 0,25 M | 999 → 999 MB |
| Bosco, Media | 627 × 1260 | 851 × 1710 | 2,50 → 2,31 M | 0,35 → 0,19 M | 1.083 → 1.080 MB |
| Festa, iPhone, Media | 562 × 1036 | 763 × 1406 | 3,3 → 2,79 M | 1,05 → 0,45 M | 1.147 → 957 MB |
| Pista di traverso, Leggera | 997 × 400 | 1595 × 640 | 1,15 → 0,99 M | | 861 → 857 MB |
| Paese (posto corretto, senza un «prima») | | 851 × 1710 | 3,55 M | 0,71 M | 1.216 MB |

Prima apertura: 198,5 → 41,2 MB. Foto del dopo da `main` a ccd26167 (giro 52667657324).

### Prova dell'avvio su iPhone (30 dicembre)
`prove/avvio-iphone.mjs` era rossa su main 382afe76 (`G.libera`). Era la prova rimasta indietro, non il gioco: passava alla guardia una telecamera finta (`{}`) e, da 59d3168e, la guardia ne legge gli strati (`layers`). La preparazione andava in errore e la fila non si svuotava. Nel gioco le telecamere sono sempre quelle di three.js. Ora la prova ne usa una vera; i controlli sono gli stessi.

### Stoffe strette, forme e rilievo (30 dicembre)
Il rilievo delle stoffe della gente passa da 256 a 96 MB sul PC e sui Mac (a 1024 punti da 64 a 24): `src/stoffe-strette.js` lo fa riscrivere alla scheda in BC5, stessi punti, sempre una pila sola. Le pendenze in un foglio per stoffa, l'incavo a coppie in fogli suoi. BC7 con una riga sola per riquadro perdeva 5-9 dB e metà misura 15: scartati. Il telefono non ha BC5 e non cambia. Senza BC5 o se il collaudo non torna resta la pila di prima. Prova: `prove/stoffe-strette.mjs` (sale di posa, da un metro, sole e ombra).
Forme e rilievo: solo numeri, con `prove/memoria-forme.mjs` (il gioco intero: su GitHub, mai sul PC). Alla Festa 652 MB di forme: copie 43, percorsi segreti mai visti 93, normali e colori a 32 bit 195. Le due carte del rilievo non sono copie (8 e 25,6 km); la vicina a 2048 farebbe risparmiare 64 MB con 0,6 cm di errore medio di quota.

Dopo l'unione con main la gente a media distanza legge le stesse stoffe: la lettura è una sola, `LEGGE_STOFFA` in `src/stoffe-strette.js`. Chi scrive un programma nuovo che legge `rilievo` usa `stoffa_()`, altrimenti con la pila stretta l'incavo è sbagliato.
Tempi di apertura delle trame a 2048, prima e dopo: Radeon 890M 1519 e 1562 ms, pezzo più lungo 76 e 72. Sui Mac di GitHub pari in media, ma il pezzo più lungo sale (217-558 ms contro 55-253), sempre alla terza immagine: causa non accertata. Tutto visto nello studio, non in partita.

### Il programma della gente cade su Windows (30 dicembre)
Da `6a6120a42` (tinozza, pelle e costume bagnati) il programma completo della gente non nasce più in Chrome su Windows e la scheda si perde; svelto e ombra nascono. Non è delle stoffe: cade anche main da solo. Si vede con `prove/programmi-nascono.mjs` su una macchina Windows di `giro-nuvola.sh`. `programmi-windows.mjs` non bastava: cronometra fuori da Chrome e lì cadeva solo quello con le ferite. La prova delle stoffe con le foto tutte vuote diceva «differenza 0»: ora le foto devono essere diverse fra loro.

Corretto nel ramo della consegna (`50f260e83`, `67c52bf54`): il 30 dicembre i sette programmi nascono tutti su Windows online, e le stoffe strette sono verdi col programma completo (2048 e 1024).

### Costo per quadro delle stoffe strette e blocco sui Mac (30 dicembre, sera)
**Da misurare sul PC**, quando Fabio lo dice: `MISURA=1920x1080 node strumenti/turno-pc.mjs stoffe --minuti 14 -- node prove/stoffe-ms.mjs`. Festa e paese a gioco fermo, strette e intere a fotogrammi alternati, con il controllo «niente cambia» e il peso di tutta la gente.
Il blocco di 200-280 ms all'apertura sui Mac è la prima scrittura in una pila grande: la scheda azzera tutta la memoria. Succede anche con la pila intera di prima (173-275, una volta 967): `prove/prima-posa.mjs`. Ora i fogli si scrivono insieme, un livello per volta.

### Consegna del 30 dicembre, notte
Prima = main 9fd5c85d. Il ramo contiene tutto main. «Mac» qui è sempre il Mac virtuale di GitHub: i confronti dicono chi pesa, non quanto va un computer o un telefono vero, e ballano molto da un giro all'altro.

**Stoffe strette** (giro Mac 52766534996): memoria 256 → 96 MB a 2048, 64 → 24 a 1024; foto uguali (scarto medio sotto 0,4 su 255); stesse 8 immagini per programma. Nel gioco strette contro intere: festa -0,3 ms, paese +0,7, dentro il rumore (0,4-1,6). Ora `src/stoffe-strette.js` usa un posto per livello invece di uno unico da 96 MB. Aprendo il gioco intero, passo `sale` più lungo: main 173-605 ms, ramo 34-118 (undici aperture per parte).

**Apertura sul computer** (`prove/spigolo-cellulare-apertura.mjs`, 1920×1080, Ultra). Nessuna apertura si è bloccata del tutto, ma dietro al sipario lo schermo stava fermo 9-15 secondi, anche su main. Dopo il primo disegno intero la scheda ha 10-13 secondi di lavoro in coda, e si ferma il primo che le chiede una risposta.
- Togliere solo la rilettura dei vertici di chi scia (`COPIA.piano` in `src/una-copia.js`) non bastava: si fermava il successivo (`checkFramebufferStatus`). Resta, perché non fa aspettare nessuno.
- Il rimedio è quello dell'iPhone, ora anche sui Mac e solo dietro al sipario: cinque programmi mai visti per fotogramma (`G.piano` in `src/scena.js`). Giro 52798212410, tre aperture: fermata più lunga al sipario 14,1 · 14,1 · 11,4 → 3,3 · 3,1 · 3,4 s; dal pulsante alla pista 119 · 127 · 87 → 90 · 79 · 80 s.

**Telefono** (emulato, Media, 851 × 1710 su 1344 × 2700, 1,9 punti per punto della pagina: uguale a prima). Due giri Mac, 52769017578 e 52801680517:

| | Pista | Paese | Festa | Bosco |
|---|---|---|---|---|
| Scheda, ms, primo giro | 25,3 → 22,9 | 54,7 → 52,0 | 70,7 → 58,9 | 46,2 → 41,9 |
| Scheda, ms, secondo giro | 24,8 → 22,4 | 43,9 → **54,0** | 73,4 → 65,0 | 42,6 → 38,3 * |
| Triangoli, milioni, secondo giro | 1,25 → 1,12 | 4,00 → 3,97 | 4,99 → 4,23 | 2,35 → 2,23 |
| `?provatelefono`, fps, primo giro | 4,6 → 6,5 | 1,9 → 5,8 | 5,0 → 5,2 | 6,3 → **5,0** |
| `?provatelefono`, fps, secondo giro | 9,6 → 10,1 | 11,0 → 14,7 | 4,1 → 8,4 | 9,5 → 10,7 |
| Scatto più lungo, s, secondo giro | 0,3 → **1,6** | 1,7 → 0,25 | 2,5 → 1,25 | 2,7 → 2,1 |
| Memoria scheda, MB, secondo giro | 564 → **687** | 779 → **812** | 1029 → **1095** | 1380 → 889 * |

\* Nel secondo giro, su main, la scheda virtuale è caduta fra Festa e Bosco: quel «prima» del Bosco vale poco. Nel ramo non è caduta.
Entrata: 61 → 39 s e 52 → 35 s. Nel secondo giro la prova è scesa da sola a Leggera (672 × 1350, 1,5 punti per punto della pagina) in tutte e due le versioni.
Che cosa è cambiato: three.js non chiede più alla scheda valori che sa già (`src/senza-domande.js`, 37-46 ms di attesa per fotogramma tolti nel primo giro); il vento legge la quota una volta per nodo (`src/tracce.js`); chi scia usa elenchi corti anche sul telefono (178 → 109 mila triangoli); ombre delle case corte già dall'operaio; i conti di chi scia stanno nell'operaio.
Nitidezza: stesso numero di punti. Elenchi corti e ombre magre contro interi, stesso istante, su Linux: Paese 0,02% e 0,002% dei punti diversi. Festa non conclusiva: due foto uguali cambiano altrettanto.

**Prove**: costruzione e 12 prove verdi in nuvola (52801742526), fra cui protetti-urti e bambini-salvi. Sul Mac comandi e salite verdi, avventura passa.

**Difetti rimasti**
- «Fluido sul telefono» non è dimostrato: è più leggero, ma manca un telefono vero. Aprire il gioco con `?provatelefono`, un minuto, e fotografare la tabella.
- Memoria della scheda sul telefono: in 5 confronti su 7 è salita, di 33-129 MB (Pista e Paese, nel primo giro, erano scese). Alla Festa circa 1,1 GB, l'obiettivo era 900. Causa non accertata.
- All'apertura restano fermate di 3-6 s mentre la copertina prepara il mondo (visi della gente, stazioni, strade), come su main. Nei primi 15 s di gioco se ne vedono ancora: ultimo giro main 1,4-3,0 s, ramo 1,3-4,6. Il ramo lì potrebbe essere peggio: non accertato.
- `prove/fiato.mjs` rossa sul Mac per «i piatti con la levetta», anche su main (2 volte su 2). «I lupi arrivano prima del titolo» una volta a 13,0 contro il limite di 13; le altre 11,3-12,7.
- `prove/avventura.mjs`: a volte scade l'attesa di 90 s all'ingresso (visto anche su un altro ramo). In partita scrive un errore di `src/tunnel-ghiaccio.js:34` chiamato da `src/sci-in-caduta.js`, anche su main: una quota chiesta fuori dai numeri. Non toccato.
- Foto del Mac non guardate a occhio: gli archivi non si scaricano da qui. Confrontate solo in numeri.

**Da misurare sul PC** (Radeon), quando Fabio lo dice: `MISURA=1920x1080 node strumenti/turno-pc.mjs stoffe --minuti 14 -- node prove/stoffe-ms.mjs`.
Pronti e non applicati: carta del rilievo vicina a 2048 -64 MB (servono le foto dei versanti), percorsi segreti -93, pinze doppie -16, numeri a 16 bit circa -90.

Per chi lancia i giri: `giro-mac.sh` parte solo se cambia `prove/spigolo-mac.txt`. Due «confronto» di fila con lo stesso main non fanno partire niente, senza dirlo.
