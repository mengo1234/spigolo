# Capelli folti (claude/spigolo-chiome-folte)

**Perché sembravano rasati.** Nella scelta del taglio un uomo su nove non aveva capelli (un anziano su quattro) e metà degli anziani aveva la corona; i corti erano attillati e stempiati; da lontano il guscio aderiva al cranio; sotto il cappello i corti sparivano oltre il livello 2; tolto o perso il casco restava la testa dipinta, anche a chi gioca e ai carabinieri.

**Fatto.** 21 tagli con volume, lunghezza, riga e tinta che variano per persona; ciocche con spessore e punte fini, radici più scure e mèches, fondo scuro chiuso sotto corti e ricci; teli per i livelli lontani alti quanto la massa vera; ciocche schiacciate sotto lana e casco; capelli veri a chi si scopre (persone.js), a chi gioca e al maestro (chioma-mia.js), a chi perde il casco sciando (capo-scoperto.js); ciocche davanti alle orecchie per chi li lega.

**Secondo giro (voto della regia: uomini 7,5, donne 7).** Tornati i ricci (17% degli uomini, 15% delle donne); lunghi scalati, con volume, cima tonda, punte sfumate e ciocche davanti alla spalla; raccolti più gonfi con ciocche davanti alle orecchie; neri portati a bruni; biondi cenere; fondo scuro sotto la riga. Riflessi legati alla luce della scena: a luci spente i capelli sono neri, il controluce si accende solo dove il sole arriva.

**Numeri.** Su 300 persone, prima → dopo: pelati 19 → 0, rasati 21 → 0, radi 28 → 1, corti 52 → 80, medi 78 → 117, lunghi 102 → 102. Adulti pelati o rasati: 14,8% → 0%; su 2400 persone di otto tipi i calvi sono 4.
Mac con scheda vera, media di quattro persone (1280×720, codice 2f3174f9, prima del secondo giro): a 1 m 11,9 → 10,5 ms, a 3 m 8,0 → 7,5, a 8 m 2,3 → 2,2. Il codice finale non è misurato.

**Terzo giro.** Tagli corti con ciocche più sottili e uno strato pieno che sale sotto la cima: fra i ciuffi non passa più il cielo, nel grigio non spunta la pelle. Visto su sciatore 3, 4, 11 e 12, montanaro 5, nonno 12.

**Visto (foto da studio, Linux).** Uomini, donne, bambini, anziani, maestro, camerieri, tirolesi, chi scia, carabinieri, chi gioca: a 1, 3, 8, 15 e 30 m, sole e ombra, sei luci su tre persone, cappelli e caschi, casco perso.

**Non visto.** Niente in partita: lo fa l'unione, come i ms della folla. Il vento c'era già e muove le punte dei tagli nuovi, ma non l'ho guardato in movimento; chi gioca ha i capelli fermi.

## 30 dicembre, notte: le donne da capo
Fabio ha dato 5 alle donne cucite: parrucche. Rifatte da vicino con la tecnica dei dodici, nastri larghi con la trama `teste/ciocche.png`.
- `src/chioma-donna.js` fa crescere le ciocche sulla testa vera e sul vestito. Una sola attaccatura per tutti i tagli: peluria, radici a densità crescente, capelli che sulla fronte nascono all'insù. I nomi del guardaroba passano da `TAGLI` a quattordici tagli.
- `src/chioma-vicina.js` è la maglia: segue testa, collo e petto, prende solo la luce della scena.
- `strumenti/vedi-chioma.mjs` la guarda col processore in un minuto, senza scheda grafica. È servito più di ogni foto.
- `prove/chioma-donna.mjs` fa il foglio sul PC, una striscia per donna, salvata subito.
- Scartato: ciocche che partono verso il basso sulla fronte (una V di ciuffi appiccicati), volume per singola ciocca (corna ai lati della riga), onda fatta prima di lisciare (spariva).
- Manca: accenderla in partita con i visi vicini, e misurarla.

### 30 dicembre: i capelli tirati non sono più una spazzola
- La regia, sulle foto dei bambini: capelli tirati indietro come fili corti e dritti in piedi, a puntini. Vero: `raccolta` in `capelli-donne.js` seminava 3400 fili corti e staccati.
- Ora le ciocche nascono tutte sull'attaccatura (o sulla riga, con le trecce) e scorrono piatte fino all'elastico: larghe, medie, fili sciolti e bordo fine sulla fronte. Ciuffetti liberi alle tempie. Nate a metà testa facevano le tegole.
- `strumenti/vedi-cucita.mjs` fa vedere una chioma cucita sulla testa vera col solo processore.
- `VISI_DONNE_PRIMA` nel gioco resta acceso (facce di prima); le mie prove lo spengono con `globalThis.DONNE_NUOVE`.
- Visto finora solo nell'anteprima: le foto sul PC sono in fila.

