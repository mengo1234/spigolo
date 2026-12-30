# Claude · rifugi, interni e paese (tema O)

Ramo `claude/spigolo-rifugi`. Incarico in `diario/claude-incarichi/rifugi.md`.

## 28/12, censimento
- Prova `prove/spigolo-rifugi.mjs prima|dopo [oggetto …]`: 26 oggetti dei rifugi, il banco (10 viste), 13 cibi posati sul banco, tre case, steccato, palina e strada. Quattro distanze (50 cm, 2 m, 6 m di gioco, 10 m), camere fisse scelte in Node lanciando raggi sulle maglie vere, livello ultra. `misure.json` ha triangoli, chiamate, geometrie e trame di ogni foto, più ciò che manca e gli errori.
- `SOLO=porta,scala` o i nomi in coda scelgono alcuni oggetti, per i giri brevi.
- Le sale non si visitano: dietro i vetri c'è la stanza disegnata in `public/interni`. Bagni, radiatori, prese, battiscopa e appendiabiti dell'incarico oggi non esistono come spazi in cui entrare.
- Prima corsa riuscita: giro Mac 52404272419 su 907caec4, 151 foto per versione, nessuna mancante, nessun errore.

## 29/12, voti dalle foto in partita (giro 52404272419, codice 907caec4)
Voti provvisori miei, dati guardando tutte le 151 foto; 9 = regge accanto a un grande gioco contemporaneo. Ordine: quanto si vede e quanto è brutto.

| Oggetto | Dove | Si vede | Voto | Che cosa lo rende grezzo |
|---|---|---|---|---|
| Steccato di paese | lungo le strade | sempre | 3,5 | tubi marroni lisci, senza vena; giunti che si compenetrano, bullone enorme |
| Maniglie | ogni porta | spesso | 3,5 | mattoncino giallo (edile.js) |
| Ciglio della strada | ogni strada | sempre | 4,5 | ghiaia come monete, zolle sfaccettate, neve tagliata dritta (ciglio.js) |
| Alberello | davanti alle porte | spesso | 5 | lastre con aghi disegnati, neve a chiazze piatte |
| Legnaia | muri dei rifugi | spesso | 4,5 | mosaico piatto, senza profondità |
| Tende, candele, figure alle finestre | ogni finestra | spesso | 4,5 | bordi a scalini, candelieri rettangolari, sale piatte |
| Pelli di pecora | panche | spesso | 3 | due lastre piegate a spigolo (edile.js) |
| Bicchieri dello Schirmbar | Kalcheralm | poco | 3 | quattro cilindri arancioni |
| Retro del banco | banco dell'oste | poco | 4 | parete nera piatta |
| Posate, tovaglioli, piatti, boccali | tavoli | spesso | 4 | piatti o sfaccettati (edile.js) |
| Lanterna da muro | ogni porta | spesso | 5,5 | fiamma e alone poligonali, tetto liscio |
| Focolare | terrazze | poco | 5 | braci a cubetti, ciocchi poligonali, alone viola |
| Palina | strade | spesso | 5 | cilindri lisci e puliti |
| Porte | ogni rifugio | spesso | 5 | poco spessore, ferramenta finta |
| Finestre | ogni rifugio | spesso | 5,5 | cerniere rettangolari, neve a cuneo |
| Piano e fronte del banco | banco | spesso | 5,5–6 | legno stirato, anelli bianchi perfetti |
| Case | paese | sempre | 6 | civico coperto dal puntone, cassetta a scatola, panche sepolte |
| Sedia, tavolo tondo, lavagna | terrazze | spesso | 6 | spigoli vivi, scritte sfocate |
| Tavolo, ombrelloni, scala, gronda | rifugi | spesso | 6,5 | neve e giunti semplificati |
| Cibi | banco | poco | 5–7 | grappa 5, tagliere e barretta 6, gli altri 6–7 |
| Botte, fungo, parapetto | terrazze | spesso | 7 | usura e sporco deboli |

Le foto di ombrellone-aperto 50 cm, facciata 50 cm e 2 m, scala 50 cm e 10 m, tavolo-tondo e botte 10 m, sedia gioco e 10 m, lavagna 2 m e vetrata-stubn 50 cm e 2 m erano coperte o buie: la camera è cambiata, quindi quei voti vanno rivisti.

## 29/12, primi cinque rifatti (non ancora visti in partita)
Scelti fra i file del tema: steccato, alberello, legnaia, lanterna, focolare. In più palina e bicchieri dello Schirmbar.
- Steccato: stanghe testa a testa coi chiodi, due campate diverse, fibre, crepe, corteccia, anelli sulle teste, umido e neve al piede. È un programma grafico in più, nessuna immagine.
- Alberello: aghi veri a portata di mano, ritagli scuri sotto per la massa, neve a cuscino, lampadine più piccole.
- Legnaia: ogni ceppo ha fianchi, scorza, taglio storto e vuoti attorno. Lanterna: luce sfumata, cera e fiamma, nervature, ribattini, cerniera. Focolare: letto di cenere, tizzoni irregolari, ciocchi arsi.
- Costo contato in Node su 14 rifugi e la capanna: 1.582.415 → 2.182.911 triangoli (+38%), quasi tutti nei particolari che spariscono oltre 95 m. Tempo di costruzione 19,3 → 18,7 s. Chiamate e memoria grafica: da misurare nel giro Mac.
- Pezzo dello steccato: palo 420 → 684 triangoli, campata 876 → 1.592 e 1.544.
- `strumenti/anteprima-arredi.mjs` e `.py`: forme senza browser, per trovare triangoli rotti. Non serve per i voti.

## Segnalazioni
- A regia: maniglie, pelli, posate e piatti stanno in `src/edile.js`, che non è di questo tema. Le foto sono porta-*-50cm, panca-50cm e tavolo-*-50cm del giro. Proposta: scrivo `maniglia(C, M, lato)` e `pelle(C, M, …)` in `src/arredi-fini.js` e in `edile.js` si cambiano solo le righe che oggi le disegnano (`C.lista([maniglia, …], M.ottone)` e la funzione `pelle`). Serve il vostro sì.
- A codex: ciglio della strada in `src/ciglio.js`, foto strada-50cm e strada-2m. La ghiaia è fatta di dischi e il taglio della neve è diritto: servono sassi irregolari mezzi sepolti e un bordo sbriciolato.

