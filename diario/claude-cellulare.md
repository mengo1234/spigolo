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

### Consegna del 31 dicembre (sostituisce quella del 30, i cui numeri di apertura e telefono erano sbagliati)
**L'errore.** Nel primo «PRONTO» (b2a7c9ec) `m.ombra` in `src/fabbrica.worker.js` voleva dire due cose, e l'operaio degli edifici andava in errore: i rifugi li montava la pagina, più piano e con maglie più pesanti, sul PC e col nome del telefono. Le misure fatte così non valgono. Corretto dalla regia (7daff3a5, `elencoOmbra`). Ora c'è `prove/edifici-telefono.mjs`: 15 modelli su 15 dall'operaio, stessi pezzi e stesse ombre del computer, ombra corta contro piena 0,01-0,19% di punti diversi; sul codice sbagliato è rossa. Nel gioco intero sul telefono emulato 14 rifugi su 14.

«Mac» è sempre il Mac virtuale di GitHub: dice chi pesa, non quanto va un computer o un telefono vero.

**Stoffe strette** (giro 52766534996, prima dell'errore): memoria 256 → 96 MB a 2048, 64 → 24 a 1024; foto uguali; festa -0,3 ms, paese +0,7, dentro il rumore. `src/stoffe-strette.js` usa un posto per livello. Aprendo il gioco intero il passo `sale` più lungo è 89-671 ms su main 9fd5c85d e 52-248 nel ramo (sei aperture per parte, giri 52854800123 e 52869304720).

**Apertura sul computer** (`prove/spigolo-cellulare-apertura.mjs`, 1920×1080, Ultra). Dietro al sipario la scheda riceveva tutto insieme. Ora sui Mac, come sull'iPhone, cinque programmi mai visti per fotogramma (`G.piano` in `src/scena.js`).

| Fermate più lunghe, tre aperture a giro | sipario | primi secondi di gioco | dal pulsante alla pista |
|---|---|---|---|
| main 9fd5c85d (52869304720) | 9,5-11,1 s | 1,5-2,1 s | 77-113 s |
| ramo, prima di unire main | 3,0-4,2 s | 1,9 · 2,1 · 4,8 s | 69-95 s |
| main ba955655, che ha già il sipario a pezzi (52872411352, col profilo acceso) | 3,8-8,1 s | 1,4 · 4,4 · 4,2 s | 59-126 s |
| ramo unito, stesso giro | 3,0-3,4 s | 2,2 · 1,8 · 1,6 s | 58-73 s |

- `COPIA.piano` (rileggere i vertici aspettando un segno) NON funziona: sul Mac la lettura aspetta lo stesso tutta la scheda, 3,2 s in gioco. Tolto. Ora la copia dei pezzi di chi scia resta nella pagina finché l'operaio non l'ha usata (`COPIA.serve` in `src/una-copia.js`, `daTenere` in `src/tu-elenchi-dati.js`).
- Le fermate lunghe viste ancora in gioco sono `getProgramInfoLog`: si aspetta che un programma sia nato. Succede anche su main. Non toccato.

**Telefono** emulato, Media, 851 × 1710 su 1344 × 2700, 1,9 punti per punto della pagina: uguale a prima. main 9fd5c85d → ramo, due giri coi rifugi a posto (52857849117 · 52865389482), prima di unire main:

| | Pista | Paese | Festa | Bosco |
|---|---|---|---|---|
| Scheda, ms | 26,6 → 22,2 · 28,2 → 22,0 | 56,0 → 51,8 · 45,3 → 40,0 | 72,2 → 68,2 · 90,3 → 72,5 | 45,7 → **46,9** · 48,1 → 43,7 |
| Triangoli, milioni | 1,32 → 1,13 · 1,23 → 1,08 | 4,00 → 3,94 · 4,13 → 3,40 | 4,98 → 3,80 · 5,13 → 4,40 | 3,10 → 2,31 · 2,50 → 2,36 |
| Memoria scheda, MB | 746 → 663 · 699 → 639 | 833 → 815 · 781 → 754 | 1023 → 1012 · 1010 → 984 | 845 → 693 · 720 → **851** |
| Fotogrammi in 6 s | 61 → 57 · 22 → 22 | 57 → **49** · 96 → 164 | 45 → **28** · 48 → **38** | 110 → **74** · 96 → **85** |
| `?provatelefono`, fps, secondo giro | 4,3 → 6,3 | 0,6 → 0,4 | 4,0 → 4,1 | 6,7 → **5,8** |

Entrata pari: 59 → 58 s e 41 → 41 s. Nel primo giro `?provatelefono` non si confronta: il ramo era sceso a Leggera, main no.
Le domande alla scheda (`getParameter`) costavano 21-151 ms a fotogramma in Pista e 22-59 in Paese: sparite.

**Prove** sul codice unito: costruzione e 13 prove verdi in nuvola (52872458923), fra cui protetti-urti e bambini-salvi. Prima di unire main, sul Mac: comandi e salite verdi.

**Difetti rimasti**
- «Fluido sul telefono» NON è dimostrato: la scheda lavora meno, ma `?provatelefono` è quasi pari. Manca un telefono vero: aprire il gioco con `?provatelefono`, un minuto, e fotografare la tabella.
- Festa e Bosco fanno meno fotogrammi in tutti e due i giri. Accertato dopo: è la misura, succede anche con lo stesso codice due volte (vedi la seconda consegna).
- Festa sul telefono circa 1 GB di scheda, l'obiettivo era 900 MB.
- In copertina restano fermate di 4-6 s mentre nasce il mondo, come su main.
- `prove/fiato.mjs` rossa sul Mac per «i piatti con la levetta», anche su main. `prove/avventura.mjs`: a volte scadono i 90 s dell'ingresso (visto anche su un altro ramo); quando passa scrive un errore di `src/tunnel-ghiaccio.js:34` chiamato da `src/sci-in-caduta.js`, anche su main. Non toccati.
- Foto del Mac non guardate a occhio: da qui gli archivi non si scaricano.

**Da misurare sul PC** (Radeon), quando Fabio lo dice: `MISURA=1920x1080 node strumenti/turno-pc.mjs stoffe --minuti 14 -- node prove/stoffe-ms.mjs`.
Pronti e non applicati: carta del rilievo vicina a 2048 -64 MB (servono le foto dei versanti), percorsi segreti -93, pinze doppie -16, numeri a 16 bit circa -90.

Per chi lancia i giri: `giro-mac.sh` parte solo se cambia `prove/spigolo-mac.txt`. Due giri di fila con lo stesso modo e lo stesso main non fanno partire niente, senza dirlo.

### Seconda consegna del 31 dicembre: memoria e misure
**Stoffe e muri stretti sul telefono** (`src/stoffe-telefono.js`). La pila stretta dei computer, nel formato dei telefoni (EAC, due canali da otto gradini per riquadro). Un pezzetto per fotogramma, senza immagini in più per i programmi.

| | Prima | Ora | Differenza in foto, media su 255 |
|---|---|---|---|
| Stoffe della gente, 1024 | 64 MB | 24 MB | 0,05-0,17 sulle persone (`TELEFONO=1 prove/stoffe-strette.mjs`) |
| Rilievo dei muri, 1024 | 43 MB | 16 MB | 0,16-0,37 (`prove/muri-telefono.mjs`, nuova) |

I fogli interi restano nella memoria del gioco: se cambiando app la scheda perde tutto si torna a quelli, poi si stringono di nuovo. Nelle due prove le foto dopo sono identiche.

**Difetto vecchio corretto.** Dopo aver perso la scheda i muri tornavano coi colori sbagliati: i loro fogli si richiedevano tutti insieme e three.js non li sa mandare. Ora uno per uno (`risaliMuri` in `src/disegni.js`). Visto nella prova, non in partita.

**Il magazzino conta anche le pile strette** (`userData.pesa`): prima valevano zero e credeva di avere più posto.

Mac di GitHub, telefono emulato, main 44eafb7c → ramo (giro 53038305831), memoria della scheda in MB:

| | Pista | Paese | Festa | Bosco |
|---|---|---|---|---|
| Appena arrivati | 670 → 614 | 808 → 727 | 803 → 800 | 761 → 809 |
| All'inizio della sosta | 623 → 575 | 789 → 724 | 897 → **965** | 653 → 711 |
| Dopo mezzo minuto | 518 → 583 | 767 → 708 | 890 → 865 | 639 → 600 |

Alla Festa le immagini scendono da 663 a 595 MB (653 → 599 nel giro 53026326996). Il totale scende meno, perché le forme sulla scheda cambiano da un giro all'altro: 37 MB in più nel ramo, e per un momento si passa ancora il traguardo dei 900. Le stoffe pesano sempre 68 MB in meno insieme ai muri; il resto è rumore del giro.

**I fotogrammi sui Mac virtuali non si confrontano.** Lo stesso codice due volte (giro 53022677619): Festa 53 e 38 fotogrammi in 6 s, Bosco 2,0 e 8,4 fps in `?provatelefono`. Il calo di Festa e Bosco scritto nella consegna di prima esce anche senza cambiare niente: non prova un difetto. Reggono meglio il lavoro della scheda (entro il 10% circa) e il peso delle singole immagini.

**Primi secondi di gioco.** Le fermate di circa 4 s su `getProgramInfoLog` c'erano solo nella prova: la versione di sviluppo legge gli errori di ogni programma, quella pubblicata no. Sonda corretta. Tre aperture per parte (giro 53029938485), fermata più lunga: gioco 1,3 · 1,4 · 1,3 s su main e 1,4 · 1,7 · 0,75 nel ramo; sipario 2,3 · 5,6 · 2,1 e 3,4 · 3,7 · 3,1; copertina 6,0 · 5,8 · 3,9 e 3,6 · 3,6 · 4,1. Pari. Le pause rimaste sono divise fra tanti lavori.
Per lo stesso motivo le fermate in gioco delle tabelle più sopra sono più lunghe del vero, da tutte e due le parti.

**Prove.** Nuvola 53029994659 su cc99871e (main compreso): costruzione e 14 verdi su 14, fra cui protetti-urti e bambini-salvi; dopo sono cambiati solo la sonda e i diari. `edifici-arrivano` in nuvola è rossa perché vuole un server già acceso: col server 15 su 15. Mac: salite verdi; `comandi` è caduta una volta nella parte della tastiera («Waiting failed», causa non trovata), poi verde 3 su 3 su main e 3 su 3 nel ramo.

**Difetti rimasti**
- «Fluido sul telefono» non è dimostrato: serve un telefono vero con `?provatelefono`.
- Alla Festa per qualche secondo si passano ancora i 900 MB.
- Le due prove di come si torna dopo aver perso la scheda sono in studio, non in partita né su un telefono.
- `prove/fiato.mjs` rossa sul Mac, anche su main, per «i lupi» e «i piatti con la levetta».
- Foto del gioco sui Mac non guardate: da qui non si scaricano. Vista solo quella dei muri in studio.
