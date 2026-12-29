# I pezzi piccoli lasciati da Codex · 29 dicembre 2026

Codex ha finito i crediti. Questo ramo raccoglie i suoi lavori piccoli e indipendenti e li unisce uno alla volta. Dopo ogni unione ho costruito il gioco e lanciato le prove Node dei file toccati. Corpi, vestiti, folla, viso e protagonista sono in un altro ramo.

## Uniti

- Aquila: la spalla segue il battito e la planata.
- Pompon: fili e base raccordati alla calotta.
- Fermata del bus: travi sotto la gronda.
- Lupo: pelo del collo raccordato alle guance.
- Campanile: bifore profonde e quadranti leggibili.
- Case del paese: abbaini con le loro falde.
- DJ: mani sulla cuffia, sui tasti e sui vinili.
- Caschetto: nuca tonda anche da lontano.
- Casette degli gnomi: tre tetti diversi, soglie sulla neve.
- Padiglione della Stub'n: lampade appese, banco e guglia.
- Nevicata: niente salto a fine ciclo, scie in prospettiva.
- Pedane e ciglio della strada: giunti sfalsati, grumi appoggiati.
- Mani di chi gioca: cuoio, tessuto e pelle.
- Scarponi: fibbie e tasselli della suola.
- Bosco: latifoglie spoglie, punte dei rametti.
- Piede dei tronchi (mondo-radici, non era in elenco): brina ferma sulla corteccia.
- Colbacchi (da mondo-modelli): falde diverse e pelo a ciocche.
- Terrazza (da mondo-terrazza-strumenti): le spalle seguono chi parla sulla panca, soccorso in ginocchio stabile.

## Corretto da me

In `src/cappelli-festa.js` Codex aveva lasciato una «à» scritta in un altro formato. Le prove Node passavano, ma il gioco non si costruiva più. Un solo carattere, ora a posto.

Chi soccorre in ginocchio chiamava aiuto con la faccia verso terra. Il busto resta chino, perché la mano deve restare sul petto del ferito, ma adesso alza la testa e si vede in viso mentre grida.

Due prove della terrazza contavano sui vecchi turni di parola, uguali per tutti. Main nel frattempo li ha resi vari: ho aggiornato le prove, non il gioco.

## La latifoglia, rifatta

Codex aveva solo stretto e allargato il larice. Ora la latifoglia è un albero suo (`src/latifoglia.js`): fusto nudo fino a un terzo, tre rami grossi che nascono dalla stessa forca, ogni ramo che si divide in due fino ai rametti, chioma larga e tonda. Ha i suoi rametti con le gemme (`src/rametti.js`), le tre versioni da vicino a media distanza e il cartello da lontano. Costa come il larice.

- Dove il laser vede una latifoglia e in paese lungo il torrente, nelle siepi e sui prati, al posto dei larici ci sono questi alberi.
- Vicino a una casa, a un rifugio o sotto una fune, se la chioma non ci sta, resta il larice, che è stretto.
- Nel bosco fitto i rami bassi muoiono meno che sugli abeti: la forca non sparisce.
- I rami non si spezzano quando ci si passa: partono sopra la testa di chi scia.
- Vista da sola sul banco da 50 cm a 130 m e in otto istanti nel vento forte, e in partita nel bosco, sul torrente e sul prato (giri Mac 52526846421 prima e dopo, 52534143549 sul main nuovo). Nessun errore nella pagina.
- All'inizio lo scheletro era uno solo. Adesso sono tre: vedi «Secondo giro».

## Lasciati fuori

- Il pantalone di mondo-modelli e tutto mondo-gomiti: la catena dei corpi ha una versione più nuova degli stessi file.
- Sette copioni di ripresa della terrazza: anche questi sono più nuovi nella catena dei rifugi.
- mondo-polsi-npc: solo misure. Dice che nella piantata del bastone (`pianta-pista.js`, lavoro di Claude sulle cadute) il polso scende di 42 mm in un fotogramma e il puntale risale di 73 mm allo stacco. Codex ha preparato una proposta in mondo-raccordo-piantata-2.
- I rami `mac-*` di Codex: servono a misurare, non portano codice di gioco.

## Rami di Codex rimasti fuori da main (29 dicembre, pomeriggio)

103 rami su 340. Di questi 78 sono giri di prova sui Mac (`mondo-mac-*` e `mac-*`). Degli altri 25, 9 contengono solo prove e misure e 13 hanno il codice già su main, arrivato per un'altra strada o in una versione più nuova.

- `mondo-mani-allaccio` e `mondo-controllo-mani`: la proposta `maniAllaccio` l'ha scartata Codex stesso, al suo posto c'è `src/braccia-seduta.js`.
- `mondo-braccia-seduta`: a metà. Il modulo `src/braccia-seduta.js` è su main, ma nel gioco non lo chiama nessuno. È lavoro della catena dei corpi.