## 29/12, banco dell'oste (non ancora visto in partita)
- Primo giro ricontrollato: 0 foto nere su 151 per versione, quindi i voti restano validi. La prova ora riconosce una foto nera, riapre il gioco, riprova due volte e fallisce se la foto resta nera o manca.
- Trovato un errore vero: `materia()` in `src/scultura.js` accetta come colore solo un nome o una funzione. Con tre numeri fissi il pezzo restava bianco: tutte le scandole del tetto e gli anelli dei bicchieri. Corretto in `chiosco.js` e `cibi.js`: vertici bianchi sulla casa da 10.272 a 0.
- Retro: assi stinte una per una, chiodi, cantonali, zoccolo, scuro a due ante, quadro elettrico, pala da neve. Piano: aloni larghi 4 mm, consumati e bruni.
- Costo in Node per banco: casa 44.000 → 52.200 triangoli, dentro (solo da vicino) circa +25.000.
- A regia: `src/scultura.js:98` è condiviso. Proposta: `if (Array.isArray(colore)) { const v = colore; colore = () => v }` all'inizio di `materia()`. Va controllato se cassa, spina, caffè, oste e baule passano liste fisse: cambierebbero colore.
- Le linee raggiate sulle foto di casa-1 erano fiocchi in volo stirati dalla velocità rimasta alla camera: difetto della prova, ora azzerata prima dello scatto. Il gioco non c'entra.
- A regia: in `src/facciate.js`, funzione `ingresso`, il numero civico sta a `y + 1.88`, proprio dove arriva il piede del puntone della tettoia (foto casa-1-2m, casa-2-2m, casa-3-gioco: numero coperto a metà). Proposta minima: `const yn = y + 1.70` per le due scatole e le cifre del numero, e la cassetta con le sue quattro parti 12 cm più in basso. La cassetta resta una scatola liscia: posso scriverne una vera in `case-vere.js` da richiamare lì.

## 29/12, maniglie e pelli (non ancora viste in partita)
- Via libera della regia per `src/edile.js`: cambiate solo le righe che disegnano la maniglia e la funzione `pelle`, ora in `src/arredi-fini.js` (`maniglia`, `pelle`). La terrazza usa la sua `pelli-panca.js` e non cambia.
- Maniglia: piastra di ferro bombata, viti a taglio, toppa, leva d'ottone ripiegata verso la porta. Pelle: gira sul bordo della panca, con ciocche fitte sull'orlo.
- Controllati i costruttori che le usano: 14 rifugi, capanna, biglietteria, tettoia, fermata e i pezzi delle case. Nessun numero rotto.
- Nel paese gli arredi di un isolato non spariscono da lontano (`C.raccolto`): lì alberello, lanterna, maniglia e pelle usano meno triangoli.

| Pezzo, triangoli | Prima | Rifugi | Paese |
|---|---|---|---|
| Porta intera (con corpo di prova) | 170 | 900 | 748 |
| Lanterna | 716 | 2.132 | 956 |
| Legnaia da 2 m | 8.414 | 17.316 | 17.316 |
| Alberello | 2.554 | 22.604 | 9.572 |
| Panca con pelle | 332 | circa 2.600 | circa 1.340 |

- La prova ora misura i millisecondi: `costo-kalcher`, `costo-rinner`, `costo-tenne`, 40 fotogrammi interi in Ultra con la gente seduta; mediana (`ms`) e 90° percentile (`ms90`) in `misure.json`, accanto alle chiamate.
- Aperto: la legnaia nel paese costa ancora il doppio di prima. Si decide coi millisecondi.

## 29/12, giro 52408182538 guardato (codice 0182dc68 contro 158b1255)
151 foto per versione, 0 nere, 0 errori: il programma nuovo dello steccato si compila. Immagine intera: triangoli +2,8% in media, chiamate 453 → 448. Voti proposti, quello vero lo dà la regia.

| Pezzo | Prima | Dopo | Che cosa mancava nella foto |
|---|---|---|---|
| Steccato | 3,5 | 6,5 | fibre deboli a 50 cm, corteccia a macchie chiare |
| Alberello | 5 | 6,5 | neve a lenzuolo, uguale su ogni ramo |
| Legnaia | 4,5 | 7 | fianchi dei ceppi lisci |
| Lanterna | 5,5 | 6 | macchia verdina dal bordo netto nel vetro, c'era già prima |
| Focolare | 5 | 6 | braci spente chiare, sembravano cristalli rosa |

Corretto dopo quelle foto (02b517e8, nel giro 52412081990): fibre e solchi dello steccato, neve a mucchietti, braci spente quasi nere, fiamma sotto la soglia della macchia. La causa della macchia è un'ipotesi: la conferma o la smentisce la foto.

## 29/12, tavolo tondo e sedia (visti solo in anteprima, non in partita)
- Tavolo: doghe di larice con vena, fili smussati e viti dentro il cerchio d'alluminio, al posto del disco bianco di un solo colore.
- Sedia: montanti e nodi alternati, bordo arrotolato, tubo più tondo, al posto delle losanghe piatte.
- Costo: sedia 5.056 triangoli, tavolo circa 3.250. Rinneralm 301.150 → 352.354 (a inizio tema 181.830), Edelweiss 216.307 → 241.909 (a inizio tema 191.315); 14 rifugi e capanna 2.560.161. Quasi tutto sparisce oltre 95 m. Se `costo-rinner` pesa, la prima cosa da ridurre è l'intreccio.

## 29/12, fermo in attesa di Fabio
- Fatto: steccato, alberello, legnaia, lanterna, focolare, banco, maniglie, pelli, tavolo tondo e sedia, tutto spinto.
- Non visto in partita: correzioni dopo il giro 52408182538, banco, maniglie, pelli (nel giro 52412081990, partito e non guardato); tavolo e sedia non sono in nessun giro. Millisecondi non letti.
- Prossimo passo: scaricare il giro 52412081990, guardare foto e tempi `costo-*`, alleggerire l'intreccio se il Rinneralm pesa, poi un giro nuovo per tavolo e sedia.

## 29/12, muretto delle strade (chiesto da Fabio, non ancora visto in partita)
- Prima: un pannello liscio con le pietre dipinte e la copertina a striscia. Ora: pietrame spaccato grigio incastrato, scaglie nei vuoti, 5,5 cm di profondità calcolata lungo lo sguardo, ombre fra le pietre, umido e neve sulle sporgenze; sopra, lastre vere di circa 70 cm che sporgono, con fughe e filo smussato.
- `src/strade.js`: `sassi`, `muraglia`, `lastre`. Un programma grafico in più, compilato con glslang. Mappa 1024×512 con l'altezza nel quarto canale, circa 0,6 s al caricamento sul PC.
- Costo in Node su 240 m di prova, muro dai due lati: 598 → 11.040 triangoli. Costo grafico della profondità: da misurare in partita (palina-50cm e palina-2m).
- `strumenti/anteprima-muro.mjs`: vista e controllo del programma senza browser.

