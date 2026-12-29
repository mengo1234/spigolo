# Impianti

Giro del 26 dicembre: stazioni, cabinovia, seggiovie, piloni, biglietteria e tutto quello che ci sta attorno.
Riferimenti guardati (mai copiati): Street View al Malga Calice e in paese, il giro a 360° ufficiale (panorami 31–40, 93, 106, 159).

## Che cosa è cambiato

- **La materia delle stazioni** (`src/materia.js`, `src/spigoli.js`). Chi ha guardato le foto ha detto «sembrano ancora poly»: le forme c'erano, le superfici no. Ogni pezzo ora sa quanto dista dai suoi bordi vivi: lo spigolo si apre nella luce come uno smusso vero e si consuma a morsi, senza un triangolo in più. Rifatti vernice (graffi, aloni di guanti), zinco (scaglie da un centimetro al posto delle chiazze), roccia, asfalto. Negli angoli chiusi si ferma lo sporco. I vetri piegano appena il cielo riflesso.
- **Stazione a valle** (`src/facciata-valle.js`). Dietro le vetrine del noleggio c'è una stanza con sci, scarponi e caschi. La sala di sopra si attraversa con lo sguardo. Il torrente ha massi spaccati con la loro neve, acqua scura in mezzo e ghiaccio a riva.
- **Biglietteria** (`src/biglietteria.js`, `src/quadri-biglietteria.js`). Gli sportelli hanno l'ufficio dietro, coi bigliettai. Alle pareti le regole FIS, la mappa vera delle piste e la tabella degli impianti. La neve non copre più banconi e scale mobili.
- **Varchi** (`src/varchi-skipass.js`): pannelli a cornice arrotondata, faccia incassata, fascia di gomma, segno della tessera.
- **Cabine, seggiole, morse** (`src/veicoli.js`, `src/pezzi-seggiola.js`) e **piloni** (`src/pezzi-pilone.js`): passerelle a grigliato, materassi, pulegge con la gola, neve al piede.
- **Garitte**: banco inclinato, schermi, armadio elettrico, sedia; porte a telaio con cerniere e maniglia. Rinneralm ha i pannelli staccati di tre centimetri. Il casotto a valle non sta più nel corridoio della gente (`prove/meccanica.mjs`: 89 persone dentro prima, 0 ora).
- **Meccanica** (`src/meccanica.js`): ruote e gomme a venti lati, vernice scheggiata a gruppi, gabbia del motore a rete con cerniere e lucchetto.
- **Ponte della cabinovia**: il greto e il torrente della mappa, largo 20 metri, passavano sopra le assi e dentro le casse. Il terreno è spianato (`src/aperto.js`, una riga) e il nastro d'acqua e i massi della mappa si fermano dove comincia il torrente modellato (`inStazione` in `src/acqua.js`, usata da `src/massi.js`).
- **Il banco di prova** (`prove/stazioni-studio.mjs`) aveva una luce piatta e nessun cielo da riflettere, e usava i pezzi della qualità bassa: le foto erano più brutte del gioco. Ora ha un cielo e usa la qualità chiesta.

### Secondo passaggio: quello che da vicino non reggeva

Richiesta: «Da vicinissimo si vedono ancora sfaccettati i cerchioni e i massi del torrente lontani dal ponte, e il resto che ancora non hai visto». Rifatto il giro di tutte le 14 stazioni con le viste libere di `prove/stazioni-studio.mjs` (`nome=Impianto/dove/x,y,z/x,y,z/gradi`). I pezzi nuovi stanno in `src/finiture.js`.

