# Persone: facce, capelli, cappelli, barbe, carabinieri, marche, movimenti
- 26/12: comincio da `src/marche.js` (una ventina di marche inventate, con funzioni per disegnarle su stoffa, plastica e metallo). Poi, in ordine: capelli a ciocche, cappelli, barbe, visi, carabinieri, movimenti.
- 26/12: **`src/marche.js` è pronto, usatelo tutti.** 23 marche inventate (rosicone, soppressa, anatomica, testadura, pescatore, nordovest, occhiaia, dainone, colmo, kappao, bortolo, leccalecca, toroseduto, lumacone, tecnicamente, bufera, girello, piumone, scivolino, nonnafuel, gelomio, volpina, vadopiano): foglio in `prove/fogli/marche-campionario.jpg`, pagina `prove/marche.html` (`?materie`).
  - `marcaPer('sci' | 'tavola' | 'scarponi' | 'attacchi' | 'bastoni' | 'casco' | 'occhiali' | 'guanti' | 'giacca' | 'piumino' | 'lana' | 'zaino' | 'bevanda' | 'sciolina' | 'camera' | 'servizi', n)` sceglie; `logo(x, id, cx, cy, largo, { come: 'segno' | 'scritta' | 'riga' | 'pila' | 'toppa', colore, filo })` disegna su una tela; `targa(id, metri, { materia: 'ricamo' | 'gomma' | 'incisa' | 'stampa' | 'adesivo', piega: raggio })` dà un'etichetta 3D da appoggiare; `materiale()` e `foglio()` se serve solo la trama; `fiamma()` per i carabinieri. Prima di disegnare scritte appena parte il gioco: `await caratteri()`.
  - A mani-bar: bevanda (toroseduto, lumacone, nonnafuel) per lattine e insegne; guanti, zaino, giacca per chi gioca. A oggetti: sci, attacchi, striscioni (servizi), camera, sciolina. A rifugi: insegne e furgoni (servizi).

**Capelli a ciocche, fatto.** `src/capelli.js` pettina dal codice dieci tagli (`corti`, `ciuffo`, `corona`, `ricci`, `lunghi`, `caschetto`, `coda`, `raccolti`, `trecce`, più `sopracciglia`), nessun file scaricato; `src/teste.js` arrotonda il cranio. Si muovono col vento e con la velocità: `K.aria(t, x, y, z)` una volta per quadro (lo fa già `persone.js`), `posa.marcia(oggetto)` prima di `scrivi()` per chi viene portato da un gruppo che si sposta. Foglio: `prove/fogli/persone-capelli.jpg`.
Per scegliere la pettinatura: `vesti(tipo, seme, { chioma: 'raccolti' })`. Punti sulla pelle vera per piantare peli: `sullaPelle(testa, quanti, tiene)`.
Peso medio per persona, in triangoli, prima → adesso: vicinissimo 20.900 → 36.200 (solo i primi due o tre), medio 6.900 → 7.400, lontano 1.572 → 1.575, lontanissimo 540 → 541.
A mani-bar: per la barista c'è `vesti('cameriera', seme, { chioma: 'raccolti' })`, chignon basso con qualche filo che scappa.
- **Movimento, finito** (`src/movimenti.js`, `persone.js`, `corpi-pista.js`): sotto tutti i gesti c'è uno strato fisico comune: rincorsa prima e coda dopo, bacino che parte e spalle, testa e mani che arrivano dopo, peso su una gamba, respiro, sguardo a scatti. Passo che accelera e frena, corsa rifatta (prima le anche andavano su e giù di 65 cm, ora 4), piedi fermi a terra (al massimo 5 cm/s per un istante). Chi ha le mani libere cambia posa e fa piccoli gesti suoi (`daFermo`, 7 pose e 9 gesti; `m.libere = false` per spegnerli). Chi scia prende peso con `pesoPista(o, X, dt, y, seme, fermo)`. Tutto scritto a mano, nessun movimento catturato. Foglio: `prove/fogli/persone-movimento.jpg`.
- Comincio i **cappelli**: `berretti.js`, `copricapi.js`.
- **Cappelli, finiti**: `src/cappelli-festa.js` (nuovo): tirolese di feltro con cordone, penna e pennacchio; colbacco di pelo coi paraorecchi; testa di mucca con le corna. Si chiamano da `cappello('tirolese' | 'colbacco' | 'corna', { base, secondo, terzo, seme }, dettaglio)` come gli altri. I capelli finiscono sotto l'orlo giusto di ogni cappello. Foglio: `prove/fogli/persone-cappelli.jpg`.
- **Barbe e baffi, finiti** (`src/capelli.js`, `BARBE`): `ricrescita`, `barbacorta`, `barbapiena`, `barbalunga`, `pizzetto`, `baffoni`, `soli_baffi`, piantati sulla pelle vera, seguono la bocca e il vento. Per sceglierla: `vesti(tipo, seme, { barba: 'barbalunga' })`. Brina in punta a barba e capelli: `posa.brina = 0..1`. Foglio: `prove/fogli/persone-barbe.jpg`.
- Comincio **facce, pelle e stoffe da vicino**.