## 29/12, resto delle foto del giro 52408182538
- Finestre da vicino: le tende hanno il bordo a gradini (saxner, midls, 50 cm e 2 m) e le candele sono strisce piatte. Il disegno dietro il vetro è a punti grossi. Cerniere bianche lisce.
- Vetrata Stubn: vetri neri, senza stanza né riflesso. Finestra Kalcher al sole: cornice quasi bruciata.
- Cibi: grappa col fiore di plastica, speck del tagliere a scaglie rigide. Birra, brulé, canederli e strudel reggono.
- Tavoli: posate piatte come adesivi, broccoli a palline. Parapetto, scandole e tavoli reggono.
- Nel giro 52415865281 (eae47d4d, sostituisce il 52412081990 annullato in coda): banco, maniglie, pelli, tavolo, sedia, muretto e millisecondi.

## 29/12, giro 52415865281 guardato (eae47d4d contro 158b1255)
151 foto per versione, 0 errori. Triangoli medi per foto 3,66 → 3,83 milioni (+4,7%), chiamate 448 → 448. Aumento maggiore: terrazza del Rinneralm (sedia-10m 2,29 → 3,80 milioni). Le tre foto `costo-*` risultavano nere anche nella versione vecchia: falso allarme della prova, che leggeva la tela dopo una pausa. Corretto, ma i millisecondi di quel giro sono persi.

| Pezzo | Prima | Proposto | Resta |
|---|---|---|---|
| Muretto | 3 | 7,5 | era scuro e macchiato da vicino: corretto dopo |
| Retro del banco | 3 | 7,5 | quadro elettrico liscio |
| Tetto e piano del banco | 4 | 7 | piano ancora sfocato a 50 cm |
| Maniglia | 4 | 8 | niente di grave |
| Tavolo tondo | 5 | 8 | bordo d'alluminio pulito |
| Sedia | 6 | 7,5 | in ombra è molto scura |
| Pelle | 4 | 4,5 | ciuffi come schegge: rifatta a riccioli dopo |
| Lanterna | 5,5 | 7 | macchia quasi sparita, abbassata ancora dopo |
| Focolare | 5 | 7 | braci giuste, alone viola della fiamma |
| Alberello | 5 | 7 | neve ancora un po' a placche |
| Steccato | 3,5 | 7,5 | niente di grave |

## 29/12, prova sul PC di 4d8e010f (porta propria, copia servita controllata, turno `rifugi`)
Una prova precedente era finita sulla porta 5461, già occupata dal server di un'altra chat: foto e tempi scartati. Questa vale: 15 foto, 0 errori. Tempi Ultra in millisecondi (fra parentesi il 90° percentile), la mia copia due volte e in mezzo il main di partenza (01fb7b9e):

| Terrazza | Mia, 1ª | Main | Mia, 2ª | Triangoli main → mia |
|---|---|---|---|---|
| Kalcher | 29,0 (35,7) | 30,0 (37,9) | 32,7 (42,8) | 1,81 → 1,98-2,13 M |
| Rinner | 32,8 (35,9) | 38,8 (42,9) | 39,1 (49,2) | 2,20 → 2,63-2,66 M |
| Tenne | 36,6 (41,3) | 37,1 (41,9) | 37,0 (42,1) | 3,01 → 3,23-3,28 M |

La differenza sta dentro lo scarto fra le mie due passate: nessun peso misurabile, quindi alberelli e legnaia non alleggeriti. Una passata sola di main: non esclude differenze di 1-3 ms.

- Visti in partita: vetrata Stubn (la sala si vede; prima il fondo nero stava 1 cm davanti al vetro) 7,5; muretto 8 a 2 m, 7 a 50 cm (orli delle pietre sgranati); pelle 7 a 2 m, 6 a 50 cm (ricci a punta); posate 6,5; lanterna 7,5.
- Tende a gradini e candele nei riquadri arancioni: visti anche sul PC, stessa causa. `vetri()` somma il colore del telo anche dove l'alfa è zero, e in `tende.webp` lì c'erano avanzi a blocchi. Ora `strumenti/candele.py` moltiplica il colore per l'alfa; `disegni.js` non è toccato. Immagine 204 → 366 KB. **Controllato solo simulando il vetro fuori dal gioco, non in partita.**
- Restano: orli sgranati del muretto da vicinissimo, cerniere bianche lisce, spiragli chiari fra i tratti di muro davanti alla Stubn, schienali quasi bianchi nella stanza dipinta della Stubn.

## 29/12, ultimi tre difetti segnalati dalla regia
- Spiragli nel muro davanti alla Stubn: ogni tratto finiva dritto per conto suo e sul lato esterno della curva restavano spicchi fino a 4 cm. In `stubn()` i tratti vicini ora hanno lo stesso taglio a metà angolo e la neve sopra si sovrappone un po'. Triangoli uguali (207.784).
- Cerniere bianche: `telaio()` in `pezzi.js` (assegnatomi dalla regia solo per questo) le faceva di due facce lisce grigio chiaro che riflettevano il cielo. Ora ferro scuro, 6 mm per lato, tre nocche. Stanno fra i particolari che si vedono solo entro 30 m (Ultra; 20 in Alta, 8 in Media): da lontano 0 triangoli in più, da vicino da 576 (Kalcher, 18 finestre) a 2.032 (Midls, 64).
- Sedie dentro la Stubn: non sono oggetti, sono dipinte in `public/interni/stanze.webp`, fatto da `strumenti/stanze.py` con Blender. Lo schienale è una tavola piena larga 42 cm e il vetro sposta l'immagine come se fosse su pareti e pavimento, quindi di sbieco si allunga. Lavoro lungo, lasciato: servono schienali a stecche in `sedia()`, sedie più lontane dal vetro nelle due sale chiare (file 4-5) e un nuovo calcolo delle immagini. (Corretto dopo: Blender 5.3 c'è, usato per la stanza vera.)

## 29/12, ultima prova sul PC (465c1680): 13 foto, 0 errori
- Visti in partita e a posto: tende col bordo liscio (casa-3, Midls, Saxner), candele senza riquadri (casa-1, Midls), muro della Stubn senza spiragli, cerniere scure a tre nocche. Voti proposti: tende 7,5, candele 7,5, muro 7, cerniere 7.
- Restano: righe scure sottili sui giunti del muro della Stubn; sedie dipinte nella stanza; numeri civici 26 e 15 coperti in parte dalla trave della tettoia (casa-1 e casa-3, 2 m); orli sgranati del muretto della strada a 50 cm; ricci della pelle a punta. Il tema resta aperto, sotto il 9.
- Millisecondi non rimisurati dopo 4d8e010f: le modifiche seguenti aggiungono solo le cerniere, entro 30 m.

## Stubn viva (ramo claude/spigolo-stubn-viva)
- Da vedere (segnalato da gesti dalle foto Mac): verso (233, -1342), accanto alla Stubn, il lastricato sta più in alto della quota su cui cammina la gente e i piedi ci affondano. In `parcheggio()` di `paese.js` l'asfalto è posato 10 cm sopra il suolo; non ancora misurato lì, né corretto: è un pezzo a parte.
- Righe delle ossa: la gente dietro ai vetri le prende solo se nessun gruppo fuori si sta montando e ne restano almeno 12; le rende se un gruppo vicino aspetta proprio quelle. Letto nel codice, non ancora visto in partita.