### 30 dicembre, mattina: ricci a ciuffi e dirndl
- Ricci (`riccioli` in `capelli.js`): sottili e raccolti a ciuffi, cima coperta. La coda ora nasce dentro la testa, la peluria della nuca va verso l'elastico (`b2294d1c`).
- La regia nelle dirndl vuole capelli lunghi, trecce e raccolti morbidi: `dirndlPrima` in `scelta-chioma.js` pesa i tagli di prima, `PESI.dirndl` quelli nuovi. Nessuna coda tirata (`3ba0a20d`).
- Raccolti morbidi: `raccolta(…, morbido = 1)` ha la riga di lato, i capelli scendono sulle tempie e poi vanno dietro. Scartato: solo più volume senza riga, restava una testa tirata.
- Col collo delle donne più corto (`8e375fa4`), unito per prova: trecce e lunghi stanno al loro posto e `caduta-chioma` è verde. Le punte dei lunghi arrivano a toccare la spalla.
- `prove/chioma-lunga.mjs` è rossa da prima: chiama `cuci` senza la forma del corpo.

## Primo gruppo, tirati rifatti, casco delle donne
- **Primo gruppo** (`a94e8860`, ramo `claude/spigolo-chiome-primo`): ricci, uomini e ragazzi, casco uomo, barbe, coda attaccata alle bambine. Le donne grandi hanno i tagli di main; circa l'1% di vertici cambia per gli aiuti comuni che gente-nuova aveva già toccato. Le bambine si riconoscono da `prima: 2`.
- **Tirati**: la linea dei capelli legati è `BASSA` in `capelli.js` (circa 12 mm più giù, tempie tonde) e la usano tutti con `lineaDi(nome)`. Il bordo sono 15.000 radici di capelli fini a cavallo della linea. Una ciocca libera sola, da una parte. Davanti all'orecchio la basetta la fa solo la peluria di `filamenti.js`: i fili di `orecchio.js` lì si staccavano a trattini.
- **Casco delle donne**: `nelColletto()` in `filamenti.js` stringe al collo i capelli sciolti e li ferma dentro il colletto. In pista metà delle donne coi capelli lunghi ha la coda fuori (`chiomaPista`).
- **Donne da vicino** (`chioma-donna.js`, non ancora nel gioco): tolte le due gobbe ai lati della riga; bordo di capelli fini uno per uno.
- **Foglio**: `prove/fogli/chiome-donne-sei-tagli.jpg`, sei tagli da vicino e tre cuciti, sul PC. La pagina di prova ha bisogno della nebbia (densità zero): senza, lo shader del viso non compila e le teste spariscono.
- **Ancora da sistemare**: solco sulla riga di caschetto e ricci; coda delle bambine a denti sulla fronte; buchi sopra l'orecchio e trecce troppo aperte nelle bambine.

## 30 dicembre: capelli cuciti nuovi e chioma da vicino collegata (spenta)
- **Capelli cuciti delle donne grandi a testa scoperta** (`chioma-cucita.js`): nascono dalle stesse ciocche della chioma da vicino (`chioma-donna.js`, `T.fili`). Fondo di tre teli sfalsati: con uno solo la pelle passava fra le fibre e sulla fronte faceva i denti. In cima fondo e ciocche salgono con la cute dei visi nuovi; vicino alla riga le ciocche salgono di più, se no il fondo la copre. Fra i due c'è mezzo millimetro: dopo ogni ritocco `cute-coperta` e `chioma-sagome` insieme (le trecce a 45° stanno al 75%, la soglia).
- **Colori**: `naturale()` in `scelta-chioma.js`; il tetto del verde sale coi biondi, se no diventano rosa. Il grigio (tinte 2 e 3) va solo nelle ciocche sottili.
- **Ciocca libera alla tempia** (`tempie`): tolta, restava staccata e nera.
- **Chioma da vicino** (`chiome-vicine.js`): spenta con `PROVA_C.spente = true`; spenta non carica niente. Per accenderla mancano i passaggi e il vento visti in partita e i ms. Prova: `prove/spigolo-chiome-partita.mjs` (`PARTI=foglio,passaggi,vento`; `PARTI=costo` da solo, col PC fermo e `MISURA=1`). L'unica corsa fatta si è fermata perché le persone nascono con la festa: ora le aspetta, ma non è ancora stata riprovata.
- **Foto di studio sulla nuvola**: `linux:foto='ANGOLO=swiftshader USCITE=prove/uscite/nuvola ALTO=.32 node prove/chioma-donna.mjs chi:dirndl:131'` con `giro-nuvola.sh chiome-donne`. Il «prima» è il ramo `claude/spigolo-chiome-prima`.

