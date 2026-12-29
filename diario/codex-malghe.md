# Le malghe e il belvedere del passo

A rifugi: ho agganciato i moduli dedicati solo in `saxner`, `midls` ed `edelweiss` dentro `src/rifugi-veri.js`. Ho mantenuto i corpi, le terrazze, i dati di gioco e le chiavi dei rifugi.

A rifugi: in `src/edile.js` ho esportato la funzione `boccale` esistente. Il suo codice resta identico e il chiosco della Saxner usa gli stessi bicchieri dei tavoli.

A rifugi: su richiesta del giocatore ho ripristinato le due scritte distinte del complesso di Midls. La [baita](https://www.blosegg.it/images/slider/almhuette/almhuette-essen-02.jpg) ha MIDLS KOSTN sulla trave, l'[albergo](https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/gastronomia/78-albergo-blosegg.html) ha BLOSEGG sul frontone alle sue spalle. Si vedono insieme in `midls-distanza`.

## Riferimenti e varianti in gioco

- **Saxnerhütte**. La [scena 163 del tour](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano163) colloca la malga al margine della pista. Nella [foto del comprensorio](https://www.racines-giovo.it/media/4fd1086d-a716-45ea-82b1-834c084f9bb6/kulinarik-saxnerhuette-winter.jpg) si distinguono archi bianchi, vetri, falda verso il fianco esterno e parabola. In `src/malghe-veranda.js` ho adattato i profili alla pianta del gioco, con sei campate davanti e otto sul fianco. I montanti posteriori che finivano 40 cm sotto il tetto ora raggiungono il telaio. La neve rimane sulla gronda. Dall'alto si vedono sotto i dodici campi di vetro i due tavoli originali. Nel chiosco ho ripreso il tetto basso, le assi orizzontali grigie e le tre finestre. Sul banco ho aggiunto due spine in acciaio e ottone con griglia di scolo, un boccale, due birre alte e un calice.
- **Midls Kostn**. La [scena 94](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano94) mostra l'area dall'alto. Per l'ingresso ho usato le [foto invernali della baita](https://www.blosegg.it/it/baita-midls-kosten) e in particolare [la vista frontale](https://www.blosegg.it/images/slider/almhuette/almhuette-essen-02.jpg). In `src/malghe-portico.js` la tettoia copre anche i 60 cm prima scoperti al muro. Sotto il frontone aperto si vedono pilastri, saette, ferramenta e luce. La porta ha un intarsio a rombo. La trave sopra le finestre, gli infissi in legno e il camino riprendono la vista dalla terrazza.
- **Edelweisshütte**. La [foto storica al Passo Giovo](https://commons.wikimedia.org/wiki/File:Jaufenpass,_die_Edelwei%C3%9Fh%C3%BCtte.jpg) raffigura un fabbricato di tronchi. Ho conservato il padiglione moderno con le vetrate panoramiche di Claude. In `src/malghe-belvedere.js` ho chiuso il vuoto di 50 cm dietro la facciata, collegato i pilastri alla trave, raccordato la soglia alla neve con tre alzate da 15,9 cm e aggiunto piastre sui puntoni, profili alle vetrate e scossaline con giunti ai bordi delle terrazze. Le finiture del padiglione sono interpretazioni progettuali. Manca una foto ravvicinata verificata dell'edificio attuale.

Le misure sono riferite ai modelli. Le immagini consultate sono rimaste fuori dal progetto. Per i limiti di Street View si veda [la ricognizione](codex-panorami.md).

## Verifiche

`node prove/malghe.mjs` controlla dimensioni, appoggi, assenza di triangoli degeneri nei moduli aggiunti, geometrie complete con coordinate finite, appoggio dei quattro bicchieri, numero di persone e attrezzature. La luce minima del percorso centrale a Midls nelle 30 misure è 2,079 m. Il confronto locale prima e dopo sui tre edifici ha restituito gli stessi dati per muri, soglie, percorsi, ospiti, attrezzature e fumi.

| Edificio | Triangoli grezzi prima → dopo | Dopo `rifinisci` prima → dopo | Maglie finali in entrambi |
|---|---:|---:|---:|
| Midls Kostn | 40 308 → 41 442 | 79 453 → 81 409 | 9 |
| Saxnerhütte | 66 008 → 69 382 | 103 187 → 112 055 | 9 |
| Edelweisshütte | 35 906 → 38 180 | 62 760 → 69 787 | 8 |

Il secondo confronto misura la fabbrica con ombre e compattazione. Limitare la lunghezza dei triangoli sulle lamiere ha ridotto il belvedere da 78 381 a 69 787 triangoli lavorati. Questa misura non include gli oggetti aggiunti a distanza ravvicinata da `pezzi.js`.

Con `node prove/malghe.mjs --dettaglio` si contano anche le celle di assi, scandole e pietre, su suolo piano a quota 0,095 come nelle viste di studio. Sommando tutte le celle alla base compattata, l'incremento è 0,52% a Midls, 2,72% alla Saxner e 7,60% all'Edelweiss. Le celle restano rispettivamente 36, 28 e 21. In partita la camera vede solo una parte delle celle e il terreno può nascondere alcuni elementi.

In `prove/rifugi-studio.mjs` sono disponibili le viste da passare dopo la cartella di destinazione.

```sh
PORTA=5420 node prove/rifugi-studio.mjs prove/uscite/malghe midls-porta midls-baita midls-legno midls-distanza saxner-archi saxner-fianco saxner-vetro saxner-chiosco saxner-spilla edel-portale edel-trave edel-fianco edel-vetrata
```

Il confronto WebGL di `saxner-chiosco` e `saxner-spilla` mostra il gambo trasparente del calice e i bicchieri in appoggio sulla mensola. Negli scatti WebGL le persone sono leggibili attraverso la veranda, il portico mostra i giunti e il traverso non copre il nome della baita. Per il belvedere conviene guardare insieme `edel-fianco` ed `edel-portale`, perché la visuale dal passo nasconde il padiglione.

Sul Pixel reale restano da provare il costo delle trasparenze in controluce, la leggibilità dei montanti bianchi contro la neve, i passaggi tra livelli di dettaglio e la stabilità del bordo metallico guardando in diagonale dal basso.

## Il frontone verso il bar della Waldhütte

A rifugi: ho agganciato `src/wald-testata.js` soltanto nella testata est di `waldhuette` in `src/rifugi-veri.js`. Rimangono le due finestre, le lampade, le dimensioni della parete e la posizione laterale dell'annesso del passaggio precedente.

Ho confrontato la [vista del comprensorio](https://www.racines-giovo.it/media/614f8d64-0a21-4bea-bd95-7d408ded39ea/kulinarik-waldhuette-winter.jpg) con la [scena 93 del tour](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano93). Nella fotografia lo spazio sopra l'oculo resta bianco. Alla sommità corre una sottile lamiera e dalla falda di destra scende una lingua di neve.

Il vecchio strato di neve univa due punti delle falde opposte col taglio orizzontale che si vedeva attraverso il frontone. Nel nuovo profilo una fila di vertici segue sempre il colmo. Sotto lo sbalzo si vedono la scossalina con bordo ripiegato, i giunti e il raccordo con i paraspigoli. Gli imbotti hanno 5,5 cm di profondità in più. Davanzali, bordi di zinco, legno e battute creano ombre diverse. Lo sguancio tondo ha una cornice a gradini. Dietro la ghiera di ottone il vetro usa lo stesso riflesso delle finestre e la porzione centrale di una stanza in ombra.

`node prove/wald-testata.mjs --dettaglio` verifica la neve, i vetri compresa la posizione nell'atlante, i davanzali, gli spigoli e gli oggetti di gioco. Fra la testata intermedia e quella rifinita con l’abete i triangoli della fabbrica passano da 177 847 a 180 658 (+1,58%). Restano 8 maglie e 756 commesse. Il confronto dei dati di terreno, percorsi, ospiti, attrezzature, cartelli e fumi restituisce gli stessi valori. Per il confronto visivo usare `est-vista est-stretta est-oculo est-viso` in `prove/rifugi-studio.mjs`.

Le finiture e lo sbalzo sono stimati dalle fotografie. Sul Pixel reale va controllata la stabilità del riflesso sull'oculo mentre si gira la testa, insieme all'aliasing del bordo della falda in controluce.

## Le insegne sulle facciate

A rifugi: ho verificato con `costruisci` e `nomeRifugio` le diciture consegnate dal cantiere per i 14 edifici. In `src/rifugi-veri.js` ho agganciato i piccoli rilievi di `src/malghe-intagli.js`. Per dipingere i nomi si usa ancora l'atlante del rifugio. I rilievi confluiscono nella maglia della ferramenta vicina, senza altre richieste di immagini o nuovi materiali da caricare.

- **Waldhütte**. Nella [foto verso il bar](https://www.racines-giovo.it/media/614f8d64-0a21-4bea-bd95-7d408ded39ea/kulinarik-waldhuette-winter.jpg) la punta del pino piega verso l'oculo. Ho conservato sei palchi di rami intagliati, disegnato fronde dentellate sovrapposte e allargato il piede. Il tronco è a fianco del nome, i rami salgono fino a poco sopra il vetro tondo.
- **Kalcher-Alm**. Nella [fotografia invernale ravvicinata](https://www.racines-giovo.it/media/a75a673a-cf09-472f-b6d8-c342b87f7fd4/152-ski-huetten-ratschings-kottersteger-180326-kot-0416.jpg) si legge il trattino. Sui lati si distinguono due ornamenti verde scuro che ho interpretato come fiori. Sulla tavola chiara sembra inciso 1850 m, così ho conservato la cifra del modello. L'[elenco del comprensorio](https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/gastronomia.html) indica invece 1840 m.
- **Wasserfalleralm**. La [foto della terrazza](https://www.racines-giovo.it/media/f393d6e3-b0cb-4765-bb64-75759043ade4/kulinarik-wasserfalleralm-winter.jpg) mostra la tavola col margine inferiore sagomato al centro del balcone. Ho montato l'insegna su due correnti dietro la tavola, sotto le cassette dei fiori. La scritta segue la [grafia del comprensorio](https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/gastronomia/57-malga-wasserfalleralm.html). Il colore dell'incisione è stimato. La fabbrica passa da 105 047 a 105 691 triangoli dopo la rifinitura, in 9 maglie.
- **Midls Kostn**. Le lettere della baita sono bianche e in rilievo, ora con le grazie della foto. L'insegna dell'albergo rimane distinta.
- **Ratschingser Stub'n**. Il [primo piano sulla terrazza](https://www.racines-giovo.it/media/8b281fab-e432-4e08-b425-cd36f338ad72/197-ski-huetten-ratschings-kottersteger-180326-kot-0747.jpg) conferma il nome gotico bordeaux sopra le finestre. La rosetta sul cartello della strada non è visibile da questa angolazione.
- **Flecknerhütte**. La [foto laterale](https://commons.wikimedia.org/?curid=62808041) consente di confrontare le scandole ma non la targa. Dal [sito della baita](https://www.flecknerhuette.bz.it/de/) ho ripreso il nome gotico color terracotta con la seconda riga a destra, “am Jaufenpass”. Ho tenuto l'indicazione 2100 m. Tavola con spigoli smussati e scritta seguono l'orientamento del muro.
- **Enzianhütte**. La [foto geolocalizzata del 13 luglio 2024](https://commons.wikimedia.org/?curid=151121520), scattata sulla SS44 in località Walten, mostra l'edificio sul versante di San Leonardo in Passiria. La facciata ha sei finestre in alto, un fiore fra le ultime due, il nome nero in maiuscolo e sotto “2.000 M”. Ho modellato una genziana in ferro e adattato le aperture. Il colmo segue la strada, la balconata con i rombi e il timpano di assi rimangono sul lato verso valle. I pannelli ruotano con la falda. Mantengo camini, quota del colmo, soglia e impronta. Orientamento, finiture e posizione delle finestre laterali sono stime.
- Per gli altri edifici le foto a disposizione non permettono di certificare tutte le lettere delle singole targhe. I nomi nel gioco seguono la tabella comune. I piccoli elementi in rilievo sono interpretazioni realizzate per il gioco.

`node prove/malghe-intagli.mjs` controlla la superficie dei triangoli, l'ingombro dei rilievi, la distanza dalle lettere e dalle finestre, le pareti e la soglia. Con `node prove/costa-enzian.mjs` restano invariati 21 559 punti di controllo. Nel confronto dei dati prima e dopo l'unica differenza di posizione riguarda la soglia della porta, inferiore a un miliardesimo di metro. La nuova Enzianhütte passa da 62 428 a 61 806 triangoli dopo la rifinitura, sempre in 9 maglie. `node prove/insegne-vere.mjs` controlla le scritte nell'intera mappa e i vecchi salvataggi.

```sh
PORTA=5420 node prove/rifugi-studio.mjs prove/uscite/cartelli enzian-strada enzian-fiore kalcher-cartello kalcher-fronte est-stretta est-viso fleckner-cartello wasser-tavola midls-baita midls-distanza
```

Sul Pixel reale controllare la leggibilità dei caratteri gotici e delle due righe più piccole, soprattutto al passaggio di distanza in cui si nascondono gli intagli fini.

## Zum Sepp

A rifugi: nella funzione `sepp` di `src/rifugi-veri.js` ho agganciato `src/malghe-ospiti.js`. Nella [foto del gestore](https://www.zum-sepp.com/visitenkarte/foto-2.jpg) la casa degli ospiti ha la gronda sul davanti e una fascia di legno verticale su parte dell'ultimo piano. I due balconi alla stessa quota hanno parapetti diversi, uno a lamelle orizzontali e l'altro a bacchette scure. Le finestre più piccole lasciano posto a due file di lettere e ai due nastri scuri sopra ZUM SEPP. La proporzione orizzontale è adattata agli 8,6 m disponibili in gioco. La facciata con le arcate del ristorante resta quella della versione precedente. Il sito documenta anche lo Schistadl, che è un fabbricato distinto.

Nella veranda ho chiuso il cuneo di 80 cm fra il vetro e il tetto, aggiunto i montanti di fondo e raccordato il correntino alla gronda. L'angolo di destra ha ora un solo palo dove prima si sovrapponevano due colonne.

`node prove/malghe-ospiti.mjs` controlla impronte, soglie, finestre, targhe, aggetti e vetri. `node prove/insegne-vere.mjs` comprende anche la pizzeria. Il confronto delle due versioni sullo stesso piano conserva le 4 impronte, le 3 soglie, ospiti, attrezzature, sentieri e fumi. A fabbrica rifinita i triangoli passano da 71 403 a 72 440 (+1,45%) in 9 maglie. Restano da verificare sul Pixel reale le righe fini della ringhiera e la trasparenza vista di taglio al raccordo della veranda.

```sh
PORTA=5420 node prove/rifugi-studio.mjs prove/uscite/cartelli sepp-case sepp-camere sepp-insegna sepp-arcate
```