## 29/12, regole nuove: rifugi su main e pezzi guardati da soli
- `claude/spigolo-rifugi` è su main: 8cbd9dee. Prove passate: costruzione e `insegne-vere`. `lavagna-rifugi` si ferma con un errore in `bancone.js` (`rovina` manca nella prova): né la prova né `bancone.js` sono toccati da questo tema, non corretto.
- Studio senza il gioco: `node prove/rifugi-da-solo.mjs <cartella> <muro|stubn|pelle|civico> [vista]`. `SERA=1`, `FILM=12` per le strisce, `MS=1` per i tempi. Le sue luci imitano il gioco ma non sono il cielo vero.
- Muro lungo la strada (`strade.js`, chiesto da Fabio): prima massi fino a mezzo metro, tutti lunghi uguali; ora pochi da 25 cm, tanti da una mano, scaglie; ogni pietra ha forma, inclinazione e roccia sue (sei grigi). Orli: niente più dentini, passaggio di almeno 9 mm. Neve: non più una striscia uguale, ma mucchi continui da 0 a 23 cm con orli mossi e pietra nuda. Su 240 m di prova coi muri dai due lati: pietra 11.874 triangoli (uguale), asfalto e neve 16.560. Prova: `muro-strada.mjs`.
- Piedi nei piazzali: l'asfalto di `parcheggio()` sta 10 cm sopra il terreno e chi gioca camminava alla quota del terreno. I passanti (`passeggio.js`) erano già giusti. Ora `sopraAsfalto` in `paese.js` dà la stessa altezza a chi disegna e a `a-piedi.js` (una riga). Misurato in Node su 4.386 punti: da 10 cm a 2,4 al massimo. La correzione di furto-auto (`guida-auto.js`) copre le strade e prende il maggiore fra i due valori: le due stanno insieme. Prova: `piazzali-piedi.mjs`.
- Pelle: via le ciocche a punta, ora riccioli tondi sull'orlo e vello più fitto (2.505 → 6.218 triangoli da vicino, nel paese quasi uguale). Vista solo in anteprima.
- Civici: abbassati di 20 cm sotto il puntone (`facciate.js`), da guardare nello studio.
- **Villaggio dei Krampus** (ramo `claude/spigolo-krampus-villaggio`, 212, 1306). Posti in `krampus-posti.js`, cose rimediate in `krampus-cose.js`, case in `krampus-capanne.js`, campo in `krampus-park.js`, elenco dei pezzi in `krampus-officina.js` (gira nel lavoratore), montaggio in `krampus-villaggio.js`. Una riga in `officina-case.js` per il tipo `krampus`. 1,16 milioni di triangoli, 440 mila solo sotto i 95 m. Prove: `krampus-posti`, `krampus-conta` (numeri sani, neve disegnata entro 7 cm da quella che si sente). Foto: `krampus-studio.mjs`. Non ancora agganciato al gioco.
- Entrata: massi con la neve dal bordo morbido, etichette dei cassonetti e della sbarra leggibili, piumino e cassetta nella garitta. Solo prova dei numeri, foto in arrivo dai Mac.

## 29 dicembre, sera: l'entrata degli impianti e il negozio di sci

Chiesto dall'utente: l'entrata in paese deve essere come quella vera, col negozio dove si compra davvero. Guardata in Street View da ogni lato; nel gioco nessuna immagine, nessun marchio, nomi inventati.

- **Edificio** (`facciata-valle.js`, `stazioni.js`): piano terra a vetri scuri per tutta la lunghezza, col deposito sci dietro; via il negozio finto e i portoni in mezzo. Il tetto finisce tondo verso le scale.
- **Biglietteria** (`biglietteria.js`): nastro di vetri scuri in alto, fascia grigia dietro ai quadri, fronte scuro sotto la mensola, pannello dei servizi, quattro colonnine alla scala, totem scuro col cestino d'acciaio.
- **Piazzale** (`ponte-valle.js`): cubetti di porfido ad archi al posto dei masselli; via i cavalletti di legno.
- **Attorno** (`attorno-valle.js`, nuovo): sbarra, garitta, due lampioni, cassonetti, aiuola, tombino, cavalletto del negozio. Con i loro muri.
- **Negozio** «Lamina», sotto le arcate della Stub'n (`negozio-misure`, `-reparti`, `-casa`, `-merce`, `negozio.js`): ci si ferma sul cerchio davanti alla porta, si entra, si gira fra sette reparti, si compra con le monete del gioco e il capo è subito addosso. Prezzi e gradi sono quelli dell'armadio. Le racchette sono una fila nuova (`bastoncini.js`).
- Righe in file altrui: `edile.js` (apertura vuota), `progressi.js`, `pagina-mia.js`, `guardaroba.js`, `attrezzatura.js`, `figurine.js` (racchette), `main.js` (`azioni.negozio`), `sopravvivi.js` (aggancio del negozio accanto alla locanda).
- Prove: `node prove/entrata-conta.mjs`, `node prove/negozio.mjs <cartella>`. In partita non ancora visto.
- **Villaggio dei Krampus** (ramo `claude/spigolo-krampus-villaggio`, 212, 1306). Posti in `krampus-posti.js`, cose rimediate in `krampus-cose.js`, case in `krampus-capanne.js`, campo in `krampus-park.js`, elenco dei pezzi in `krampus-officina.js` (gira nel lavoratore), montaggio in `krampus-villaggio.js`. Una riga in `officina-case.js` per il tipo `krampus`. 1,16 milioni di triangoli, 440 mila solo sotto i 95 m. Prove: `krampus-posti`, `krampus-conta` (numeri sani, neve disegnata entro 7 cm da quella che si sente). Foto: `krampus-studio.mjs`. Non ancora agganciato al gioco.
- Entrata: massi con la neve dal bordo morbido, etichette dei cassonetti e della sbarra leggibili, piumino e cassetta nella garitta. Solo prova dei numeri, foto in arrivo dai Mac.

## 29 dicembre, notte: il villaggio dei Krampus si aggancia al gioco
- `krampus-campo.js` (nuovo): la neve dei salti si somma alla fisica, muri, tavolo e fuoco fermano chi scia, chi vola sopra il ciglio passa, massi e alberi restano fuori. Righe in file altrui: `avventura.js` (chiamata, posti liberi, massi), `calpestio.js` (chi va a piedi sente le maglie di `mondo.krampus`); `paese.js` (`occupato`).
- A trama: in `krampus-scena.js` serve `mondo.krampus = gruppo`.
- Prima mandata di foto: la pagina di prova ignorava fuochi e lanterne, ora usa la luce del gioco aperto. Rifatti cumuli, pellicce, gomme, balle, maschere, tende, scale e terra attorno al fuoco; assi e balle dei salti seguono il pendio di lato (prima restavano scoperte fino a 40 cm).
- Peso: 1,48 milioni di triangoli, 548 mila solo sotto i 95 m. Costo in ms non ancora misurato. In partita non ancora visto.