## 30 dicembre, pomeriggio: riga delle trecce, nonne, tirati
- **Riga delle trecce** (`raccolta`, `dallaRiga`): le ciocche della riga nascono in fila dalla fronte alla nuca. Prese a caso lasciavano sulla fronte un triangolo di pelle a denti: ora resta una riga stretta.
- **Nonne** (`chioma-cucita.js`): grigi e mèches si scelgono ciocca per ciocca e solo nelle sottili; i capelli fini del bordo hanno sempre la tinta di base, se no su una nonna castana la fronte sembrava rada. Le ciocche nascono sfumate e poco più alte del fondo: basse, sparivano e rispuntavano a bastoncini.
- **Neri tirati**: la coda resta al taglio di prima (`TAGLIO_DI_PRIMA` in `persone-corpo.js`, con ricci, trecce e lunghi decisi dalla regia): rifatta copriva l'orecchio e faceva una frangetta. Nel taglio di prima il fondo sta più dietro e le ciocche larghe non nascono più in fila sul bordo.
- **Scartato**: caschetto di prima sulle nonne (con la frangia si vedeva la pelle).
- **Foglio**: `prove/fogli/chiome-donne-3012.jpg`.
- **Difetti rimasti**: caschetto delle nonne con qualche ciocca staccata in cima, di profilo; bordo dei tirati neri ancora un po' a punte da vicinissimo; un filo di pelle nel primo tratto della riga delle trecce.
- **Prove**: giro nuvola 52779160428 tutto verde (costruzione, protetti-urti, bambini-salvi, cute-coperta, chioma-sagome, caduta-chioma; su Windows gente-compila e chioma-programma). `chioma-programma` va lanciata su Windows: su Linux senza scheda è rossa per forza.
- **Per la regia**: `TAGLIO_DI_PRIMA` qui ha in più `coda` rispetto alla consegna della sera; se l'unione segna un conflitto, tenere questa riga. Finché ci sono tagli di prima la chioma da vicino resta spenta (`PROVA_C.spente`).
- **Da misurare sul PC**: millisecondi della folla con i capelli nuovi. In partita non ancora visti: solo foto di studio.

## 30 dicembre, notte: i tre difetti segnati dalla regia
- **Nonne, chiazza chiara e ispida sulla fronte**: i capelli corti del bordo arrivavano in 4 cm al chiaro della punta, accanto alle radici scure delle ciocche lunghe. Ora si fermano a metà (`fino` in `chioma-cucita.js`) e si assottigliano in fondo.
- **Nonne, ciocche staccate in cima**: il secondo nodo di qualche ciocca saltava fino a 28 mm sopra la cute, le altre stanno a 15. Ora c'è un tetto morbido (`tetto`): il massimo è 14.
- **Trecce e coda, attaccatura dritta**: `BASSA` in `capelli.js` adesso è un arco, un filo più alto in mezzo e più basso verso le tempie. Vale per tutti quelli coi capelli legati, bambine comprese.
- **Trecce e coda, denti**: il fondo arriva più vicino al bordo, i capelli fini sono di più (26.000 radici, se ne disegna solo la fascia sul bordo), le ciocche nascono sfumate. Il triangolo di pelle in cima alla riga delle trecce è molto più piccolo.
- **Prove**: giro nuvola 52854186398 verde, Windows compreso (gente-compila, chioma-programma). cute-coperta (nude oltre l'1%: 0), chioma-sagome (minimo 82%), caduta-chioma verdi. Foglio rifatto, prima e dopo: `prove/fogli/chiome-donne-3012.jpg`.
- **Difetti rimasti**: da vicinissimo il bordo della coda nera ha ancora piccole punte; qualche taglietto di pelle sopra l'orecchio delle trecce, di profilo; non visto in partita, solo foto di studio. Peso in più dei capelli fini da misurare sul PC.