## Come si guardano

`node prove/spigolo-codex-piccoli.mjs prima|dopo [tutti | pezzo …]` fotografa ogni pezzo da lontano, a 2 m e a 50 cm, con lo stesso posto e la stessa luce. Sui Mac: `giro-mac.sh codex-piccoli confronto`.

## Visto in partita sui Mac

Due giri, prima e dopo, con foto guardate una per una. Giro 52506414557 per tutti i pezzi, giro 52515551377 per padiglione, latifoglie e terrazza. Nessun errore nella pagina e nessuna foto nera.

- Si nota subito: fermata, campanile, abbaini, casette, padiglione, mano del DJ sul vinile, caschetto.
- Si nota poco: aquila, lupo, pompon, colbacchi, mani, scarponi, ciglio, pedana. La forma è a posto ma la differenza è piccola.
- Non si distingue dalle foto ferme: il salto a fine ciclo della nevicata e la brina sul piede dei tronchi. Lì valgono le prove Node.

## Secondo giro: alberi, neve piccola, casette

- Tre scheletri di latifoglia dallo stesso stampo: forca bassa, albero tondo, forca alta. Li sceglie il posto dell'albero, quindi non cambiano mai. Sono spostati nella scheda grafica: nessun disegno in più. Cartello da lontano, ombra e rami che si spezzano seguono lo scheletro giusto.
- Albero davanti alla vista: prima spariva il fusto e i rami restavano appesi. Adesso si dirada l'albero intero, tutto insieme, quando un ramo grosso o il fusto arriva a circa un metro dalla camera o si mette fra la camera e chi scia.
- Schegge a triangolo sul marciapiede: era il lembo di neve della strada, che alla fermata e ai parcheggi correva a filo del piazzale e ne usciva a pezzi. Ora scende sotto.
- Palle bianche a spigoli: sul ciglio le ha già rifatte la chat delle strade, e tengo le sue. Sui vialetti i pezzi di neve sono ora bassi, storti e senza spigoli.
- Sbuffo bianco davanti all'abete: è la neve che cade da un ramo carico, fotografata a metà. Era fatta di dischi grandi e sfocati. Ora è un velo di granelli più fini.
- Casette nel ceppo: gradini di tavole chiare con le fessure, neve spalata bassa ai lati che copre le teste dei gradini, neve irregolare sulle radici al posto delle palle.

Il prato non è più lento per colpa delle latifoglie. Misura sui Mac, stessa pagina, stessi alberi una volta come larici e una come latifoglie, cinque volte a testa, alternati (mediana delle cinque):

| Posto | Giro | Larici | Latifoglie |
|---|---|---|---|
| prato | 52544049612 | 34,7 ms | 34,2 ms |
| prato | 52553006486 | 32,7 ms | 31,3 ms |
| torrente | 52544049612 | 122,1 ms | 139,1 ms |
| torrente | 52553006486 | 114,4 ms | 114,5 ms |

Al torrente il primo giro dava le latifoglie più lente, il secondo no: lì anche togliendole del tutto il tempo resta uguale (116,4 ms). Il 36,9 → 51,7 di prima veniva da due giri separati, uno dopo l'altro. Questa misura confronta le due specie col codice di adesso: non dice quanto costa il codice nuovo a tutti gli alberi rispetto a prima.

Visto in partita: marciapiede, prato, bosco, casette. Visto solo nello studio, a fotogrammi fermi: l'albero che si dirada, i tre scheletri da 12 a 160 m, lo sbuffo, i pezzi di neve dei vialetti.

## Terzo giro: le tre casette nel ceppo

Stella, Luna e Abete usano le stesse forme, quindi il lavoro vale per tutte e tre.

- Neve sul tetto: segue la curva del cappello, con spessore irregolare. Verso il bordo si assottiglia e cola a lingue. I ghiaccioli nascono dentro la neve.
- Cappello: profilo tondo, fibre e grana, chiazze più scure verso l'orlo, brina. Sotto ci sono lamelle vere di lunghezza diversa: le lunghe entrano nel tronco assottigliandosi.
- Base: una pelle sola di neve dal pendio al tronco, al posto delle palle. Sale contro le radici e resta bassa davanti ai gradini. La neve sulle radici segue la schiena del legno, si sfrangia sul bordo ed entra nel manto.
- Gradini: la neve ai lati parte dal bordo delle tavole e ci si appoggia sopra di un dito, senza attraversarle.
- Lanterna: luce calda più larga su porta, gradini e neve vicina, già dall'imbrunire (in `lumi.js` c'è l'opzione nuova `presto`, la usano solo le casette). Prima di notte i vetri della lanterna e delle finestre erano neri: ora sono accesi.
- Un'asse della corteccia sopra la porta di Stella era bianca per un indice sbagliato: corretta.

Triangoli (lontano, medio, vicino):