### 29 dicembre 2026 · Villaggio dei Krampus più grande (da vedere in partita)
- `src/krampus-vita.js`: neve calpestata con sponde e orme (un piede e uno zoccolo), neve addossata ai muri, ghiaccioli, pelli tese, stendardi, paline, panni, tettoia, interni pieni.
- `src/krampus-strane.js`: cerchio dei totem col trono sul terrazzo, bottega delle maschere, tenda di pelli, vedetta, albero dei campanacci, gigante di paglia, gerle e gabbia dei trofei, carbonaia. Posti in `POSTI.altre`: letti, sedute e porte non cambiano.
- `src/krampus-cartello.js`: arrivando esce in alto «Villaggio dei Krampus», una volta per arrivo. Si aggancia da `campoKrampus`, senza toccare file altrui.
- Snellire le maglie non ha cambiato i ms: `COSTO=1 node prove/krampus-studio.mjs <vista>` spegne un pezzo alla volta e dice chi pesa.

### 29 dicembre 2026 · Il villaggio per quattordici (da vedere in partita)
- `POSTI` ha 14 letti (yurta 4, vagoncino di funivia 3 in coda ai sette di prima), 14 sedute su due fuochi (`fuochi`), 14 posti a tavola (`w` 7), `lavori`, `ganci`, `ingombri`. I primi sette posti, le porte e le linee dei salti non cambiano.
- Forme in `src/krampus-altri.js`: yurta, vagoncino, secondo fuoco, officina, palco, muro dipinto, cavalletti, ganci. `prove/krampus-nascosto.mjs`: dalle piste non si vede da nessun punto in più (5,5% prima e dopo).
- Peso: `src/krampus-maglie.js` divide i pezzi grandi a riquadri e tiene quattro copie leggere; da dentro una capanna il resto va in versione leggera. Dallo spiazzo 1,8 milioni di triangoli prima di scartare quello alle spalle, dal salto 0,6. I ms vanno rimisurati.
A trama: `lavori.luis` è Vigil; chi suona (`burga`) sta a terra davanti al palco, non sopra.

### 29 dicembre 2026 · Un paese di undici case (pianta da votare, niente visto in partita)
- `src/krampus-case.js`: palafitta (Zack), cucina (Perchta), cantiere (Gidi), officina a mezzo bidone (Urschl), doppia (Hias e Hois), secchio (Vigil). `POSTI.letti[].di`, `fuoco.sedute[].di` e `ganci[].di` dicono di chi è ogni posto; la strada d'arrivo passa fra le case.
- `src/krampus-maglie.js`: quello che sta sotto i tetti si disegna solo da vicino e non fa ombra.
A calpestio: una riga mia in `raccogli`: se `geometry.userData.vero` c'è, si sentono solo i primi `vero` indici (gli altri sono copie leggere). Altrove non cambia niente.

### 29 dicembre, notte: il negozio di sci rifatto, fuori e dentro (visto nello studio, NON in partita)
- `strumenti/negozio.py` → `public/interni/negozio.bin`: stanza costruita in Blender con la luce calcolata. Vuole `FONT=<cartella con bc-600-normal.ttf e bc-800-italic.ttf>`, ricavati con fontTools da `@fontsource/barlow-condensed`; `strumenti/negozio-merce.json` viene da `negozio-reparti.js` + `progressi.js`.
- `src/negozio-stanza.js` la monta nel gioco: riflessi da una foto della stanza fatta una volta, commesso e cliente vivi (`persone.js`) che si parlano. `src/negozio-urti.js`: gli ostacoli. `negozio-casa.js`: vetri, telai, porta, lampade e tutta la facciata.
- `src/negozio.js`: a piedi si entra dalla porta e si cammina; davanti a un pezzo compare «Guarda» e si apre il suo cartellino. Con gli sci ai piedi resta il cerchio davanti alla porta.
- Prove: `prove/negozio-cammina.mjs` (Node: porta, 7 reparti, 5 muri), `prove/negozio.mjs <cartella> [fuori|dentro|reparto|compera|piedi]` (studio).
- File di altri, poche righe: `src/appoggi.js` (i pezzi con `urto`/`senzaUrto` accanto a un rifugio non nascondono più i suoi muri a chi cammina), `src/lumi.js` + `src/luce.js` (`DENTRO`: lampade accese anche di giorno per chi è dentro).
- A chi prova in partita: entrare a piedi dalla porta, girare fra gli scaffali con la camera, comprare, uscire; guardare che non nevichi dentro.

### 29 dicembre, notte: arredi dell'entrata rifatti (visto nello studio, NON in partita)
- `src/arredi-entrata.js` (nuovo): cassonetti, sbarra, lettore, garitta, lampioni, aiuola, cavalletto e tombino; `attorno-valle.js` dice solo dove stanno. `facciata-valle.js`: massi del torrente a spacco, con crepe e neve. `biglietteria.js`: le sdraio di `sdraio.js`.
- La regia li ha visti sul foglio: 8. Resta un difetto piccolo: da 50 cm il bordo della neve sui massi è spezzettato.
- Il negozio di sci nuovo (stanza e facciata) NON è qui: resta sul ramo `claude/spigolo-stubn-viva`.