- **Ruote**: gomme e cerchi a trenta lati, fori a dieci; da lontano sono le stesse a dieci lati di prima.
- **Massi del torrente**: tutti fini entro nove metri, a tratti di otto metri; oltre, più leggeri di prima. La neve entra nella pietra invece di finire a triangoli, il piede è bagnato, a un metro si vedono grana e mica.
- **Gusci delle stazioni**: fughe con la guarnizione, rivetti, sportelli da ispezione in mezzo ai pannelli. Prima c'era una spezzata bianca.
- **Locali tecnici** (Wasserfalleralm, Saxner): grondaia col pluviale, ghiaccioli, quadro elettrico, finestra con le sbarre, griglia, paraspigoli, zoccolo. Quello a monte di Wasserfalleralm non aveva nemmeno la porta.
- **Rimesse** (Enzian, Rinneralm, Saxner): lamiera grecata, vetri veri anche a Saxner. Dentro il pavimento era neve: ora è cemento, con scaffali, banco, fusti e bancale.
- **Salone delle cabine a monte**: pavimento di cemento, cabine vere entro otto metri (al massimo quattro), appese alla guida con morsa e carrello. Prima si fermavano mezzo metro sotto.
- **Blosegg**: portali a doppio T con piastre, fazzoletti e bulloni, bilancieri per le ruote, cisterna coi fondi bombati e le selle.
- **Calcestruzzo**: bolle piccole e vena delle tavole al posto delle macchie grandi. **Neve sui tetti**: coltri tonde che sporgono.

## Conti

- Risalite brevi: `prove/salite.mjs`, rifatta per intero nel browser sul codice finale: 14 risalite, da 10,5 a 14,5 secondi, senza stacchi in cima.
- Limiti ritoccati nelle prove: Malga Calice da 91.000 a 99.500 triangoli (+9%), varchi (cabinovia in alta da 9.800 a 11.600, seggiovie circa +22%, solo da vicino), garitta Rinneralm. La stazione a valle intera resta sotto i suoi 145.000.
- Perché i limiti sono cambiati. Malga Calice: garitta arredata, porte a telaio e ruote a venti lati invece di sedici. Varchi, riga 130: la misura era lo spessore fra tubo e faccia del pannello; ora il pannello è incassato in una cornice, la faccia sta a 0,026 (cabinovia) e 0,0175 (seggiovie) e la prova controlla in più che la cornice sporga di 9 mm.
- Secondo passaggio, limiti delle prove: Malga Calice 114.000, Racines-Giovo a monte 187.000 (quasi tutto ruote, solo sotto i sette metri), rimesse 23.000 e 19.000; memoria della rotaia in `prove/pulegge.mjs` 4.500 e 6.900 KiB. `salite` e `code-impianti` non sono state rifatte: movimenti, percorsi e ostacoli non sono cambiati.
- `prove/code-impianti.mjs`: code identiche a prima, 0–4 persone per il 99% del tempo; la più lunga è all'Enzian, 24 persone per 38 secondi.
- `prove/costi.mjs`, prima e dopo: picco di triangoli 6,92 → 6,95 milioni, chiamate 221 → 233 in media, `muoviImpianti` 1,83 → 1,68 ms. La media dei triangoli sale da 1,72 a 2,20 milioni, ma su dieci campioni con la gente che si muove. A inquadratura fissa in ultra: ponte +8%, imbarco −9%, Calice +5%, varchi Enzian +12%.
- Misurato solo con un disegnatore software: il costo dei pixel del nuovo smusso sul telefono non è verificato.

## Che cosa resta debole

- Triangoli a inquadratura fissa in ultra rispetto alla consegna precedente: da vicino di solito fra +0% e +10%, ma rimessa Saxner +16%, arrivo della cabinovia +13%, dentro il salone fino a +47%. Da lontano (Calice a 40 metri) +1%. Il torrente costa sei–otto chiamate in più.
- Oltre gli otto metri le cabine ferme nel salone sono ancora sagome coi vetri scuri; avvicinandosi si nota lo scambio.
- I varchi dell'Enzian superano di due punti il +10% di triangoli concesso da vicino.
- Monte di Saxner, Enzian e Rinneralm: fughe, sportelli e neve nuovi, ma la forma generale è quella di prima. I voti restano a 8.
- Le funi e i morsetti non sono cambiati nei movimenti.
- All'Enzian la fila può ancora arrivare a 24 persone.

## Per gli altri