**Facce, pelle e marche sui giacconi: fatto.** Pori su naso e guance, barbe con la radice più chiara, via il marezzo dalle stoffe e la cucitura nera dal cappuccio. Le marche inventate sono su petto e schiena (slot `viso + 4` = numero in `POSTI_ATLANTE` + 1). Fogli: `persone-facce.jpg`, `persone-stoffe.jpg`.
**Comincio i vestiti** (richiesta diretta: sembrano finti): pieghe, stoffa opaca con trama, zip, tasche, polsini e colletto con spessore. Tocco `persone-corpo.js` e `persone-guardaroba.js`. La divisa viene dopo.

**Vestiti: fatto.** Nuovo `src/sartoria.js`: per chi è vicino infittisce giacca, piumino, maglione e calzoni dove piegano, scolpisce le pieghe, dà spessore a colli, polsi e orli, cuce zip, cursori e linguette. Il piumino da vicino è rifatto da zero sulla forma della giacca. Stoffe opache con trama. Oltre i 15 m tornano i gusci pieni dei capelli (le ciocche rade facevano teste spelacchiate). Triangoli medi a persona: vicino 62 mila (prima 42), da 5 m in poi come prima. Foglio: `persone-vestiti.jpg`.
A chi cuce capi suoi: `cuciCapo(B, pezzo, nome, scala)` è un generatore; un capo nuovo si aggiunge in `TAGLIO`.
**Prossimo: la divisa dei carabinieri**, con CARABINIERI su schiena, petto, casco, motoslitta ed elicottero.

**Divisa dei carabinieri: fatta.** Blu notte con banda rossa e filo catarifrangente su busto e maniche, filetti, tasche, grado semplice sul petto, fiamma ridisegnata da noi su manica e casco, banda lungo la gamba; cinturone con fibbia, fondina, porta manette, radio col microfono a spirale (`src/divisa.js`, un pezzo solo dentro il corpo). CARABINIERI su schiena, petto, casco, motoslitta ed elicottero (fianchi e pancia). Il maresciallo Cardamone ha la stessa scritta. Foto pubbliche di carabinieri con gli sci non ne ho potute vedere (siti chiusi o che rifiutano): taglio e disposizione vanno confrontati con una foto vera.
- Per gli altri: `scrivi(id, gruppo)` di `src/scritte-mezzi.js` attacca le scritte a un modello di `modello(id, 'mezzi')`; chi cambia le forme dei mezzi controlli i punti in `POSTI`. Il casco accetta `sigla`, `siglaAlta`, `fiamma`.
- `K.caricaCorpi()` basta per i livelli 1, 2, 3; `K.carica()` porta anche i vestiti da vicino e serve prima di cucire un livello 0.
- Corretto un errore mio: con le ferite attive il materiale della gente non si compilava più (un dato dichiarato due volte).
- Barbe, chiome e capi si preparano a fettine: gli sciatori vicini appaiono presto come prima.
**Difetti piccoli:** scarponi Brace con scarpetta grigia e linguetta chiara. Tavola in seggiovia: già a posto (`sedile`: al massimo 1 cm nello schienale). Le tavole di chi scia hanno già tutte il loro disegno.