## 29 dicembre, sera: il villaggio si rompe e pesa meno
- Le case dei Krampus si sfondano e bruciano con lo stesso sistema dei rifugi. `node prove/krampus-rotture.mjs` (13 case, tutto giusto; solo conti, non visto in partita).
- Copie leggere rifatte col semplificatore di meshoptimizer, in un lavoratore a parte (`krampus.worker.js`, `krampus-snelle.js`): dallo spiazzo 1,74 milioni di triangoli → 0,57; ombra 0,62 → 0,17; nella pagina il passo più lungo 147 → 9 ms.
- A chi tiene `breccia.js`: una riga in `vicine()`, `n = g.userData.vero ?? I.length` (le copie leggere in coda all'indice non sono muro).
- A chi tiene `fabbrica.js`: `risposta()` è la stessa funzione di prima col nome; in più `aParte()`/`congeda()` per il lavoratore dei Krampus e `parti`/`lontana` passate a `userData` in `metti()`. Per rifugi e case non cambia niente.

## 29 dicembre, notte: il villaggio dei Krampus si stringe (niente visto in partita)
- Pianta nuova in `src/krampus-posti.js`: le case stanno a cerchio attorno ai due fuochi, a 2,5-4 m una dall'altra, con la porta verso il fuoco; nove vicoli, ognuno esce dietro. `POSTI.vicoli`, `POSTI.riempi` (cataste, steccati, slitta da carico: ingombri), `POSTI.corno` (corno d'allarme alla vedetta), `POSTI.armi[]` {di, capanna, x, z, giro, alto, prendi}: i ganci accanto a ogni porta.
- `node prove/krampus-vicoli.mjs`: distanze fra le case, due vie d'uscita diverse da ogni porta, ganci e corno raggiungibili, nessuna foto dello studio presa da dentro un muro.
- Recinto con mangiatoia e serra (`src/krampus-fattoria.js`), incendio della serra (`src/krampus-rogo.js`, provato con `node prove/krampus-serra.mjs` su fuochi finti). Mancano gli agganci nel gioco, quando il villaggio entra in partita: `new RogoSerra(mondo, serra)` dove si monta `mondo.krampus`, e in `persone.js` la riga dei `gruppi` che comprende `mondo.krampus.userData.pavimenti`.
- Mucche dei Krampus (`src/krampus-mucche.js`, `node prove/krampus-mucche.mjs`): mangiano, si agitano, caricano, escono se il cancello è rotto. Primo modello, DA RIFARE (occhi, zampe dietro, manto); mai viste in partita. A chi tiene `animali*.js`: aggancio di `Mucche`, `testaGiu`, `tozza`, `colloCorto`, voce `mucca` e suoi suoni; le altre specie restano come prima.
- Case dei Krampus, `src/krampus-tetti.js`: neve che segue la falda (colmo 6-8 cm, mezza falda 24-37), zoccoli di sassi o tronchi fino a terra, finestre e porte vere, ganci per le armi (`POSTI.armi`: i pioli sporgono 10-23 cm dal filo della casa). `node prove/krampus-attacco.mjs`. Sentieri con l'orlo sfumato da un velo trasparente. Non visto in partita.
- La Scala dei Diavoli (`SCALA` in `krampus-posti.js`, forme in `krampus-salti.js`, `node prove/krampus-salti.mjs`): cinque salti in fila sulla parete nord, da 6 a 42 m di volo (3,3 s). Parte da (310, 1180), si arriva in pista a (179, 1047). Solo conti con la fisica del gioco, non vista in partita.
- A chi tiene `fabbrica.js`: `aParte()` adesso tiene fino a due lavoratori dei Krampus insieme; `krampus-villaggio.js` chiede tre pezzi alla volta invece di uno. Per rifugi e case niente cambia.
- `krampus-cartello.js`: la scritta d'arrivo è più piccola e sta nel suo riquadro.

