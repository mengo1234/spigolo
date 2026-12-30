# Armi in mano (ramo `claude/spigolo-armi-mano`)

## 29 dicembre 2026 — ricarica vera, fucile a pompa, cinque armi, mitraglietta e lanciavernice
**Stato: visto nello studio Node (posa, taglia e maglie vere, luce semplice), non ancora in partita. Portato su main con l'ok della regia, insieme ai modelli di oggetti. Il lanciavernice resta `provvisoria` e non si trova in gioco finché non arriva `vernice.js`; il cecchino ha modello e suoni, non ancora l'arma.**

- `src/ricarica-armi.js`: una sola sequenza di momenti, letta da mano, pezzi e suoni. `ciclo(id)` è il gesto fra un colpo e l'altro (pompa, caccia).
- `src/arma-in-mano.js` (nuovo): dai momenti ai posti delle due mani e ai pezzi che si muovono. I pezzi sono quelli veri di oggetti (`muovi` di armi-modelli.js): cartuccia, caricatore, serbatoio, canne, otturatore e tamburo si vedono in mano e nell'arma. `SORREGGE`: la sinistra attorno al pugno della pistola e sull'impugnatura del lanciavernice.
- `src/armi.js`: munizioni dentro l'arma (`a.dentro`) e in tutto (`a.colpi`); si ricarica da sola quando è vuota, o quando la abbassi con metà colpi o meno; caduta e trick interrompono e resta quello già infilato; con la pompa e il fucile da caccia si può sparare a metà ricarica. Rinculo che passa alla spalla e al busto, dito fuori dal grilletto finché non si mira, cambio arma dallo zaino.
- `a-piedi.js`, `tavola-posa.js`, `sciatore.js`: una riga ciascuno, perché a piedi e sulla tavola busto e testa seguano chi mira o ricarica (`p.inPiedi`).
- Bastoncini: non spariscono più mirando, pendono dal polso.

**Cambi di gioco da sapere:** pistola da 9 a 14 colpi (7 per caricatore), fucile da caccia da 5 a 8 (4 per volta), per avere una scorta da ricaricare. Le altre hanno gli stessi colpi di prima. La doppietta ora ricarica con le mani (1,8 s) invece di aspettare 1,6 s.
Pompa e mitraglietta si trovano nei cubi (peso 0,018 e 0,01): oggetti ha guardato i modelli nello studio. Per non far salire le armi e le quattro granate nuove oltre il 35 % dei cubi, i pesi delle armi di prima sono scesi: caccia, doppietta e biathlon da 0,035 a 0,022, sparaneve da 0,045 a 0,03. Il lanciavernice aspetta la vernice di furto-auto.
Bossoli e caricatori a terra li fa `src/resti-armi.js`; lo zaino mostra anche i pezzi mobili; i suoni si preparano quando l'arma arriva in mano (`suoni.prepara`).

**Ritocchi chiesti dalla regia:** la raffica ora si legge: a ogni colpo una botta secca sull'arma, e la canna sale di circa 8° mentre la spalla destra arretra; lasciato il grilletto torna giù (`calcia` e `riprende` in armi.js, prova `raffica`). È solo figura: i colpi vanno sempre dove punta il mirino. Il lanciavernice si imbraccia sotto l'ascella: il serbatoio resta sotto il mento.

**Corpo e arma non si attraversano (chiesto da Fabio):** `src/arma-corpo.js` (nuovo). `respingi` spinge l'arma fuori da busto, zaino, testa e braccia libere; `gomito` sceglie il gomito che non fa passare il braccio nell'arma né nel petto e lascia dritto il polso. La mano destra aspetta al fianco e l'arma le arriva nel palmo. In ricarica l'arma sta davanti al petto con la canna alta; lo sparaneve si corica e si scosta solo mentre ci versi la neve. Nel biathlon la leva la tira la destra. In `sciatore.js` tre parole: chi tiene un'arma può dire il gomito come punto (`T.gomito`, `T.oltre`).
Prova nuova `node prove/arma-corpo.mjs [armi] [modi] [tutto]`: misura sulle maglie vere, otto armi per piedi, sci e tavola, dalla schiena alla mira in cinque direzioni, colpo e ricarica. Da ferma l'arma può solo schiacciare la giacca (fino a 2 cm); in movimento un contatto è ammesso solo di passaggio, mai oltre 6,5 cm. All'inizio erano oltre 120 contatti, fino a 18 cm.
Costo in Node: circa 0,3–0,5 ms con l'arma sulla schiena, 0,4–0,8 in mira, 0,6–1,4 in ricarica; il primo quadro della prima ricarica circa 25 ms, una volta sola per arma.
Resta: la piega del pollice destro sta dentro il legno di pompa (15 mm) e fucile da caccia (23 mm); non si vede da fuori.