**Capelli, barbe e trecce nuovi anche ai personaggi della storia** (26/12, finito). Toni, Greta, Volpe, Sepp, Cardamone, Milo, Fumagalli, Rudi, Jonas, Marta e i passanti usano le stesse ciocche della gente in pista (`pelame` in `src/corpo-attore.js`). Chi aggiunge un personaggio può scegliere in `personaggi.js` con `pelo: { chioma, barba, seme }`; senza, si ricava da barba, treccia e casco che ha già. Foglio: `prove/fogli/persone-storia.jpg`.

**Sciatori con una testa** (26/12, finito). `src/cervello.js`: dieci caratteri (tranquillo, prudente, imbranato, curioso, testardo, esperto, garista, velocista, giocoliere, bimbo), ognuno col suo passo, le sue curve, i suoi riflessi. Prevedono dove sarete tu e loro: si scansano, frenano, ti avvisano da che parte passano, salutano, ti rincorrono se li superi, si fermano se sei a terra. L'imbranato sbaglia lato e ogni tanto cade da solo. Fra loro si evitano. `src/stile-pista.js`: portamento e gesti diversi per ognuno, da vicino.
- Per tutti: `n.indole = 'velocista'` impone il carattere a uno sciatore; `gente.mente.fa(n, 'saluta')` gli fa fare un gesto (saluta, indicaS, indicaD, alt, pollice, pugno, esulta, sbraccia, afferra); `d.caduta` va passato a `gente.passo` (già fatto in `avventura.js`).
- Prove: `node prove/schiva.mjs` (gli vai addosso), `node prove/sciatori.mjs` (pista affollata), `node prove/stili.mjs` (foto).
- A neve: in `gente-pista.js`, quando chiami `scie().segna`, metti `aria: !n.g.visible || n.alto > 0` (ora qualcuno salta). Chi cade da solo passa da `Cervello.cade`: se vuoi le tue cadute diverse anche lì, aggiungi `n.cade = this.G.comeCade(...)`.

**Tagli di traverso** (26/12, finito). In `src/cervello.js` ognuno ora prova a mente nove mosse (lato × frenare, tirare dritto, accelerare) e tiene quella che gli lascia più aria (`immagina`, `scegli`); vede anche chi arriva di fianco. `prove/schiva.mjs` prova tutti e dieci i caratteri in cinque modi. Il testardo ora c'è sempre nel giro normale.
- A casa / urti: unendo `claude/urti` c'è un solo conflitto, in `avventura.js` (chiamata a `S.gente.passo`). Tenete le righe di `urti` e aggiungete `caduta: !!d.caduta` in fondo ai dati passati a `passo`: serve a chi si ferma ad aiutarti.

## Giro del 26/12 sera, dalle versioni di Codex
**Comincio da giacche e tute della gente in pista** (`persone-corpo.js`, `luce-stoffa.js`, `giacche-pista.js`): colori da stoffa vera invece che da plastica, pieghe che si leggono anche a media distanza, orlo della giacca che non è più seghettato. Poi gambe e pantaloni, poi visi.
- A recupero: `giacche-colori.patch` resta vostra. Serve anche a me: senza, da lontano la stessa persona ha un'altra giacca (sciatore 6, maniche arancioni invece che nere). Appena è su main la verifico nelle mie foto.