| Casa | Prima | Adesso |
|---|---|---|
| Stella | 2628 / 7334 / 11277 | 2548 / 8988 / 15943 |
| Luna | 2718 / 7386 / 11267 | 2638 / 8850 / 15269 |
| Abete | 2569 / 7119 / 10930 | 2489 / 8545 / 14828 |

Disegni: due per casa con l'ombra, come prima. Per questo ho alzato i limiti nelle prove `gnomi` e `mondo-casetta`: medio da 8000 a 9000, vicino da 12000 a 16000; il lontano resta sotto 3000.

Tempo sui Mac, stessa pagina, casa Stella a 2 m con e senza, cinque volte a testa, alternate (mediana):

| Giro | Casa | Con | Senza |
|---|---|---|---|
| 52558023296 | vecchia | 50,2 ms | 50,6 ms |
| 52558023296 | nuova, prima stesura | 47,3 ms | 45,9 ms |
| 52562114431 | nuova, seconda stesura | 55,0 ms | 50,9 ms |
| 52567587837 | nuova, terza stesura | 51,7 ms | 52,4 ms |
| 52570783308 | nuova, prima consegna (928ce355) | 55,1 ms | 55,2 ms |
| 52573499665 | vecchia | 40,9 ms | 42,9 ms |
| 52573499665 | nuova, coi ritocchi | 44,9 ms | 46,4 ms |
| 52575852087 | nuova, coi ritocchi e la neve a valle | 51,2 ms | 50,4 ms |
| 52583557648 | nuova, con lo spiazzo di Abete | 49,6 ms | 50,1 ms |

La differenza cambia segno da un giro all'altro: il costo della casa sta dentro il rumore della misura, che è di qualche millisecondo. Un costo piccolo non si può escludere.

La dissolvenza dell'albero è vista in partita: otto fotogrammi, uno ogni decimo di secondo, con chi scia che passa accanto a una latifoglia del prato. Il fusto e i rami sfumano insieme in circa due decimi e l'ombra resta a terra. Chi scia è messo sulla linea dalla prova, non guidato coi comandi.

Visto in partita, da 2 m, da sotto, dall'alto, all'imbrunire e di notte, e nello studio a 10 m, 2 m e 50 cm. Nessun errore nella pagina.

Imbrunire e notte sono fotografati prima e dopo alla stessa ora, nello stesso giro (52573499665): all'imbrunire prima la porta era al buio, ora porta, gradini e neve vicina sono in luce calda.

Casa Luna sta sul pendio: a valle la neve ai lati dei gradini restava per aria come un lembo. Ora scende fin sotto il terreno.

## Difetti piccoli rimasti

- Padiglione: sul fronte del banco c'è una macchia di legno di un altro colore, con bordi a triangolo. C'era già prima.
- Mano nuda sul bastone: il mignolo entra nel manico di quasi 5 mm. C'era già prima, non si vede col guanto.
- La latifoglia fra 30 e 60 m ha i rametti un po' più grossi che da vicino.
- Casette: di notte i vetri della lanterna sono quasi bianchi, la fiamma si distingue poco.

## Lo spiazzo davanti ad Abete

- Davanti alla porta c'era un albero di 26 metri, messo lì dal rilievo laser. Il dosso di neve ai suoi piedi copriva i gradini. La lama di neve e la conca aperta venivano da lì: prima avevo scritto che era la camera, e avevo sbagliato.
- Ora quell'albero non si pianta, la neve davanti è spianata e la casa è appoggiata poco sopra. Il sentiero degli gnomi è rimasto com'era.
- Chiusa la fessura di Luna fra la neve di sinistra e la base.
- Visto in partita, giro Mac 52583557648: Abete da lontano, a 2 m, da sotto, dai gradini e all'imbrunire; Luna dai gradini. Nessun errore di pagina.
- Prova: `node prove/casetta-spiazzo.mjs`.
- Resta: altri due alberi del rilievo cadono davanti alla porta di Stella e dentro la pianta di Luna. Non li ho toccati.

## Alberi dentro le case e davanti alle porte

- Il rilievo laser metteva un albero di 10,6 m davanti alla porta di Stella e uno di 9,7 m dentro la Luna. Ora non si piantano. I dati del laser non sono cambiati.
- La regola vale per tutti (`src/pianta-libera.js`): nessuna pianta entro 30 cm dai muri, né nei cinque metri davanti a una porta. Vale per alberi, alberelli, cespugli e tronchi a terra.
- Contate prima di toglierle, su tutto il mondo: 298 muri, 287 porte, 287.802 piante. Le uniche due di troppo erano quelle. Dopo ne restano 287.800: non è sparito altro.
- `prove/alberi-case.mjs` usa i muri e le porte montati davvero, in paese, ai rifugi e alle stazioni. Con `--senza` conta che cosa succede senza la regola.