**Prove:** `arma-in-mano` (otto armi × piedi, sci, tavola; mano sotto 7 m/s e a meno di 4 cm dal posto; pompa interrotta spara dopo 0,33 s; nessuna arma spara verso un bambino), `ricarica-armi`, `zaino-armi`, `armi conti`, `protetti-urti`. Foto: `prove/foto-ricarica.mjs`, `prove/foto-prese.mjs`. `armi conti` ora lascia più colpi alle armi a raffica e a getto (al massimo due cariche).
**Costo:** quello scritto sopra, misurato in Node su un PC occupato. In partita e sulla scheda video non è misurato.

**Mancano:** I bossoli e il caricatore a terra suonano sempre «neve», anche in paese. Nessun tasto per ricaricare a mano: il comando `ricarica` c'è, ma in `comandi.js` non è legato a niente.

## 29 dicembre 2026 — armi in movimento (secondo passaggio chiesto dalla regia)
- **Superfici nuove di oggetti** unite qui (approvate dalla regia). Il lanciavernice resta `provvisoria`, le granate nuove restano a peso 0, il cecchino non è ancora un'arma.
- **Armi alla spalla** (pompa, caccia, doppietta, biathlon): il calcio sta nell'incavo, la testa si inclina quanto serve perché l'occhio destro vada dietro la canna. Prima pendeva dalla parte sbagliata e il corpo spingeva via l'arma, a volte con uno scatto di un fotogramma.
- **Mitraglietta:** la sinistra tiene il caricatore, lontana dal viso e dalla bocca; ogni colpo dà una botta a spalla, busto e testa, e ogni raffica ha un carattere suo; la fiamma è corta e cambia a ogni colpo.
- **Pompa:** strappo secco, un attimo fermi in fondo, ritorno deciso; busto e spalla accompagnano. La corsa dell'astina resta 8 cm, quella del modello.
- **Lanciavernice:** più chino, si appoggia alla spinta, l'arma arretra e trema, il serbatoio dondola. In tavola è già chino e non si piega di più. La lattina fucsia staccata è il serbatoio vecchio che si butta in ricarica: è voluto. Il getto non si vede perché manca ancora `vernice.js` di furto-auto.
- **Cambio arma:** la mano porta la vecchia sopra la spalla e giù nello zaino, poi ne tira fuori la nuova. Non si spara nei primi 0,6 s.
- `bestie()` e il raggio dei colpi leggono anche `mondo.uccelli` (`lista`, `mira`), quando ci sarà. Non provato: `uccelli.js` non è ancora su main.
- **Portato su main: c9a7f620.** Visto in partita sul Mac a piedi, sugli sci e in tavola: pompa, mitraglietta, lanciavernice e cambio pompa → caccia. Le altre armi solo nelle prove senza browser. Il rinculo del corpo con la mitraglietta si legge ancora poco.
- **A oggetti:** `cortina.js` è arrivato su main con le superfici e la sua prova `fumo-nascosto` non passa: a 8 s da dentro restano 13–14 strati per punto (limite 12), a 16 s si perde il 14 % di copertura; col seme 3 anche il bordo a 8 s (17 %). La versione di prima passava la prova di allora, che però non aveva il limite sugli strati.