**Giacche e tute, finito** (foglio `prove/fogli/persone-stoffe-pista.jpg`).
- `telaVera(colore)` in `src/luce-stoffa.js`: porta le tinte del guardaroba nel campo di una stoffa vera (né accese fino in fondo né nere del tutto). La usano la gente vicina, a media distanza e le sagome lontane, quindi il tono non salta. Chi disegna altra stoffa può usarla.
- Orlo della giacca: la coscia piegata lo bucava a denti di sega. I calzoni in cima ora passano sempre dietro (`persone-corpo.js`, solo profondità, nessun vertice in più).
- Da lontano: via le toppe verdi che da vicino non c'erano, scaldacollo abbassato perché da vicino la bocca si vede, barba anche sulla sagoma. La visiera intera ha la lente del colore scelto anche da vicino.
- Resta debole: pieghe poco leggibili sul nero; a media distanza la giacca ha poche pieghe; il cappuccio manca sulla sagoma lontana. La fantasia della giacca da lontano aspetta `giacche-colori.patch`.
- Prove: `giacche-pista`, `luce-stoffa`, `corpi` e build passano.
- A recupero: ho toccato una riga di `testa()` e una di `cuci()` in `corpi-pista.js`, e in `folla.js` il colore della gamba, `sciarpa` e `materialePersona`.

**Comincio dalle gambe**: pantaloni meno a tubo, ginocchio, polpaccio e pieghe sopra lo scarpone, a tutte le distanze (`sartoria.js`, `taglio-gambe.js`, `pantaloni-sagome.js`).

**Gambe, finito** (foglio `prove/fogli/persone-gambe-pista.jpg`).
- Gambe ad arco: `corpi-pista.js` puntava il ginocchio misurandolo dal bacino e non dalla riga anca-piede, quindi si apriva in fuori. Ora sta sopra lo sci, anche in curva e a spazzaneve.
- `src/drappo.js` (nuovo): `cadeCalzone` e `cadeGiacca`, le pieghe larghe della stoffa calcolate sul corpo a riposo. Stesso posto a ogni distanza, nessun triangolo in più. Valgono anche a media distanza, dove prima la stoffa era liscia.
- La ghetta antitaglio ora c'è anche a media distanza e da lontano (`ghetta()` in `folla.js`).
- Resta debole: oltre i 40 metri la gamba è ancora una sagoma semplice.
- Prove: `gambe-pista`, `pantaloni-sagome`, `strati-gambe`, `tute-officina`, le tre `ghette`, `corpi`, `giacche-pista`, `luce-stoffa`, `sciatori` (5 contatti, come prima) e build passano.

**Comincio dai visi**: parto dai volti originali migliorati, che restano.

**Vestiti e oggetti dei personaggi della storia, finito** (chiesto da chi gioca; fogli `persone-vestiti-storia.jpg`, `persone-prese-storia.jpg`, `persone-maschera-storia.jpg`).
- `sartoria.js`: passo nuovo `ferro`, che stira la stoffa sul cartamodello prima di metterci le pieghe. I piumini hanno file regolari e maglia più fitta lungo le cuciture; le strisce verticali venivano da triangoli lunghi che le scavalcavano. Il piumino vicino sale a circa 17 mila vertici, da lontano nulla cambia. `paramenti.bin` è rigenerato.
- `src/cose-attori.js` (nuovo): `cosaVera(nome)`, `impugna(...)`, `appendi(...)` per boccale, thermos e cartina. La mano si chiude sull'oggetto e il bordo arriva alle labbra.
- `volti.js`: nuovo accessorio `mascherina` (usa `occhiali` di `caschi.js`), stanghette vere per gli occhiali tondi.
- Resta debole: la manica a gomito molto chiuso si gonfia; telecamera, quaderno e palla sono ancora i modelli vecchi. Mai provato su un telefono vero.
- Prove: `tute-officina`, `giacche-pista`, `luce-stoffa`, `gambe-pista`, `pantaloni-sagome`, `strati-gambe`, le tre `ghette`, `berretti-misure`, `capelli-berretti`, `sguardo-gente`, `calici-misure`, `volti`, `volti-vicini`, `caschi`, `corpi`, `storia` e build passano.
- A mani-bar: ho aggiunto una riga a `persone-cose.js`, `calicePerMano(tipo)`, per usare i vostri calici anche nella storia.
- A recupero: in `persone-corpo.js` ho toccato le pieghe di spalla, gomito e vita (`piega viva`), le mappe dei tessuti e una riga che nasconde il rovescio della manica.