A sessione principale: le maglie a istanze sono `imp.vicini` (fusto e materasso dei piloni), `imp.piedi` (neve al piede), `imp.teste` (testa in su e in giù), `imp.lontani`, `imp.morse`, `imp.numeri`, `imp.veicoli` (cabina: ferro, guscio, vetro, nero, targa; seggiola: telaio, sedili), `imp.ante`, `imp.vetroMio`, `imp.barra`, `imp.cupole` (vetro, bordo), `imp.leggeri`, `imp.gente`. Un'istanza è un pilone o un veicolo, quindi si può far cedere da sola. Le stazioni sono gruppi normali in `imp.stazioni`, con i pezzi fusi per materiale.
I piloni caduti di `src/crolli.js` restano com'erano: ho solo unito il ramo, senza toccare quella parte di `impianti.js`. In `src/materia.js` convivono lo sporco negli angoli e le bruciature.
A terreno: `acqua.js` e `massi.js` saltano il rettangolo davanti alla stazione a valle.
A rifugi: a Malga Calice d'inverno, su Street View, la terrazza ha un capanno di assi scure con neve spessa a gobbe sul tetto, una tenda tipi e panche arancioni da birreria. La sala della Waldhütte ha pannelli grigi, una fascia vetrata e un portone a rullo. `src/spigoli.js` funziona su qualunque pezzo senza indice: con `bordi(g, tipo)` e il materiale di `materia.js` gli spigoli dei rifugi avrebbero lo stesso smusso.
A feste: `strumenti/censimento-3d.mjs` si ferma su «Voto senza modello après/botte»; succede anche su `unione-ripresa` senza il mio ramo.
A segnaletica: `src/cartelli.js` esporta in più `stampeStazione(altezza, piste, impianti)`, usata dai quadri della biglietteria.
A paese: `src/quartiere.js` chiama `montaQuadri` dopo `montaScale`.
A tavola: in `src/tavola-posa.js` la z della tavola in cabina passa da 0,325 a 0,304, altrimenti entrava nel sedile.

Fogli: `prove/fogli/impianti-gioco.jpg`, `impianti-valle.jpg`, `impianti-seggiovie.jpg`, `impianti-veicoli.jpg`. Secondo passaggio: `impianti-vicino-1.jpg`, `impianti-vicino-2.jpg`, `impianti-vicino-3.jpg`.

## Terzo passaggio: satellite, Street View, fuoripista

Confronto con le foto dal satellite e le panoramiche: solo guardate, niente copiato. Le misure vengono dalle impronte OSM.

- **Stazioni viste dall'alto.** Gusci lunghi e tondi al posto dei gommoni a otto lati, con la lunghezza vera di ognuna. Depositi e garitte sul lato giusto (Enzian, Rinneralm, Saxner, Malga Calice). Tolti i capannoni che non esistono.
- **Malga Calice a monte**: il deposito sta circa 5 metri più a nord del vero, per lasciare libera la «Collegamento Jaufen-Ratschings».
- **Torre di legno nel bosco** (`src/torre-scoiattoli.js`): la mappa ne segna l'impronta come edificio e il gioco ci metteva una casa. L'altezza, 13 metri, è stimata sugli alberi attorno.
- **Fuoripista** (`src/mughi.js`): mughi e ontani nelle 42 macchie misurate dal satellite, prima c'era neve vuota. Colori d'inverno: aghi grigio-bruni, ontani spogli, paglia; anche le zolle d'erba di prima non sono più verdi.
- **Ci si passa in mezzo**: gli arbusti si schiacciano sotto gli sci, scaricano la neve, frusciano, frenano un poco e si rialzano. Prova: `prove/mughi-scia.mjs`.

Misure di prova cambiate per scelta in `prove/facciate-impianti.mjs`: Rinneralm da 19.000 a 22.500 triangoli (la rimessa è lunga 39,6 metri, non 28), arrivo Racines-Giovo da 187.000 a 188.500 (guscio più largo). La stessa prova ha trovato un numero non valido nelle orme attorno alle rimesse larghe: corretto in `src/stazioni.js`.