## 30 dicembre — fucile di precisione, accovacciarsi e sdraiarsi, mira con gli occhi suoi
- **Errore mio, corretto:** avevo scritto il mio file sopra `src/postura.js` e `prove/postura.mjs`, che erano già su main (la postura di chi scia). Il gioco non si apriva. Gli originali sono tornati identici; il mio lavoro sta in `src/a-terra.js` e `prove/a-terra.mjs`. Trovato dalla prima partita vera: lo studio non carica `anima.js`.
- `ottica.js` e `a-terra.js` sono nuovi. Un comando solo: tocco = accovacciato, tenuto = sdraiato (X, levetta destra, tasto sul telefono). C, levetta sinistra o tasto mentre si mira = con gli occhi suoi; la scelta resta.
- **Righe in file di altri:** `a-piedi.js`, `comandi.js` e `.css`, `azione.js`, `resti-armi.js`, `inseguimento.js` (vista 85/61/35 m da `d.basso`), `carabinieri.js` (passa `basso`), `prove/spigolo-unito.mjs` (tappa `cecchino`, Vite guarda solo `index.html`).
- **A carabinieri:** `d.basso` va da 0 a 1; l'evento `riflesso` dice da dove brilla l'ottica di chi mira.
- **Residui piccoli:** mitraglietta in ginocchio e lanciavernice in ginocchio toccano il braccio per un fotogramma; `prove/postura.mjs` su main si ferma da sola (`corpi-pista.js` senza `userData`, aggancio vecchio di `anima.js`).
- **Visto nella prima partita vera e corretto:** sdraiati il corpo restava in piedi. `in-giro.js` usava il corpo semplice ogni volta che si ha un'arma (condizione del 26/12, di prima che le armi avessero la posa a piedi): tolta. Vale per tutte le armi: a piedi, in gioco, ora girano davvero busto e testa. **A chi tiene `in-giro.js`:** una condizione in meno in `P.semplice`.
- Il fucile da caccia con gli occhi suoi guardava la parte chiusa del cannocchiale: ora ci si guarda dentro, con meno ingrandimento di quello di precisione, e camminando torna alla spalla.
- Lo sparo della prima partita è stato fermato dal segno di divieto: nell'ottica c'era qualcuno di protetto. La prova ora aspetta che passi.

## 30 dicembre, pomeriggio: il corpo a piedi con ogni arma, nel gioco vero (ramo `claude/spigolo-armi-partita`)
- Main `9fd5c85d4` contiene già cecchino, sdraiarsi e ottica (`a6b42c278`). `prove/difesa-comandi.mjs` su main è già corretta: tutta verde.
- Prova nuova: tappe `posa-<arma>` in `prove/spigolo-unito.mjs`, lanciate da `prove/spigolo-armi-partita.mjs`. Un foglio per arma (`posa-<arma>-foglio.jpg`, 12 riquadri): fermo, mira, cammina, ginocchio, steso; di fianco, da dietro, davanti. `ARMI=cecchino,pompa` ne sceglie alcune.
- Primo giro Mac: 52764534541 (`gh run download`), foto **ancora da guardare**. Per rifarlo: `bash strumenti/giro-mac.sh armi-partita` dopo aver spinto il ramo.
- Che cosa cercare: busto, braccia o testa dentro l'arma; mani staccate o polsi storti; gambe sotto la neve o sollevate da sdraiati; arma sulla schiena ritta quando si è stesi; testa girata male in cammino (il giro di busto e testa a piedi con l'arma prima di `a6b42c278` nel gioco non si vedeva).
- Contatti piccoli già noti: mitraglietta e lanciavernice in ginocchio per un fotogramma; pompa in tavola non provata.
- Si corregge solo in `armi.js`, `prese.js`, `arma-in-mano.js`, `arma-corpo.js`, `zaino-armi.js`, `ricarica-armi.js`, `ottica.js`, `a-terra.js`. Protetti verdi (`prove/protetti-urti.mjs`), poi `a-terra`, `ottica`, `mira-occhi`, `arma-in-mano`, `arma-corpo:<arma>`.