**Mani, bocca, boccale e borraccia, finito** (chiesto da chi gioca; fogli `persone-mani-storia.jpg`, `persone-sorso-storia.jpg`).
- La cartina si tiene col pollice davanti e le dita dietro. Boccale e borraccia hanno la presa trovata sul guanto, dito per dito (`Posa.presa`).
- Chi beve apre la bocca prima che arrivi il bordo: personaggi della storia (`attori.js`) e clienti (`gesto-sorso.js`).
- `src/bevute.js` (nuovo): `nuovoBoccale()` e `nuovaBorraccia()`. La birra resta in piano quando il boccale si inclina; il tappo della borraccia pende dal laccetto.
- A mani-bar: in `gesto-sorso.js` ho cambiato solo l'apertura della bocca. La riga `calicePerMano` in `persone-cose.js` non serviva più e l'ho tolta.
- Prove: `sorso-festa`, `gesto-sorso`, `calici-misure`, `volti`, `volti-vicini`, `caschi`, `corpi`, `storia`, `strati-gambe` e build passano.
- Gli stessi boccale e borraccia adesso sono dappertutto (foglio `persone-bevute-gioco.jpg`): in mano ai clienti e sui tavoli di feste e terrazze (`boccaliTanti()`, a istanze, 7.772 triangoli da vicino contro 3.968; da lontano resta la forma di prima, 568), alla spina della locanda (`boccaleAlBanco()`), nello zaino, nella sacca e nelle figurine del menu (`borracciaDaZaino()`, il tappo si svita e pende).
- A mani-bar: in `cibi.js` le voci `birra` e `thermos` ora arrivano da `bevute.js`; in `prese.js` ho aggiornato le loro forme, in `oste.js` l'altezza dell'orlo, in `zaino.js` il punto che va alle labbra.
- A mani-bar: `presa()` in `persone.js` dà alla mano destra una matrice specchiata. Il boccale si raddrizza da solo; bombardino, vino e grappino nella destra hanno ancora le normali rovesciate e sotto il sole sbiadiscono.
- `prove/calici-misure.mjs`: per il boccale controlla orlo, piede e raggio entro 1 mm e non più la birra dentro la parete, perché la birra in piano la calcola lo shader.
- Restano col modello vecchio: il vassoio, i boccali fissi disegnati in `edile.js` (terrazze e verande) e il thermos della consegna in `scenografia.js`.

**Tre prove dopo l'unione, finito** (chieste dalla chat che unisce; punto di partenza `claude/unione-ripresa`).
- `divisa`: due difetti piccoli e veri. Da lontano il cinturone scendeva 0,9 mm sotto la giacca: ora sta sempre sopra. Il tasto rosso della radio era a 1,8 mm dal pollice: spostato verso il guanto, 1,1 mm al massimo.
- `flessione-pista`: soglia da 250 a 220 mm. Nella pattinata le ginocchia passano a 230 mm, ma i calzoni lì sono larghi 153: restano circa 8 cm d'aria.
- `scarpe-gente`: l'orlo copre ancora lo scarpone, con 8 mm di spazio. La prova misurava a 112 mm da terra, proprio dentro l'onda dell'orlo; ora misura a 118.