## 29 dicembre, notte: difetti visti nelle foto del villaggio
- Neve che si apriva (triangoli scuri sulla Gola e sul Batacchio): i riquadri di una maglia a livelli diversi non combaciavano sul confine. Ora i punti del confine stanno fermi (`krampus-snelle.js`). Prova `prove/krampus-assi.mjs`: guarda ogni rampa dall'alto, anche coi riquadri a livelli alterni; prima 1288 e 1074 punti scoperti, ora zero. Tempo del lavoratore uguale. Da rivedere nelle foto.
- Gerla: le gomme davanti bucavano la rampa di qualche centimetro, abbassate.
- Mucche: chiazze lisce perché il 13,2% del pelo stava sotto la pelle, ora 1,6% (`gusci=10000` nella scheda, gli altri animali non cambiano). Da rivedere nelle foto e da misurare sulla scheda grafica.
- A regia / a chi tiene `src/disegni.js`: in `muratura()` la riga `reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.95,.88)*(.05+.42*su*su)` (e quella di `st==14`) è il riflesso del sole sulla neve, ma non si spegne di notte: nello studio, di sera, neve e muri delle case restano circa il doppio più chiari del prato. Proposta: moltiplicarle per `mix(1.,.08,uGiorno.w)` (`uGiorno` c'è già in quello shader). Cambia tutte le case del gioco di notte: non l'ho toccata.

## 30 dicembre
- Riflesso del sole spento di notte (dfa2ff30, su richiesta della regia, `src/disegni.js`): visto nello studio (Linux) su tre case del paese e tre dei Krampus, giorno e notte, più due interni. Di giorno le tre case del paese differiscono al massimo di 14 su 255 in pochi punti, media sotto 0,1. Gli interni non si scuriscono in modo visibile. Non visto in partita.
- Gola, Batacchio, Gerla senza buchi, mucche senza chiazze: visti nello studio (Linux).
- Restano: mucchio di neve della serra col bordo netto, mucca morta affondata e con la pancia rosa.
- Peso nello studio sul PC, 1280x800: piazza 20 ms, dall'alto 14, schiena-corsa 11 (limite 2). Quasi tutto colore dei punti, non triangoli. `COSTO=2` in `krampus-studio.mjs` conta quante volte si ridipinge un punto e prova due rimedi.

## 30 dicembre — Il faro dei Krampus (chiesto da Fabio)
- `src/krampus-faro.js` la torre (17,6 m: piede di sassi, fusto di assi cerchiate, scala attorno, ballatoio coi campanacci, lanterna col fuoco e la lente, tetto di rame, due corna), in `POSTI.altre` a x 221,1 z 1359,2, la quota alta accanto al cerchio dei totem. `src/krampus-fascio.js` la luce che gira: una maglia sola da 4.522 triangoli, nessuna luce di three.js, un giro in 12 s; di giorno non si disegna.
- Di notte il fascio si disegna anche oltre i 900 m, dove il villaggio sparisce: dalle piste entro 2 km si vede dal 15% dei punti (conto in Node con terreno e bosco). `prove/krampus-nascosto.mjs` salta il faro di proposito.
- Peso: 343.124 triangoli, 115.680 solo da vicino; copie leggere 190k → 106k → 44k → 15k → 2,6k. Posti, vicoli, nomi, attacco, nascosto e magre passano. `krampus-conta` è rossa per «vita» (476.372), non per il faro.
- Mucca a terra: provato un petto più largo in `animali-crollo.js`, ma da 0,155 in su la testa resta alta, appoggiata al corno. Tolto: affonda di pochi centimetri, resta così.
- Il bordo del mucchio della serra: nello studio la neve attorno è un materiale semplice, quindi lo stacco va giudicato in partita.
- Prime foto del faro (Linux, giro 52640196670), corretto tutto insieme: fascio largo il doppio e fermo, sassi che bucavano la porta, tetto vuoto da sotto, ferro arancione, neve a punte al piede, legni a serpente.
- `src/krampus-cose.js`: i teschi di tutto il villaggio erano senza corna, il codice era finito in coda a un commento (98ef63a0). Tornate, più leggere su quelli piccoli.
- A regia e a chi tiene `src/fiamme.js`: di notte le fiamme all'aperto escono verdi e spente anche nel gioco, perché la foschia di `luce.js` le tratta come cartelli non illuminati (`PIATTO`, per `uGiorno.z`). Corretto in 4cac8ad7, commit a parte: `fog: false` e forza legata a `uEspo`. Da vedere in foto e poi in partita.
- Peso, primo rimedio (fa014ef9, `src/krampus-maglie.js`): ogni parte si disegna prima come sola forma, poi si colora dal più vicino in là. Interruttore `FORME.su`. Magre, rotture e serra passano. Immagine uguale e colori per punto: `prove/krampus-forme.mjs`, in corso su Linux. Millisecondi: non misurati, si aspetta trama per il turno del PC.
- Faro: il bordo del fascio andava a zig-zag perché la sfumatura si piegava a ogni tratto del nastro (05bb1a23). Da rivedere in foto.
- Faro, teschi, fiamme: visti nello studio (Linux, giro 52644143072). Fascio dritto, corna tornate, fiamme gialle di notte. Non visti in partita. Le braci dei fuochi di notte erano rosa: scurite in `krampus-cose.js`, da rivedere in foto.
- Peso, secondo rimedio (`src/krampus-maglie.js`, `svelto`): nel materiale delle case 30 rumori su 37 si leggono da un cubo di sorteggi 64³ (256 KB) invece di rifarli; gli 8 dei rilievi restano calcolati. Solo per il villaggio; interruttore `FORME.colori`. Le chiazze cambiano posto, non aspetto. Da vedere e misurare. Se vale, è proponibile per tutte le case del gioco (`in3` in `src/ombre.js`).
- Fabio, 30 dicembre: «krampus ottimizza il più possibile e poi mettilo dentro».
- Rifiniture del villaggio (Fabio: «rifinisci alcuni dettagli del villaggio… da farlo perfetto tripla A»; elenco di trama nelle note comuni, `krampus/villaggio-rifiniture.md`). Spruzzi al piede e macchie in piazza avevano una causa sola: la neve al piede di `src/luce.js`, che nello studio non si accendeva perché mancava la carta del suolo (ora c'è, `prove/krampus-studio.html`). Solo per il villaggio `PIEDE` in `src/krampus-maglie.js` la cambia: bordo pulito, niente macchie sul battuto. Fodera scura dentro ogni muro (`parete`, tabella `COLMI`): niente luce dalle fessure né sotto gronda; prova nuova `prove/krampus-gronde.mjs`. Bordi della neve scivolata più larghi (`manto`), corde lunghe più grosse (`corda`).
- Difetto del terzo rimedio trovato in foto: con le copie anticipate l'ombra a terra di doppia, cantiere e vedetta spariva (copia da 7 cm). Ora l'ombra si ferma alla copia da 2,8 cm (`FONDO`): dalla piazza 326 mila triangoli d'ombra invece di 228.
- Peso, quarto e quinto rimedio (misura di trama su ab005249: case 12,1 ms in piazza, 2,6 a 90 m). `ramiVeri` in `src/krampus-maglie.js`: nel materiale comune neve fresca, neve dei tetti, tela, intonaco e boccali stanno in rami con dentro letture o derivate, e su Windows quei rami si eseguono sempre; ora la nitidezza si trova una volta sola in cima e i rami saltano davvero. A chi tiene `src/disegni.js`, `src/luce.js`, `src/neve-sopra.js`: se la misura conferma, vale per tutte le case del gioco. Una sola ombra per pezzo (`sola-ombra`, due facce); oltre 30 m dal paese le case sono una maglia sola (`fuso`), che si spegne se qualcosa si rompe. Interruttore `FORME.fusi`. Prova `prove/krampus-fuso.mjs`.
- Tetti nuovi della regia per villaggio e quattordici Krampus insieme, 1920×1080 Ultra: 12 ms in piazza e al fuoco, 5 a 35-45 m, 1 a 90 m, zero oltre 150 m. Terza copia nella maglia fusa (`remota`, 16 cm d'errore): oltre 115 m 14 mila triangoli in tutto; oltre 150 m niente ombra, vetri e veli. Nel gioco le ombre lontane si rifanno già solo quando serve (`src/ombre-lontane.js`): lo studio le rifà a ogni quadro e le conta troppo.
- Foto dal PC (30 dicembre): piazza, gronda, soglia e panche a posto. Da lontano le case perdevano le pareti: la copia da 7 cm annullava le assi sottili (un terzo della parete). Ora oltre i 60 m c'è il `guscio` (solo i triangoli che da fuori si vedono, pareti intere, metà peso) e oltre i 115 m punti fusi in celle da 35 cm. Prova nuova `prove/krampus-pareti.mjs`; `prove/krampus-cotto.mjs` prepara i pezzi prima, così il turno sul PC non si perde a costruirli.
- Visto nello studio (PC, 892c575a): a 60 e 130 m, dall'alto e verso il faro pareti, tetti e ombre ci sono, nessun errore dalla scheda. Dato il via alla trama per unire e misurare. Mancano: tempi, notte col materiale nuovo, partita. Lo studio impiega due minuti a caricare anche coi pezzi leggeri: la prossima volta che gira scrive dove va il tempo (`conto.speso`).
- Misura di trama a 1920×1080 (93b8c0c4), case da sole, ms di scheda: piazza 9,0 · fuoco 9,7 · arrivo 5,5 · dall'alto 5,5 · 90 m 3,2 · 300 m 0,65. Da lontano pesano i disegni separati (91 a 90 m, 60 a 300), non i triangoli. Rimedio: `fusiAltri` in `src/krampus-maglie.js` unisce fumi, fiamme, vetri e neve pestata del paese, uno per materiale; a paese fuso non si interrogano più i 53 pezzi uno per uno.
- Tetti nuovi in partita, villaggio e corpi: 13 ms in piazza e al fuoco, 6 all'arrivo e dall'alto, 2 a 90 m; oltre 150 m, di spalle e dietro un dosso nessuna chiamata. Fatto: guscio già da 30 m (162 mila triangoli, prima 261); oltre 150 m da ogni pezzo un disegno solo (`intero`, 53 mila) più fumi e fiamme fino a 300; dietro un dosso niente (`prove/krampus-dosso.mjs`: 624 punti, mai spento mentre si vedeva); alle spalle niente ombra. Le fusioni si fanno a passi piccoli.
- A trama (`src/krampus-scena.js`): `this.casa.userData.distanza(this.camera.position.x, this.camera.position.z, this.camera)`. Senza la camera tutto va come prima, ma dosso e spalle non si spengono.
- Prima partita di trama: case pronte dopo 144 secondi, tre blocchi da 12-15. Ora `public/krampus/lontano.dat` (2,36 MB, lo fa `strumenti/krampus-lontano.mjs`) porta il villaggio visto da fuori: compare subito; i pezzi veri si montano da sé dal più vicino, sotto i 480 m, e finché uno manca c'è la sua copia (`src/krampus-lontano.js`). Tolte le fusioni a gioco aperto. Prove: `prove/krampus-lontano.mjs`, `node strumenti/krampus-lontano.mjs prova`. Lo studio non usava i pezzi pronti: erano fatti su una neve diversa da quella del gioco; corretto.
- In `src/fabbrica.js`: `vestito(tipo)` e tre lavoratori dei Krampus se il computer ha più di 12 fili.
- A piedi prima che i pezzi veri dei Krampus siano arrivati: le copie vicine sono figli del villaggio e hanno i loro muri per `calpestio.js`; le 14 stanze sono chiuse da una scatola invisibile, col pavimento alla quota giusta, finché la casa vera non prende il loro posto. Prova: `prove/krampus-calpestio.mjs` (solo Node, non vista in partita).
- `lontano.dat` si chiede solo entro 500 m dal centro (`SCARICA` in `src/krampus-villaggio.js`); prima c'è soltanto la luce del faro. Prova: `prove/krampus-scarica.mjs`.
- A regia e trama: il gioco pubblicato però lo scarica lo stesso alla prima apertura, con tutta `public/krampus/` (circa 30 MB), perché `vite.config.js` (`offline`) mette in scorta ogni file. Proposta, non applicata: in `F` aggiungere `&& !f.startsWith('krampus/')`; nel gestore `fetch`, accanto a `'/voci/'`, `||e.request.url.includes('/krampus/')`, così restano salvati dopo il primo uso.
- Foto sul PC (361937f1, solo studio): copia pronta in 0,8 s; tutti i 53 pezzi in 2,8 s, ma erano già cotti: nel gioco no. Da lontano la copia e il villaggio vero si somigliano, anche di notte. Da vicino la copia si riconosce: pareti a fessure, niente sci, e la neve pestata era una macchia piatta (tolta da vicino, correzione non rivista). `rif-soglia` senza pezzi veri guardava il cielo: lo studio non trovava la casa per nome; corretto.
- Negozio «Lamina» (76d0e42d): righe piccole dell’insegna dipinte e leggibili, parete dei guanti illuminata, merce 57 su 57. Visto nello studio (Linux), non in partita. Foglio: `prove/uscite/negozio-finale.jpg`. Aspetta il voto della regia per main.

### 30 dicembre: peso degli interni (visto nello studio, NON in partita)
- Le tre stanze vere (`negozio`, `stubn-0`, `stubn-1`) erano una maglia sola, sempre intera. Ora hanno quattro gradini e il negozio è in otto riquadri: `montaStanza` in `src/stubn-viva.js` prende quello il cui errore sta sotto a 0,6 punti dello schermo; col mirino torna quello da vicino. Il primo gradino sposta meno di 0,25 mm. File da 20,1 a 11,2 MB.
- Non hanno trame: luce e colore stanno nei punti. Gli altri rifugi hanno dietro ai vetri l'immagine comune `stanze.webp`.
- Dopo Blender serve `node strumenti/interni-gradini.mjs <stanza>`; il gioco non legge più il file com'esce da `negozio.py` e `stubn.py`.
- Da dietro la casa stanza e merce del negozio non si disegnano.
- Prove: `prove/interni-peso.mjs` (quanto pesa ogni interno e ogni rifugio), `prove/interni-gradini.mjs` (prima e dopo, punto per punto).
- Negozio completo di merce sul PC, in corsia secca, con 9fd5c85d4 unito: niente contesto perso, viste fuori-10m, fuori-3m, dentro-porta e dentro-sci a posto (senza le due correzioni di `bagnata()` era nero). Da dentro 4,1 milioni di triangoli e 36 ms dalla porta, indicativi: la merce ne fa 820 mila, il resto va contato.
- Resta: vista completa del negozio su Windows online (anche dentro-banco), foto degli interni leggeri sui Mac, costruzione e protetti con giro-nuvola su questa unione (verdi solo su quella prima), poi alleggerire la merce da lontano.
- Le foto prima e dopo vogliono `prove/uscite/interni-prima`, che non è nel ramo: si rifà coi file di Blender, `git show b35a052f:public/interni/<stanza>.bin`, e `INTERI=` di `strumenti/interni-gradini.mjs`.

### 30 dicembre, passaggio alla chat «Spigolo online: paese, mezzi e interni»
- Giro online in corso su e1b330ad1: 52766682507 (`gh run view 52766682507`, foto con `gh run download`): costruzione, protetti-urti, stubn-viva, negozio-cammina, entrata-conta, e su Windows il negozio completo con cinque viste, dentro-banco compresa. Esito non ancora letto da questa chat.
- Resta, in ordine: 1) leggere quel giro e guardare le foto del negozio; 2) foto degli interni leggeri sui Mac con `prove/interni-gradini.mjs`, dopo aver rifatto `prove/uscite/interni-prima` (vedi sopra); 3) commit «PRONTO: …» con prove e difetti; 4) merce del negozio da alleggerire da lontano (`src/negozio-merce.js`, 820 mila triangoli) e contare da dove vengono gli altri: 4,1 milioni dalla porta.
- `prove/negozio.mjs`: le viste vanno separate da spazi, non da virgole; con le virgole non fotografa niente e dice lo stesso «tutto ok».
- Niente di questo è stato visto in partita. Le foto già fatte sono sul PC, nelle note comuni, cartella `interni/`.
- Villaggio Krampus: ramo `claude/spigolo-krampus-villaggio`, 6edad970, tutto spinto. Aspetta la partita della trama e il voto della regia.