- **Arbusti e neve non più staccati.** Le punte dei mughi sono disegnate ago per ago (`strumenti/mugo-punta.py`, negli angoli liberi dell'atlante: da rilanciare dopo `strumenti/alberi.py`). Il piede si sfilaccia nel manto, i rami bassi sono imbiancati, sotto c'è conca e ombra (`src/contatti.js`), l'erba secca segue il pendio. Da lontano ogni mugo ha una chioma a cupola vista dall'alto. Più mugo scuro e meno ontano chiaro, come le chiazze del satellite.

Costo degli arbusti al livello medio, stessa inquadratura con e senza: da +8% a +18% di triangoli dalla pista, +34% in mezzo alla macchia; da 16 a 66 disegni in più, solo dove ci sono. Rispetto alla versione di prima i triangoli scendono del 3–9%. L'atlante pesa 146 kB in più. Sul telefono vero non è misurato.

Che cosa resta debole: a 10–14 metri i mughi più bassi mostrano ancora le punte un po' staccate. Un arbusto scrollato, visto da oltre 30–40 metri, torna innevato. Non ho messo le file di paletti sul pendio sopra la strada dell'Enzian: dal satellite non si capisce se sono paraneve o un recinto. Gli altri sciatori e il gatto non piegano gli arbusti.

A natura: in `src/alberi.js` ho aggiunto `PEZZI_BOSCO`, la tinta invernale di `zolla` e l'interruttore `uArbusto` nel materiale del bosco (spento per gli alberi); l'atlante è ricompresso con sei disegni nuovi, più due punte, negli spazi vuoti; in `src/contatti.js`, dentro `disegna`, il giro sugli arbusti vicini; in `src/natura.js` una chiamata a `mughi.regola()`.
Costo degli arbusti al livello medio, stessa inquadratura con e senza: da +22% a +29% di triangoli e da 18 a 38 disegni in più, solo dove ci sono. Sul telefono vero non è misurato.

Che cosa resta debole: da vicinissimo gli aghi dei mughi sono ancora petali larghi. Un arbusto scrollato, visto da oltre 30–40 metri, torna innevato. Non ho messo le file di paletti sul pendio sopra la strada dell'Enzian: dal satellite non si capisce se sono paraneve o un recinto. Gli altri sciatori e il gatto non piegano gli arbusti.

A natura: in `src/alberi.js` ho aggiunto `PEZZI_BOSCO`, la tinta invernale di `zolla` e l'interruttore `uArbusto` nel materiale del bosco (spento per gli alberi); in `src/natura.js` una chiamata a `mughi.regola()`.
A urti: in `src/urti.js`, all'inizio di `alberi()`, due righe per la frenata nei mughi.
A rifugi: `TOLTE` in `src/case-segni.js` ha 16 impronte in più: stazioni, depositi e la torre.

Fogli: `prove/fogli/impianti-satellite.jpg`, `fuoripista-inverno.jpg`, `mughi-passaggio.jpg`.

## Rocce del fuoripista e neve posata

- **Rocce scolpite.** `strumenti/rocce.py` spacca, consuma e innerva sei forme (tre massi, tre affioramenti) e ne cuoce rilievo, ombra, neve e spigoli in una carta sola (`public/rocce/`, 1,2 MB). `src/rocce.js` le veste di gneiss e le posa: sui salti ripidi, sulle creste e dove il rilievo vero dice roccia; dove il satellite è coperto da neve o ombra decide il buon senso (mai su piste, strade, case, funi, acqua). Ci si sbatte contro.
- **Neve posata.** `src/neve-sopra.js` è uno strato solo per tetti, impianti, cumuli delle stazioni e rocce: lame del vento, grana, cristalli, solchi più azzurri. Sulle rocce è sottile, buca e si sbriciola sul bordo; al piede segue il dosso.
- **Pendii.** Al posto delle macchie marroni ritagliate ci sono sassi uno per uno, con luce propria e neve più sottile attorno. Le pareti lontane non mostrano più la piastrella ripetuta.

Costo al livello alto, stesse inquadrature con le rocce in vista: da +11% a +31% di triangoli e da 4 a 16 disegni in più (per esempio 981→1168 mila e 1784→1988 mila). Sul telefono vero non è misurato.

Che cosa resta debole: da vicinissimo, in piena ombra, la pietra resta scura e poco leggibile; le forme sono sei e in una parete lunga l'occhio attento le riconosce.

## La forma della neve sui tetti

`src/neve-tetti.js` raccoglie `nevaio`, `coltre`, `cuscino` (prima in `src/edile.js`, che li riesporta) e il nuovo `fermaneve`. Solo numeri, nel lavoratore degli edifici.

- **Spessore.** Il vento la carica da una parte, al colmo la pela, verso la gronda fa un'onda. Le lastre lunghe si aprono in una crepa.
- **Bordi.** O ricadono gonfi oltre la gronda, o si rompono a strati con la linea frastagliata. I fianchi dei canali non sono più dritti.
- **Dov'è scivolata.** Restano zolle a cinque o sei lati, briciole e un velo che segue scalini e fughe delle scandole (`src/disegni.js`).
- **Fermaneve.** Tubo zincato con le staffe e, dietro, il cordone di neve che ha trattenuto.
- **Stazioni.** La `coltre` di `src/finiture.js` ha gobbe e bordo irregolari.
- **Peso, base e particolari.** Da 0 a +5% di triangoli su dodici rifugi, +11% Panorama-Hütte e Tenne Lodges. Nessun file in più da scaricare.

A rifugi: `coltre` e `cuscino` si importano ancora da `src/edile.js`, con la stessa firma. `src/casa.js` e `src/rifugi-veri.js` non sono stati toccati.

Che cosa resta debole: a luce radente le onde del vento sui tetti ripidi si vedono un po' troppo.

## I trampolini

Trentuno, e davanti ad alcuni c'era qualcosa. Prima delle piste nel corridoio vero erano cinque: due rocce, un albero, una corda e la rete dello snowpark. Con le piste nuove ne restavano due, una roccia e un albero.

- **Il corridoio.** `sorprese.corridoio(x, z)`, da 34 metri prima del ciglio a 20 dopo. Lì non nascono massi, affioramenti, arbusti e alberelli, e le reti a bordo pista si interrompono. La rete dello snowpark ha un varco dove passa la rincorsa di un altro trampolino.
- **Gli alberi veri restano.** Quelli del rilievo laser non si tolgono: il trampolino che ne avrebbe uno davanti prende il posto successivo.
- **Le prove.** `prove/salti.mjs` controlla anche la rincorsa e l'atterraggio di tutti; sul codice di prima trova quelli sbarrati. `prove/avventura.mjs` contava nove secondi d'orologio e sulle macchine lente segnava zero anche dove si vola: ora aspetta il salto e, se non c'è, fallisce.

Che cosa resta debole: oltre i 20 metri dopo il ciglio gli alberi veri restano, quindi dove il bosco è vicino bisogna curvare o frenare.

Foglio: `prove/fogli/trampolini-rincorse.jpg`.

A natura: `src/mughi.js` salta il corridoio (`ap.corridoio`), e `mondo.bosco` vale zero lì dentro.
A segnaletica: in `src/avventura.js` lo `sgombro` passato a `segnaPiste` esclude il corridoio; `src/bordi.js` non è toccato.

## I mucchi sotto le gronde

`src/caduta-tetti.js`: dove dal tetto manca una lastra, a terra c'è il suo mucchio, grande quanto quello che manca. Zolle, fessure azzurre, blocchi smussati e qualche pezzo rotolato più in là. Non cade su terrazze, soglie, vialetti e strade. Il cantiere lo segna con `C.caduta`; il dato viaggia nel secondo punto della linea di gronda (`gocce`). Meno dello 0,5% di triangoli e due o tre disegni in più nelle viste provate.

Che cosa resta debole: ci si passa attraverso, come nelle dune già presenti contro i muri; accanto ai passaggi i mucchi restano bassi e più lisci.

A natura: in `src/aperto.js` il pietrisco è riscritto e gli strati della roccia si allargano da 35 a 120 metri; `src/massi.js` usa le forme scolpite se ci sono, e cambia modello prima (soglie aggiornate in `prove/massi-3d.mjs`); `affioramenti` è nei livelli di `src/qualita.js`.
A rifugi: in `src/disegni.js` lo strato `neve` prende la pelle da `src/neve-sopra.js`; forma della coltre e ghiaccioli non li ho toccati. La voce `crosta` di `src/edifici-livelli.js` non serve più a nessuno.
A eventi: in `src/avventura.js` gli spazi liberi degli eventi tengono lontani anche gli affioramenti.

Foglio: `prove/fogli/fuoripista-rocce.jpg`.