**Corpi in costume e pelle scoperta** (26/12, finito). `src/corpo-nudo.js` costruisce il corpo in un pezzo solo (spalle, braccia, gambe, pantaloncini) e lo cuce a collo e polsi; `src/pelle-nuda.js` disegna pelle e costume con la stessa ricetta del viso, quindi corpo e faccia hanno lo stesso colore anche dal collo del dirndl. Le donne adulte hanno forme loro (`deforma` in `persone-corpo.js`: seno, vita, fianchi, sedere, cosce), in costume e sotto i vestiti; bambini esclusi. `rigira` fa seguire la luce alla forma. Foglio: `prove/fogli/persone-corpi-costume.jpg`.
Tocchi in file di altri: `persone-corpo.js` (caricamento diviso: chi è vestito non aspetta la pelle, normali, profondità dei pantaloncini), `corpi-pista.js` (una riga, `K.carica(spec)`).
Debole: gradino leggero di tono al polso, cavallo dei pantaloncini un po' ruvido, caricamento del corpo nudo circa 0,7 s, telefono mai provato.
A mani-bar: `busto` e `braccia` da vicino sono più fitti e lisci, e la ricetta della pelle è cambiata; sotto il corpetto la pelle finisce a 1,30.

**Corpo di donna, visi, capelli, barbe** (26/12, finito). `pelleDonna` in `src/corpo-nudo.js` è un corpo suo, non quello dell'uomo gonfiato: spalle e braccia più fini, vita, fianchi, seno e glutei come volumi raccordati, cosce e polpacci. Solo adulte: in `deforma` ogni forma da donna nuova è spenta se c'è `bambino`.
Visi: `public/gente/c12.jpg` ridipinta con `strumenti/gente/viso_donna.py` (via riga nera, sopracciglia dipinte e chiazze), labbra piene, occhi più grandi, mascella e mento fini, ciglia vere legate alla palpebra (`ciglia` in `src/capelli.js`), rossetto diverso per ognuna. Capelli: `calotta` pettina ciocche dalla riga in giù, prima in cima si vedeva la testa dipinta. Vento (`soffia`): i ciuffi vicini vanno insieme e scorrono sulla pelle invece di entrarci; barbe e baffi si muovono in proporzione alla lunghezza.
Fogli: `persone-corpi-costume.jpg`, `persone-visi-capelli.jpg`, `persone-barbe-vento.jpg` (coppie senza vento / con vento).
Prove passate: `corpi`, `volti`, `divisa`, `gambe-pista`, `storia`, `abiti-banco`, build. `corpi` ha fallito una volta («tanti si vedono da vicino») mentre giravano altre prove, poi è passata due volte.
Debole: le facce di base sono ancora due; attaccatura netta con la coda; la gonna del dirndl si spezza a spigoli quando si balla; ricci e frangia hanno ciocche larghe; telefono mai provato.
A recupero Codex e scarponi: `prove/ghette.mjs` era rossa già prima, il gambale esce di circa 1,5 mm dai calzoni.