### 30 dicembre, chiusura (unito `claude/spigolo-gente-cappelli-passi` e main 99139967f)
- Negozio completo su Windows online, senza scheda, giro 52841523016: fuori-10m, fuori-3m, dentro-porta, dentro-sci, dentro-banco, tutte buone (`prove/fogli/negozio-windows-3012.jpg`; l'ultima è del Mac). Prima la prova aspettava un minuto solo: fotografava la merce sospesa in una stanza vuota. Ora aspetta tutti i 57 capi e la stanza.
- Interni leggeri e interi sui Mac, giro 52846228313 (`prove/fogli/interni-leggeri-3012.jpg`, prima a sinistra): a occhio uguali; cambia forte al massimo un punto su quattrocento. Da dentro il negozio passa da 846 a 583 mila triangoli, da 10 metri a 213 mila.
- Il giro dei Mac ha già `PROVA=confronto`: per `strumenti/interni-gradini.mjs` vuol dire «conta e non scrivere», quindi va svuotata. `giro-mac.sh` rilanciato con la stessa partenza e lo stesso tema non parte: serve un hash di prima diverso.
- Difetti: la merce resta di 820 mila triangoli, 4,1 milioni in tutto dalla porta; nelle foto di Windows mancano commesso e cliente, che sui Mac ci sono; nello studio fra le assi della Stubn passa un filo chiaro, uguale prima e dopo; cappelli e passi della gente provati solo coi conti (`cappelli-passi`), senza foto nuove; niente visto in partita. Da misurare sul PC: tempi della scheda dentro il negozio (36 ms indicativi dalla porta).
