# Spigolo

Sciatori: modelli Microsoft Rocketbox (licenza MIT, `public/atleti`). Sfondo alpino: `strumenti/panorama.py` (Blender). Quello sfondo e le quattro piste «inventate» non sono un luogo vero.

**Racines-Giovo** (`src/racines.js`, `public/cielo/racines.jpg` da `strumenti/racines.py`): tracciati, impianti e rifugi © collaboratori di OpenStreetMap (ODbL); terreno dal modello 2,5 m della Provincia autonoma di Bolzano (CC0).
Veri: lunghezza, pendenza tratto per tratto, direzione delle curve sullo sfondo, montagne, posizione dei rifugi, tracciato e nome degli impianti.
Ricostruiti guardando foto pubbliche (nessuna è dentro l'app), verosimili ma non in scala né identici: le stazioni di Enzian, Saxner, Wasserfalleralm, Malga Calice (Jaufen Lift) e della cabinovia Racines-Giovo, una diversa dall'altra; cabine e seggiole; i rifugi Kalcheralm, Saxnerhütte, Waldhütte e Midls Kostn.
Senza foto: la cima di Blosegg (biposto, forse dismessa: non verificato) e il fianco verso valle di alcune stazioni. Un capolinea che cadrebbe in mezzo alla pista è spostato di lato.
Inventati: larghezza e fondo pista, salti, porte, gettoni, alberi vicini, gente, piazzali di neve.
Piste del gioco in `src/piste.js`; il salto vero si riconosce in `src/salto.js`.

**Feste e terrazze**: la gente dei rifugi ha corpi interi con ossa, viso, dita e vestiti cuciti e simulati in `strumenti/gente/` (Blender, dai modelli in `public/atleti`) e cotti in `public/gente` con quattro livelli di dettaglio; si muove con `src/movimenti.js`, si veste con `src/persone-guardaroba.js`, sta sui posti di `src/terrazza.js` e `src/festa.js`; le follie sono in `src/follie.js`. Come si usa: `MONDO_VIVO.md`. Per rifarla: `python3 strumenti/gente/cuci.py pezzi`, poi `cuci` e `alta`. Prove: `prove/feste.mjs` (contatti, muri, bambini), `prove/volti.mjs` (caschi e occhiali nelle misure vere, capelli dentro il casco), `prove/persone.mjs` e `prove/persone-film.mjs` (foto e sequenze; `LIVELLO=ultra`, `alta`, `media`, `leggera`).

**Persone ed edifici**: la gente di piste, seggiovie e code è fatta apposta per stare in tanti (`src/folla.js`: circa 3100 triangoli da vicino e 1300 da lontano, con caschi, maschere, giacche a fantasia, bambini e snowboard; dei modelli Rocketbox usa solo il viso). `node prove/gente.mjs <cartella>` la fotografa e la misura; neve posata e ombre negli angoli in `src/ombre.js`, calcolate a fettine dopo l'avvio.

**Come i posti veri**: forme e colori dei quattordici rifugi (ognuno il suo modello), capannoni delle seggiole ed edificio di partenza della cabinovia sono rifatti guardando Google Maps, satellite e Street View (solo come riferimento: nessuna immagine è dentro l'app). Gli edifici accanto alle stazioni si spostano da soli se la pista del gioco, più larga del vero, li prenderebbe dentro.

**Impianti** (`src/stazioni.js` stazioni una per una, `src/impianti.js` piloni e movimento, `src/veicoli.js` seggiole e cabine, `src/funi.js` funi, `src/arredo.js` reti, portali, cartelli e cannoni): le quattordici stazioni sono rifatte guardando foto pubbliche e panoramiche a 360° (gusci, colori, tetti, casotti, paraventi); la posizione dei casotti e gli arredi minori sono verosimili. Zoccoli, staccionate e neve seguono il terreno vero: ogni stazione riceve `suolo(x, z)` e `corda(z)`. I veicoli fanno un anello solo: in linea vanno a passo costante, in stazione rallentano, girano e riaccelerano; le pulegge girano con la fune e le rulliere si piegano come lei. Sotto chi sale c'è sempre la sua seggiola o cabina. Le stesse linee valgono per le gare. I piloni stanno dove sono davvero (`src/linea.js`, dai punti delle linee di OpenStreetMap con `strumenti/piloni.py`, ODbL); le loro altezze sono calcolate sul terreno, come la posizione dei cannoni. Chi sale, chi scende e l'addetto si muovono (`src/figuranti.js`); la salita vista dal sedile, il dondolio e l'arrivo sono in `src/salita.js`. Paline, corde e reti ai bordi delle piste: `src/bordi.js` (arancione in punta a destra, si piegano e cadono se le prendi). Lungo la strada del passo ci sono le reti paramassi e, dietro la Panorama-Hütte, il guardrail (`src/paramassi.js`; posizione delle reti verosimile, dove la scarpata è alta). Da lontano la fune si assottiglia e la riga di colore dei bordi svanisce. Le distanze a cui si disegna ogni cosa stanno tutte in `src/misure.js`. `node prove/salite.mjs` fa una salita intera su tutti e sette gli impianti. A Racines-Giovo il salone di vetro a monte sta dall'altra parte rispetto al vero, perché le piste del gioco sono più larghe.

**Arredo di pista** (`ARREDO_PISTA.md`): archi gonfiabili e tralicci delle gare, porte snodate, cartelli, reti, cannoni, gatti, motoslitte, snowpark, cubi e monete nascono da un banco di pezzi comune (`src/banco.js`) con un materiale solo (`src/sostanze.js`) e tre livelli di dettaglio (`src/scorta.js`). Nomi e sponsor sono inventati.

**Il paese e i rifugi al loro posto** (`src/paese.js`): ai piedi della cabinovia ci sono Racines di Dentro con la parrocchiale di Sant'Andrea, alberghi, case, masi e stalle, la chiesetta sotto il passo, le strade (compresa la statale del Giovo coi tornanti) e i parcheggi con le macchine. Posizioni, misure e versi sono letti dalle mappe viste dall'alto; facciate, colori e altezze sono disegnati da noi e approssimati (le case secondarie sono tipi ripetuti, non ritratti). Ogni rifugio ha il suo punto e il verso del davanti veri (`POSTI`), spostato di pochi metri dove la pista del gioco lo prenderebbe dentro. La Rinneralm oggi è il Summit Mountain Club.
**Sci, tavole, scarponi e bastoni**: le misure e le forme stanno in `src/attrezzi-forme.js`, i disegni in `src/attrezzi-grafiche.js`, gli attacchi in `src/attacchi.js`, gli scarponi in `src/scarponi.js`. `src/attrezzatura.js` li mette addosso allo sciatore, `src/tavola-3d.js` fa la tavola. Per gli altri c'è `src/attrezzi-gente.js`, con gli stessi disegni in forma leggera: `attrezzo(id, { livello, colori, bastoni, inPiedi })` dà un paio di sci o una tavola, `scarponi(id, livello)` un paio di scarponi, `sceltaGente(n, bimbo)` sceglie per la persona `n`, `posati([...])` unisce tanti attrezzi fermi in una maglia sola. I livelli sono `vicino`, `medio` e `lontano`. In edifici e rastrelliere si usa `C.sci(...)` di `src/edile.js`.

**Edifici pezzo per pezzo**: `src/edile.js` è la cassetta degli attrezzi (muri con finestre incassate, balconi, tetti con la neve spessa, legno e pietra dipinti dal codice), `src/rifugi-veri.js` i quattordici rifugi, `src/case-segni.js` una scheda per ogni casa del paese vista in Street View (piani, tetto, colori, balconi), `src/casa.js` che la monta, `src/quartiere.js` che da vicino scambia le case semplici con quelle montate, `src/biglietteria.js` la sala degli sportelli accanto alla cabinovia, `src/disegni.js` insegne, lavagne e intagli, `src/chiesa.js`, `src/auto.js`, `src/appoggio.js` (neve contro i muri, vialetti, ombra al piede). Le case senza scheda hanno contorno vero e aspetto inventato. Le distanze a cui compaiono i particolari stanno in `DISTANZE` (`edile.js`) e `DISTANZE_PAESE` (`quartiere.js`). Piazzali in piano (`PIAZZE`), rifugi col piazzale più in basso (`piane`) o infilati nel pendio (`dietro`) si descrivono in `src/paese.js`.
**Edifici in rilievo**: la casa nasce due volte. La *base* (`src/edile.js`, ombra negli angoli in `src/occlusione.js`, quanto scurisce lo dice il solo numero `ANGOLI` di `src/ombre.js`) si vede sempre; da vicino le si posano sopra i *pezzi veri* (`src/pezzi.js`): sassi e conci uno per uno coi giunti rientrati e i cantonali che si legano, assi accavallate coi chiodi e i coprifili, tronchi con la crepa da ritiro e gli anelli in testa, travi smussate coi cavicchi, scandole, balaustri, telai, gronde. `edile.js` lascia solo le «commesse» (dov'è un muro, di che tipo, con che buchi); il lavoro lo fa un lavoratore (`src/officina-case.js` dentro `src/fabbrica.worker.js`) e `src/fabbrica.js` posa nella pagina un pezzo a fotogramma. Vetri con la stanza dietro, brina e riflesso di quello che c'è attorno davvero, fumo e neve dei muri in `src/disegni.js`; cumuli dal lato del vento, soglie spalate e riga della gronda in `src/appoggio.js`.
**Livelli degli edifici**: tutti i numeri in `src/edifici-livelli.js` (fin dove si vedono i pezzi, quanti triangoli, lato dei fogli e dei riflessi). Stesso aspetto per tutti: `leggera` telefoni deboli, `media` telefoni forti, `alta` e `ultra` PC, con fogli da 2048 in `public/muri/2k` che un telefono non scarica mai. `?edifici=ultra` lo forza per prova; se c'è `src/qualita.js` comanda lui.
**Fogli dei muri**: li disegna `python3 strumenti/muri.py` (con `2k` quelli per i PC) in `public/muri`, insieme alle forme di sassi, conci e scandole (`src/muri-forme.js`) che servono a `pezzi.js` per metterci sotto il rilievo giusto.

**Qualità della grafica** (`src/qualita.js`, applicata da `scena.applica`): quattro livelli (leggera, media, alta, ultra) in un’unica tabella; in Automatica si misura il fotogramma vero mentre si scia, si scende in fretta e si sale piano, e se il riconoscimento del corpo rallenta la grafica cede per prima. A mano si sceglie nel menu. La tabella guida anche `src/natura.js`, `src/paesaggio-misure.js`, `src/misure.js` e la finezza dello sciatore. Un modulo nuovo legge `qualita.ora` si iscrive con `qualita.suCambio((Q) => …)`, oppure tiene nel proprio file una tabella di numeri per livello con `perLivello(MIE, { leggera: {…}, ultra: {…} })` (esempio in `src/sostanze.js`): dentro solo numeri, mai materiali nuovi. La copertina è una foto (`src/copertina-v.webp`, `-o.webp`) finché il 3D non è pronto (`data-vivo` sul body): se la scena di copertina cambia, vanno rifatte. Prova: `node prove/qualita.mjs`.

**Racines aperta** (`src/aperto.js`, `src/libero.js`, dati in `public/racines` da `strumenti/aperto.py`): tutta la skiarea sul rilievo vero, si scia dove si vuole e gli impianti riportano in cima.
Veri: terreno (5 m vicino, 25, 50 e 100 m le montagne lontane), tracciati e colori delle piste, linee degli impianti, posizione e nome dei rifugi, contorni dei boschi (OpenStreetMap: `Spigolo-dati/lavoro/boschi.py`), contorni degli edifici del paese (`Spigolo-dati/lavoro/edifici.py` poi `node strumenti/edifici.mjs`); tipo e colori delle case a occhio.
Inventati: larghezza delle piste, neve, il singolo albero dentro al bosco (e oltre 5 km dalla zona i boschi si vanno a quota), piazzali, gente.

**Il bosco** (`src/alberi.js`): abete rosso in tre forme, larice spoglio d'inverno (a gruppi), cirmolo verso il limite del bosco (circa 2070 m), alberelli, cespugli, ceppi e tronchi caduti ai margini. Tre livelli di dettaglio che si sfumano: ramo per ramo entro 30 m, sagome incrociate entro 95 m, poi un cartello di due triangoli per albero fino a 1 km. L'ombra la danno sagoma e tronco, non i singoli rami. Sui dossi dove tira vento la neve è sottile e spuntano ciuffi d'erba e sassi (`ventata()`, stesso disegno nel materiale della neve). Brezza sulle chiome, controluce negli aghi, ogni tanto una scarica di neve da un ramo vicino. Poca neve sui rami, come nelle foto invernali di Racines. La proporzione fra le specie e la posizione dei singoli alberi sono inventate.

**Come le cose stanno nella neve** (`src/contatti.js`): una carta vista dall'alto, 64 m attorno a chi scia, con conche, cumuli sopravento, ombra al piede di tronchi, massi, piloni, cannoni e pali, e le orme degli animali; la legge il materiale della neve. `mondo.contatti.aggiungi([[x, z, raggio], …])` aggiunge altre cose. `src/trame-neve.js`: creste del vento, increspature e neve soffice. `src/massi.js`: massi vicini e sassi dei torrenti (`src/pietra.js`: forma, gneiss, neve che risale sul piede). `src/acqua.js`: bacino e torrenti. Distanze e quantità in `src/natura.js` (`regolaNatura`). Orme, massi, cespugli e lastre di ghiaccio sono inventati.

**Animali** (`src/animali.js` e i suoi moduli): cervi e caprioli al margine del bosco, camosci e stambecchi sul ripido in alto, lepri e volpi fuori pista, poche marmotte alla tana, gracchi ai rifugi, aquile sulle creste, quattro bovari, lupi. Forme e pelo sono scolpiti da `strumenti/animali.py` (`python3 strumenti/animali.py cervo`; `BOZZA=1` fa in fretta e in piccolo) e salvati in `public/animali`: niente di scaricato, vedi `LICENZE.md` lì accanto.
`animali-corpo.js` ossa e andature calcolate, zampe ferme dove toccano; `animali-volo.js` uccelli; `animali-disegno.js` pelo a gusci (con una maglia sua, leggera: `strumenti/animali.py pelo` la rifà), tre livelli di dettaglio, maglia fitta solo per il più vicino, tutto a istanze; `animali-tracce.js` orme con la forma di ogni specie, sangue, solchi, ombre sotto le zampe; `animali-crollo.js` caduta fisica sul pendio; `animali-branco.js` lupi; `animali-voci.js` voci; `animali-specie.js` pesi, velocità, prudenza.
`prove/animali.mjs` controlla col calcolo luoghi, fughe, mira, colpi, lupi e tempi (`node prove/animali.mjs cartella luoghi,mira` ne fa solo alcuni); `prove/animali-mondo.mjs` li fotografa dove vivono, `prove/animali-foto.mjs` in posa, `prove/animali-costo.mjs` conta triangoli e chiamate con e senza. Quanti sono e dove di preciso è inventato, secondo le abitudini di ogni specie.

**Orizzonte** (`src/orizzonte.js`, dati `public/racines/orizzonte.dat` e `.webp` da `python -I strumenti/orizzonte.py <cartella Spigolo-dati>`, dopo `paesaggio.py`): oltre i 12,8 km e fino a 60 le catene sono quelle vere, dalle quote Copernicus a 30 m (cinque fogli in `Spigolo-dati/copernicus/`); la rete tiene solo ciò che si vede dal comprensorio. Anche l’angolo austriaco dentro il quadrato viene da lì. L’aria fra le montagne sta in `src/cielo.js`. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Gli enti che lo forniscono non rispondono dell’uso dei dati.

**Montagne, rocce e acqua** (`src/paesaggio.js`, dati `public/racines/paesaggio.dat` e `.json` da `python -I strumenti/paesaggio.py <cartella Spigolo-dati>`): le montagne fino a 12,8 km hanno la forma vera (rilievo della Provincia di Bolzano) con le ombre portate; pareti e sassaie dove il rilievo a 2,5 m è ripido e aspro; il bacino dell'innevamento accanto alla Rinneralm, con la recinzione. Il marmo chiaro delle cime Weißen e il gneiss bruno del resto sono a occhio. Il bosco oltre 1,2 km è fatto di file di abeti (`src/filari.js`) dentro i contorni veri di OpenStreetMap, canaloni delle valanghe compresi, e oltre 3,8 km di colore; i versanti ripidi al sole restano in parte senza neve, come nelle foto. Quanto disegnarne sta in `src/paesaggio-misure.js`. `prove/luoghi.mjs` mette la camera del gioco negli stessi punti e versi delle foto sferiche e di Street View (che si guardano soltanto).
Approssimati o inventati: selle e fianchi delle cime oltre confine (Zuckerhütl–Tribulaun: vere solo posizione e quota delle cime), il bosco oltre 5,2 km (a quota, non dalla mappa), il singolo abete, costole e canalini più piccoli di 25 m, dove la neve è già scivolata via, il contorno del bacino (letto a occhio dalle mappe dall'alto), il singolo masso, le punte delle rocce, il disegno della pietra, il corso dei ruscelli (calcolato da dove l'acqua scenderebbe sul rilievo), la larghezza e i ponti di neve, le strisce del battipista.

Simulatore di sci con maestro virtuale. La fotocamera legge il corpo, tu scii su una pista 3D e il maestro ti corregge a voce.

```
npm install
npm run dev      # http://127.0.0.1:5410
npm run build    # dist/, funziona anche senza rete dopo la prima apertura (serve https)
```

## Il gioco

In copertina c’è solo «Entra», che porta nel mondo aperto di Racines. La Scuola sci (le lezioni) e le impostazioni sono nel menu del gioco, con la cartina. Dentro la mappa: otto gare con archi e porte, lo snowpark (cinque salti a lato di una pista), trampolini fuori pista, altri sciatori, stelle alpine, pupazzi e uno yeti. Si cade per urti, scontri, sbilanciamenti, atterraggi duri e trick mancati (`src/caduta.js`, `src/avventura.js`).

**Stanchezza e rifugi** (`src/sopravvivi.js`): sciando le forze calano, in una dozzina di minuti. Si vede dal corpo: fiato corto, braccia basse, inciampi, sempre più piano. Ci si ferma al banco di uno dei 14 rifugi e si paga con le monete; chi non ne ha riceve un tè o porta i piatti. Quattro cose stanno nello zaino e si mangiano sciando con una mano alla schiena. Chi beve troppo sbanda. Chi resta senza forze trova la notte e i lupi, poi si sveglia al rifugio più vicino con qualche moneta in meno. `node prove/fiato.mjs conti` simula giornate intere, `node prove/fiato.mjs` prova tutto nel gioco.

**Come si gioca e cosa si ha ai piedi** (`src/scelta.js`): dopo «Entra» una schermata sola, quasi senza parole: corpo o levette, sci o snowboard (e per la tavola quale piede sta davanti). Si ricorda (`io.modo`, `io.attrezzo`, `io.guardia`) e si cambia dalla pausa o dalla cartina, restando dove sei. La Scuola resta solo con gli sci e col corpo.

**Levette** (`src/comandi.js`): levette sullo schermo, gamepad (disposizione Xbox o PlayStation, riconosciuta da sola) o tastiera e mouse; i segni dei tasti cambiano con quello che tocchi per ultimo. Fanno la stessa lettura del corpo che la fisica già conosce, nello stesso fotogramma: zona morta, curva dolce al centro, nessun filtro. La fotocamera non si accende. Sinistra: curva, uovo, frena; destra: camera (`src/camera-libera.js`), che torna dietro da sola; in volo, tenendo «trick», la levetta sceglie la figura (`src/trick-leva.js`). I primi passi insegnano le levette (`src/passi-leva.js`). `src/vita.js` tiene in equilibrio il corpo quando non lo muovi tu: sguardo e spalle prima della curva, braccia che correggono, attesa da fermi.

**Snowboard**: fisica sua in `src/tavola.js` (sciancratura, tenuta di traverso, derapata, foglia morta, contro-lamina che fa cadere, switch, ollie, spinta col piede dietro sul piano), modello in `src/tavola-3d.js`, corpo e cadute in `src/tavola-posa.js`, solco e spruzzi in `src/tavola-scena.js`, trick e prese in `src/trick-tavola.js`. In seggiovia un piede è fuori; dalla cabina si esce con la tavola sotto braccio. Col corpo ci si mette di fianco al telefono: `src/tavola-corpo.js` riconosce il piede avanti, si tara e legge punte, talloni e spalle; `src/maestro-tavola.js` corregge con parole da tavola.

**La neve** (`src/neve.js`) è la stessa per sci e tavola: la fresca è alta fino a mezzo metro, si galleggia con la velocità e si affonda in curva e atterrando; sul ghiaccio la lamina tiene meno della metà. I numeri sono scelti per essere verosimili, non misurati sul posto.

**Trick** (`src/trick.js`): prima dei salti grandi compare l'anteprima (stella, razzo, grab, aereo, 360); la figura va fatta davvero in volo. `node prove/trick.mjs` li prova con il riconoscimento vero e l'attore 3D. Le soglie di cadute e trick non sono ancora tarate su persone vere.

**Frenare** (`src/frenata.js`): ti giri di lato con tutto il corpo e gli sci vanno di traverso (da circa 20°, pieno a 60°), fino a fermarti; allarghi i piedi per lo spazzaneve, che ferma solo sul facile. La fotocamera non legge bene le punte dei piedi, quindi lo spazzaneve si riconosce dai piedi larghi. `node prove/frenata.mjs` prova la fisica.

**Non perdersi** (`src/segnali.js`, `src/bordi.js`): cartellini con i metri sopra gare, porte, arrivo, stelle e snowpark; monete in fila sulle gare e sopra i salti (oro e vetro d'ambra: prese di seguito cambiano colore e salgono di una nota); bordi, paline e frecce del colore della pista. **Atterraggio:** quando compare «PIEGA!» si cedono le ginocchia; dopo un salto lungo, restare rigidi fa cadere.

**Lo sciatore** fa quello che fai tu: braccia e bastoni (gli aiuti di postura valgono solo a braccia ferme lungo i fianchi), un piede alzato, la testa che gira, si alza e si piega (`src/corpo.js`; di fronte il su/giù e l'inclinazione si leggono con meno precisione della rotazione). Con `spazza` (0..1) nella posa mette gli sci a spazzaneve. Ogni causa di caduta ha la sua caduta a corpo intero, con sci e bastoni che si sganciano (`src/caduta.js`). `node prove/studio.mjs cartella [foglio]` fa i fogli di primi piani in tutte le pose (server acceso, `PORTA` per cambiare porta).

**Il maestro** (`src/maestro.js`) giudica a curva finita e tiene una correzione sola finché non migliora, poi loda. Le regole sono state confrontate con fonti pubbliche: fondamentali PSIA (peso sullo sci esterno, gambe che girano sotto il busto), iloveski.org (sci esterno, dallo spazzaneve al parallelo), Human Kinetics (mani a metà fra anca e spalla), Zorko e altri 2015 (flessione del ginocchio esterno). La fotocamera di fronte non vede il peso avanti o indietro. Il punto del giorno, con un esercizio per casa e uno per la neve, sta nella scuola.

**Progressi** (`src/progressi.js`): cinque gradi da cinque traguardi (ne bastano quattro), una sfida al giorno scelta dalla data, tute, sci e copricapi con le monete. Tutto resta nel telefono (`localStorage`, chiave `spigolo`; i fantasmi in `spigolo-fantasmi`).

**Gare** (`src/gare-aperte.js`, `src/fantasma.js`): conto alla rovescia, porte e tempi secondo il livello, due parziali, pista chiusa agli altri. La prima volta corri contro un rivale che vale la medaglia dopo la tua, poi contro la tua discesa migliore. Una mano in alto all'arrivo: si riparte.

**Guida** (`src/guida.js`): rete di piste e impianti, una meta sola alla volta con freccia e metri. Chi resta fermo o fuori pista viene riportato. `src/aiuto.js` rende le cose più facili dopo ogni caduta e torna indietro sciando bene. `src/primi-passi.js` insegna i sei gesti la prima volta.

## Ritardo
Dalla fotocamera allo sciatore: `src/posa.js` e `src/posa.worker.js` (le immagini vanno dritte al riconoscimento, sempre e solo la più nuova, senza passare dalla pagina che disegna; se il browser non lo permette si torna alla copia dal video), `src/corpo.js` (punti seguiti da `src/segui.js`, misure, dove sei adesso), `src/scorri.js` (da una lettura all'altra senza scalini).

Il modello ha un filtro interno che sui movimenti di pochi gradi aggiungeva 70-90 ms: è neutralizzato dandogli tempi lontanissimi fra loro. Al suo posto ogni punto è seguito con tre ipotesi (fermo, piano, brusco) che imparano da sole il rumore della ripresa.

- `node prove/replica.mjs` (senza server, pochi secondi, sempre lo stesso risultato): ripassa le registrazioni di `prove/registrazioni` e controlla ritardo, tremolio, precisione, corpi diversi, buio, vestiti larghi, gente dietro. È la prova da usare per ritoccare i filtri. Sotto ogni numero cambiato stampa quello di prima (`prove/registrazioni/prima.json`: si rifà con `SALVA=1` prima di toccare i filtri). `SENSORI=0` la fa girare come su un telefono che non dice la sua inclinazione. Le registrazioni si rifanno con `node prove/registra.mjs` (movimenti in `prove/copioni.mjs`).
- `node prove/ritardo.mjs` (server acceso): il ritardo di tutto il gioco sul PC. Dipende da quanto il PC è carico.
- Sul telefono: «Ritardo» nel menu della cartina, o un tocco sul riquadro con la tua immagine, mostra i numeri veri tappa per tappa. Non escono dal telefono. «Cambia via delle immagini» confronta la via diretta con la copia dal video. «Prova posa breve», se la fotocamera lo permette, dimezza il tempo di posa fino alla prossima accensione.

## Com'è fatto

- `src/posa.js`, `src/posa.worker.js`: fotocamera e MediaPipe Pose (Full). Gira in un worker; le statistiche d'uso verso Google sono bloccate.
- `src/corpo.js`: dai 33 punti alle misure (calibrate sulla persona).
- `src/maestro.js`: difetti, soglie, frasi, voti. Una correzione alla volta.
- `src/fisica.js`, `src/lezioni.js`: discesa e programma di quattro giorni.
- `src/mondo.js`, `src/sciatore.js`, `src/scena.js`: il 3D, tutto procedurale.

## Cosa misura davvero

Provato con un attore 3D dagli angoli noti ripreso da una finta fotocamera (`prove/tara.mjs`), non ancora con persone vere.

| Misura | Vista | Esito |
|---|---|---|
| Inclinazione laterale di gambe e busto | fronte | buona, 1-3° |
| Piega delle ginocchia | fronte | 2-5° rispetto a come stai dritto, anche con vestiti larghi e a 10-20 cm dal segno; circa 8° in più col telefono per terra, incerta con gambe quasi tese. Da dritti si calibra con le mani avanti: con le braccia lungo i fianchi i vestiti larghi falsano le anche |
| Peso fra i due piedi, un piede alzato | fronte | buona, 1-4 centesimi; piede alzato da circa 10 cm |
| Busto chinato in avanti | fronte | circa 4°; sotto i 15° incerta |
| Differenza di piega fra le due gambe | fronte | incerta: si corregge solo se è netta |
| Rotazione delle spalle | fronte | si ricava dallo spostamento delle mani; dalle spalle non si legge |
| Peso avanti/indietro | fronte | NON leggibile: si giudica solo di profilo |
| Tibia, ginocchio, busto, appoggio | profilo | buona, 1-4° |

## Prove

Senza server: `node prove/maestro.mjs` (posture sbagliate, una correzione giusta) e `node prove/progressi.mjs`. Con il server: `node prove/guida.mjs` (guida, fantasma, aiuto, Giganti di Pietra, medaglie; `SOLO=guida|fantasma|aiuto|giganti|gare` per una parte sola).  `node prove/mano.mjs` prova il gesto che salta la salita.

Tavola, neve e levette: `node prove/tavola.mjs`, `prove/neve.mjs`, `prove/tavola-corpo.mjs` (conti, senza server); con il server: `node prove/comandi.mjs` (gamepad finto, tocco, tastiera, menu e corpo, dalla copertina al traguardo; `node prove/comandi.mjs pad` per una parte sola) e `node prove/tavola-vera.mjs` (riconoscimento vero con l'attore di fianco). `PORTA=` cambia la porta del server.

Edifici: `node prove/rifugi.mjs cartella [nomi] [viste]` fotografa ogni rifugio da 2, 5, 12 e 40 m con triangoli e chiamate (`LIVELLO=`, `LATO=2560x1440`, `PARTI=1`, `LIBERE=`), `node prove/passi.mjs [nomi]` misura quanto dura ogni passo mentre nascono.

`node prove/misure.mjs` (misure, maestro, fisica), `node prove/replica.mjs` (lettura del corpo registrata). Mondo aperto, con il server acceso: `node prove/aperto.mjs`, `prove/giro.mjs o:Saxner r:Kalcheralm`, `prove/fluido.mjs`, `prove/costi.mjs`, `prove/arredo.mjs` (cose di pista al loro posto, urti e peso), `prove/caschi.mjs` (incastri e proporzioni di caschi e occhiali; `ritratti` rifà le miniature dell'armadio). Con il server acceso: `node prove/tara.mjs`, `node prove/interprete.mjs errori|profilo|misura|demo`.
- `node prove/sedile.mjs`: chi sale sta seduto bene su ogni impianto (2, 4, 6, 8 posti e cabina, sci e tavola, con e senza zaino): quanto entra in cuscino, schienale e barra, e nessuno scatto quando ci si alza in cabina. `FOTO=cartella` tiene le foto
- `node prove/contatti.mjs`: in ogni posa sci, tavola e suole toccano la neve, la gamba sta nello scarpone e non ci sono buchi (`FINE=1` o `2` per i livelli leggeri)
- `node prove/attrezzi.mjs cartella [viste]`: foto di sci, tavole, scarponi e attacchi da 0,6, 2 e 6 m (`ID=laguna` per un disegno dell'armadio)
- `node prove/zaini.mjs`: gli zaini in tutte le pose (niente cinghie dentro la giacca o per aria, niente braccia nel sacco)

## Licenze di terzi

Persone: Microsoft Rocketbox, MIT (`public/atleti/LICENZA-Microsoft-Rocketbox.md`); ne derivano anche i volti, le mani e i corpi di `public/gente`. I movimenti della gente sono scritti a mano in `src/movimenti.js`: nessuna cattura di terzi.

MediaPipe (libreria, wasm e modelli Pose Landmarker) di Google, Apache 2.0. three.js, MIT. Caratteri Barlow, SIL OFL 1.1.

Modelli fatti in Blender: `strumenti/tuta.py` (completo da sci), `strumenti/scarpone.py` (scarpone e attacco), `strumenti/alberi.py` (rami e alberi interi di abete rosso, larice e cirmolo, cespugli, corteccia e neve: `public/alberi/atlante.webp`).