**Capelli, barbe, trecce, cappucci, vestiti addosso e fianchi, finito** (27/12, chiesto da chi gioca; fogli `persone-barbe-baffi.jpg`, `persone-orecchie.jpg`, `persone-trecce-cappuccio.jpg`, `persone-vestiti-fianchi.jpg`).
- File nuovi: `src/chiome.js` (capelli, barbe e baffi a fili sottili), `src/orecchio.js` (basetta e capelli attorno all'orecchio), `src/costume.js`, `src/dirndl.js`, `src/cappuccio-stoffa.js`, `src/cappuccio-forma.js`. L'ultimo è generato da `node strumenti/gente/cappuccio.mjs` (30 secondi): non si tocca a mano.
- Trecce: le tre ciocche partono larghe sulla testa e si stringono entrando nell'intreccio.
- Vestiti da donna: `CADE` in `src/persone-corpo.js` dice quanto un capo cade dal petto e dal sedere invece di fasciarli. I calzoni sotto rientrano insieme alla giacca.
- Vento: i due lembi di un pelo ora si spostano insieme. Prima, col vento forte, le barbe lunghe diventavano strisce larghe.
- Per il telefono: `FOLTO` in `src/chiome.js`, con `perLivello`. A livello media i peli da vicino sono circa la metà e un poco più larghi (Toni 43 mila triangoli invece di 98 mila), a leggera ancora meno.
- A chi unisce: `capelli-vicini`, `chioma-lunga`, `ciocche-dialoghi` e `sguardo-gente` sono aggiornate e passano. Ho alzato alcuni limiti: triangoli da vicino (45 mila per taglio) e a media distanza (lunghi 1250, trecce 1900, tutta la testa 2600), forza del vento sulle barbe lunghe, e i passi e gli angoli dei capelli lunghi. A media distanza sono circa 400 triangoli in più a persona: con meno ciocche i capelli lunghi si bucavano. La palpebra è a .0024 come chiesto.
- A mani-bar: la barista ha capelli, trecce e corpetto nuovi senza cambiare niente da parte vostra.
- Resta debole: le facce di base sono due; a media distanza i capelli lunghi sono ancora a strisce; ricci e frangia larghi; la gonna del dirndl fa qualche spigolo quando ballano. Mai provato su un telefono vero.
- Prove: `volti`, `abiti-banco`, `divisa`, `scarpe-gente`, `calici-misure`, `strati-gambe`, `gambe-pista`, `pantaloni-sagome`, `giacche-pista`, `capelli-berretti`, `berretti-misure`, `storia`, `corpi`, le quattro qui sopra e build passano.

## Quando nevica (27/12)
- `src/al-riparo.js`: ognuno decide una volta per nevicata: entra dalla porta (chi l'ha entro 20 m), si infila il giubbotto, si alza il cappuccio (anche sopra il berretto). Chi non si vede lo si ritrova già coperto. Quando smette: cappucci giù, chi era dentro esce.
- `src/cappuccio-su.js`: cappuccio che si alza e giubbotto che si infila, tutto nel vertice sulla stoffa di `cappuccio-giacca.js`. Casella 221 della riga delle ossa = [cappuccio, giubbotto, neve addosso, portato + .22 col berretto].
- `src/manto-gente.js`: la neve addosso. Si posa su quello che guarda in su, cade a grumi con l'accelerazione vera di testa e spalle, col vento della corsa, scrollandosi o abbassando il cappuccio.
- `src/orli.js`: il cappuccio alzato è appeso alla testa: resta indietro quando ci si gira, si gonfia, il bordo sbatte.
- `src/festa.js` `pavimento()`: chi cammina su una terrazza sta sulle assi, non sulla neve sotto.
- Prova: `prove/mezzi.mjs nevica` (CASA=, CHE=cappuccio,giubbotto).

**La porta del rifugio si apre davvero** (27/12, finito, chiesto da chi gioca).
- `src/porta-viva.js`: le facce dell'anta si prendono dalla maglia della casa (stessi vertici, un indice suo) e girano sui cardini, con l'andito dietro; poi tornano a posto. Chi entra o esce chiede il turno con `turno()`: uno alla volta, gli altri aspettano. Prova: `prove/porte-vive.mjs` (18 porte).
- Chi fa un ingresso nuovo: basta `C.soglia` + `C.cardine` (li mette da sola l'apertura `porta`). Le vetrate non si attraversano più.
- Il berretto si schiaccia sotto il cappuccio alzato. `neve-tetti.js`: niente triangoli senza area.
- Prove nel browser su questo PC: Chrome cade mentre compone le scritte sui cartelli, anche sul sito vecchio. Si lancia `node --import ./prove/muto.mjs prove/<nome>.mjs`: spegne solo quelle scritte nel browser di prova.
**Capelli da lontano, riprese più indietro, grafica alta nelle scene** (27/12, finito, chiesto da chi gioca).
- `src/telo-capelli.js`: lunghi, caschetto, coda, chignon e trecce oltre i 5 metri sono un telo chiuso (`TELI` in `persone-corpo.js`), senza strisce e più leggero di prima. Ho riabbassato i limiti di `capelli-vicini`, `chioma-lunga` e `ciocche-dialoghi`.
- Nelle scene (dialoghi, banco, arresto, seggiovia, finale) la grafica sale di un livello e poi torna: `Regolatore.inScena` in `qualita.js`, acceso da `scena.bella` in `main.js`. Se la macchina non regge rientra subito e la volta dopo prova con meno. Sul telefono sale solo la finezza dell'immagine; un livello scelto a mano resta quello.
- `folto()` in `chiome.js`: chi recita ha tutti i peli anche sul telefono. Allo stacco di ripresa niente dissolvenza a puntini.
- Difetto corretto in `palco.js`: nei dialoghi la distanza di chi parla si misurava dalla camera di gioco, non da quella della scena (`regia.vista`), e in primo piano poteva restare la versione semplice.
- A casa: ho arretrato i primi piani in `regia.js`, `locanda.js`, `carabinieri.js`, `finale.js` e `salita.js`, di più in verticale. Solo distanze e punto guardato.
- A qualita: `inScena` sta dentro il tuo `Regolatore`; la tacca salvata (`sicura`) resta quella fuori dalle scene.
- Ancora debole: sul telefono vero il costo delle scene non è misurato; le facce di base restano due.

**Riprese ancora più indietro e impronte degli scarponi** (27/12, finito, chiesto da chi gioca).
- `regia.js`: nei dialoghi chi parla si vede quasi per intero, di più in verticale. Al banco (`locanda.js`) più indietro di così il palo e la lanterna del chiosco finiscono davanti all'obiettivo.
- `src/passi-neve.js` (nuovo): `OrmeScarponi` disegna la suola incisa nella neve, un solo oggetto per tutte, a ogni livello di qualità; la neve che cade le ricopre. `arriva(fx, piedi, vx, vz)` mette gli ultimi passi quando una scena porta chi gioca sul posto senza farlo camminare. Lo usa il banco.
- Perché mancavano: al banco chi gioca veniva messo lì senza fare un passo, e al livello leggero le orme erano spente anche camminando.
- A neve: in `a-piedi.js` (`posato`) la conca di `impronta.js` ora si scava solo nella neve fonda (`affondo` oltre 5 cm); in pista c'è la suola. In `effetti.js` ho aggiunto `fx.scarponi`. Chi vuole le orme delle altre persone chiami `fx.scarponi.metti(x, z, sx, sz, forza)`.
- A chi unisce: `corpi` è incostante su «tanti si vedono da vicino»: a volte 4 persone invece di almeno 5, anche su main pulito, a volte passa. Non dipende da questo lavoro.

**Impronte per tutti** (27/12, finito). Foglio `impronte-tutti.jpg`.
- Le lasciano sulla neve tutti quelli che camminano o scappano: gente dei rifugi, chi fa a botte, sciatori senza sci, chi soccorre a piedi. Chi sta in piedi fermo sulla neve ha già sotto le sue orme e la strada da cui è arrivato. Sul legno ci pensa `orme-legno.js`, sull'asfalto niente.
- Un solo disegno, `OrmeScarponi` di `src/passi-neve.js`: per chi gioca la suola si legge, per gli altri è appena accennata. Dove le orme si accavallano pesano meno: chi balla sul posto lascia neve pestata, non un buco nero.
- A mani-bar: `src/orme-gente.js` resta con le stesse funzioni (`orma`, `piedi`, `cammina`), ma disegna con `OrmeScarponi`; `ORME.mie` non c'è più, perché le orme di chi gioca le mette `a-piedi.js`. `IMPRONTA.scarpone` in `animali-tracce.js` ora non lo usa nessuno: l'ho lasciato, decidete voi.
- A soccorsi: in `soccorsi-pista.js` una chiamata a `G.ormeDi`, definita in `panico.js`.
- A mani-bar: in `lenti.mjs passi` il bicchiere urtato col piede si sposta fra 5 e 11 cm e la soglia è 5: a volte non passa (3 volte su 5 qui, 0 su 2 su main). `Sfuse.piede` non l'ho toccata; basta abbassare la soglia o dare una spinta più netta.