### Passaggio alla chat online (30 dicembre, pomeriggio)
Foto del giro Mac 52764534541 guardate per otto armi (manca `caccia`). Attenzione: in quel giro le foto «fianco», «dietro» e «davanti» sono **tutte** dalla camera di gioco, quindi di lato non si è ancora visto niente. La tappa è corretta in `aeeb880c5`, mai rilanciata.
- **Bene in partita:** il corpo sdraiato, in ginocchio e in piedi segue la posa.
- **Difetto 1:** l'arma appesa resta sospesa sopra lo zaino da sdraiati. Si misurava sullo zaino pieno (`fondo()` usa il punto `legati`), ma il ripieno lo toglie la scheda grafica (`vuotoP`, `uPieno`) e a inizio partita è quasi vuoto. Correzione scritta: classe `Appoggio` in `src/zaino-armi.js`, usata in `Armi.tieni`.
- **Difetto 2:** da sdraiati il gomito destro sta per aria con pistola, mitraglietta, vernice e neve; con neve salta fra un fotogramma e l'altro. Correzione scritta: `memo.terra` in `gomito()` (`arma-corpo.js`) e `polo` verso la neve in `armi.js`. La causa del salto non è dimostrata.
- **Non provato:** le due correzioni sono passate solo dal controllo di sintassi. Prova nuova `prove/armi-steso.mjs` (appoggio, gomiti, salti, disegni con `USCITE=cartella`), mai vista girare: anche le sue soglie sono da verificare. Primo giro Linux: 52767398590 (artefatti `nuvola-ubuntu-a` … `-d`).
- **Da guardare:** la canna contro casco e spalla da sdraiati (ora è più di traverso); la cinghia del biathlon, che da stesi stava ritta e può alzare l'arma perché conta nella sua sagoma; il costo di `Appoggio.scegli` quando si prende un'arma e quello di ogni fotogramma (limite 2 ms).
- **Poi:** leggere il giro Linux e correggere; `bash strumenti/giro-mac.sh armi-partita` e guardare le nove armi di fianco, da dietro e davanti; `protetti-urti`, `a-terra`, `ottica`, `mira-occhi`, `arma-in-mano`, `arma-corpo:<arma>` e costruzione su Linux; ultimo commit «PRONTO: …». Niente main.

### Chiusura online (30 dicembre, notte)
Foto vere di fianco, da dietro e davanti nei giri Mac 52841431180, 52843570793 e 52846885824. Guardandole ho corretto:
- **Arma sulla schiena:** poggia sullo zaino com'è in quel momento (prima 5-7 cm staccata). `zaino-armi.js` confronta le due sagome quadretto per quadretto; le misure si preparano mentre l'arma esce dallo zaino.
- **Da sdraiati** l'arma resta in mano e a terra anche senza mirare. Lo sparaneve non salta più, le corte non stanno sopra la testa, il bipiede aperto non spinge via il cecchino.
- **Alla spalla, a piedi:** chi mira col fucile sta di tre quarti e la testa scende sul calcio. Prima il calcio stava sopra la spalla e la sinistra si fermava prima dell'astina: 17 cm col pompa, 12 col biathlon, 10 col cecchino.
- **Testa:** mirando in alto guardava in basso (segno al contrario), sugli sci e a piedi.
- **In ginocchio su un pendio** il piede davanti poggia sulla neve. Riga in un file di altri: in `sciatore.js` `affonda` può essere uno per piede.
- **Sparaneve:** la sinistra stringe il pomello, col pugno chiuso e il polso dritto.
- **Prove:** `armi-steso.mjs` controlla anche mano sinistra, calcio, occhio e piede, in piedi, in ginocchio e in discesa.

**Contatti piccoli rimasti** (`arma-corpo`): mitraglietta e lanciavernice in ginocchio, il braccio sinistro entra 7 cm nella giacca per un fotogramma mentre imbraccia; biathlon, il calcio sfiora l'avambraccio di 3 cm nel rinculo (ginocchio e sci); pompa in ginocchio, 3 mm nel casco nel rinculo; sugli sci, doppietta 6 cm nel braccio per un fotogramma e sparaneve 17 mm nello zaino mentre si ripone. Pompa da sdraiati: la sinistra resta 5 cm dietro l'astina.

**Ancora da vedere meglio:** in ginocchio in discesa la punta dello scarpone davanti resta più dritta del pendio.

**Prove finali:** Mac 52846885824 e nuvola 52849171838, verdi. Il codice delle armi non è cambiato dopo.

**Da misurare sul PC:** il costo di `Appoggio` quando si prende un'arma. In Node: 5-10 ms una volta sola, poi meno di 0,02 ms a fotogramma.
