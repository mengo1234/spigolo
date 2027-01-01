# Regia online: da dove si riparte (30 dicembre 2026, ore 15:15)

Online: `spigolo-13ea33fbf33d`, main `9fd5c85d4`. Il prossimo aggiornamento si prepara su `claude/spigolo-consegna-3012-sera`.
Dentro finora: chiome-donne 17a751e96, fasce-poche 97f45c4fe, gazebi-accesi b4589af91, auto-passi 30f4d3017. Prove online: giro 52766402980.

## Come si lavora
- Niente prove sul PC di casa: solo `strumenti/giro-nuvola.sh` (Linux e Windows) e `strumenti/giro-mac.sh`, mai due giri sullo stesso ramo (il secondo annulla il primo).
- Chi consegna spinge `claude/spigolo-<tema>` con ultimo commit «PRONTO: …», prove e difetti nel testo. Su main e gh-pages solo la regia.
- Dopo ogni cambio al programma della gente: `windows:compila='node prove/gente-compila.mjs'` (al massimo 16 immagini).
- Obbligatorie sempre: costruzione, protetti-urti, bambini-salvi. Bambini, scuola sci e maestri mai bersagli.
- Il sito si pubblica con `strumenti/pubblica.sh` da main pulito, dopo il sì di chi gioca.
- Vota chi non ha fatto il pezzo. Sotto 9 resta lavoro aperto.

Capelli: ricci, trecce e lunghi sono tornati al taglio di prima (`TAGLIO_DI_PRIMA` in `src/persone-corpo.js`), i nuovi erano peggio. Da rifare meglio. Finché restano lì la chioma da vicino (`PROVA_C.spente`) per quei tre tagli non va accesa: la sagoma coincide solo al 46-72% e si vedrebbe lo scatto.

## In arrivo
- Berretti sospesi senza corpo: `claude/spigolo-berretti-sospesi`. È la prima cosa da portare.
- Prossimità 8256adbe7 (`claude/spigolo-sci-in-spalla`): mancano le foto della spalla che cede.
- Coda a quattro d5878c976: giro Mac 52766037647. Si porta se i tempi scendono e nessuno è calvo o senza corpo.
- Conducenti 82353bb85: foto dal giro Mac 52763025864, millisecondi da misurare sul PC (tetto 1 ms).
- Krampus: `claude/spigolo-krampus-camera`, poi `claude/spigolo-krampus-neve`. Mancano le foto.
- Tunnel: `claude/spigolo-ghiaccio-duro` 6658035b3. Mancano le foto.
- Armi: `claude/spigolo-armi-partita`, giro Mac 52764534541. Mollica: `claude/spigolo-mollica`. Negozio a passi 59125b4a4: da unire e riprovare.
- 426 letture per le frasi mute (neve, vernice, carne), tetto 83 MB.
- Fuori: bosco-fluido, sipario-corpi, giacca simulata, edifici magri (spenti in `src/magri.js`).

## Difetti più importanti
1. Ultra: festa circa 9 fps, discesa veloce circa 11, paese 17 (PC non del tutto libero).
2. Arrivando in paese il gioco non risponde per almeno 8 secondi; sul Mac 12-36 s arrivando in terrazza.
3. Nel dialogo coi Krampus uno copre la camera.
4. Vernice assente su auto, reti e vetri; specchi arancioni della compatta sotto la neve.
5. Caschi: 7 incastri della testa (1,7-9 mm). Toni mostra troppi denti; macchia verde-azzurra nei capelli di Volpe.

## Da misurare sul PC quando è libero
Conducenti, stoffe strette, arredi dei tunnel, paese a voci separate, festa e discesa contro la versione della mattina (dcfd323de).

## Aggiunte delle 15:15
- Dentro anche abito-leggero caec28d6b (visto nello studio, uguale a occhio; non visto in partita).
- Stoffe: `claude/spigolo-cellulare` 709bca01e NON è pronto. La modifica all'apertura 8c1c55d49 non toglie il blocco sul Mac. Leggere il giro 52766534996.
- Strade: `claude/spigolo-paese-capi` 11bcf156d, foto nel giro Mac 52766022873; passaggio in fondo a `diario/mondo-case-paese.md`.
- Mollica: `claude/spigolo-mollica` 080e3085a, giro Mac 52766202770. Abito di un uomo: `OSTI=1 ABITO=1 node prove/gazebi-studio.mjs 5`.
- Interni: `claude/spigolo-stubn-viva` e1b330ad1: mancano costruzione, protetti, negozio su Windows e foto sui Mac.
- Da misurare sul PC: `stoffe`, paese a voci separate, krampus-camera e krampus-difesa, conducenti.
- Dentro anche berretti-sospesi 0d17562ad e prossimita a57dc93e6. Da leggere: giri Mac 52766860565 (cappelli) e 52765889253 (spalla). `sci-in-spalla` ha lo stesso codice, non serve portarlo.

### Voci mute, passi
1. Letture nel giro 52765191994 (lite-0…19): scaricarle in una cartella D, `strumenti/controlla-suono.py D --scrivi suono.json`, poi `strumenti/scegli-letture.py D suono.json dubbie.json` (mai provato).
2. Le dubbie si rifanno dal ramo `claude/spigolo-audio`: `strumenti/battute-gente-quattro.json` e `battute-gente-quattro-rifai.json`, in voci.yml «quattro» al posto di «lite», cambiare la nota in `strumenti/voci-online.txt` e spingere.
3. Montare con `strumenti/pacchi-aggiungi.py CARTELLA=strumenti/battute-dispetti.json` per ogni parte, poi `node strumenti/allinea-parlato.mjs --nuove`.
4. voci-tutte deve diventare verde; palle-corpo è rossa già su main.
5. Partita sul Mac: `prove/spigolo-dispetti.mjs` (mai lanciata), tema dispetti. Tetto 83 MB.

## Passaggio della regia online, 15:25
- La regia continua online su questo ramo. Partita di controllo: `strumenti/regia/caduta.mjs` e `partita.mjs`, erano file di lavoro della copia sul PC (`prove/uscite`). Le importazioni partono da due cartelle più in alto.
- Giro 52767927701 su 7803ac872: tutte le prove Linux e la costruzione verdi, Windows compila ancora in corso quando la regia è passata online. Se è verde: partita di controllo sui Mac, poi main e sito.
- Chat online aperte: fluidità, telefono e stoffe, voci mute, Krampus, tunnel e armi, paese mezzi e interni, gente capelli e cappelli. Consegnano coi commit «PRONTO: …», anche su un ramo col nome dato dall'ambiente online: guardare i rami recenti.
- `claude/spigolo-festa-lenta` riaccende gli edifici magri: prima di portarlo guardare le foto di Rinner e della terrazza, e tenere un modo per spegnerli.
- Da togliere sul PC quando si può: copie di lavoro pv-gente, pv-senza-gente, pv-tre; tag `consegna-senza-gente`; `.git/pv-*`, `.git/da-provare*`; ramo online `claude/spigolo-bagno-win`.

## 30 dicembre, 22:40: pubblicato e prossimo aggiornamento
- **Online `spigolo-04b947946f4d`, main 99139967.** Partita di controllo Mac 52773256923 verde, giro 52767927701 verde. Cappelli senza corpo 7 prima, 0 dopo. Controllo del sito vero: `spigolo-sito-online.mjs` sui Mac (dal contenitore online il gioco non si apre in 3 minuti: niente scheda).
- Da online si pubblica con `CHROME=<chromium> ANGOLO=swiftshader bash strumenti/pubblica.sh`; l'ultima riga (online.mjs) lì fallisce, si rifà sui Mac.
- Le note `::notice::` di un giro si leggono con `gh api repos/mengo1234/spigolo/check-runs/<lavoro>/annotations`, anche dove l'archivio delle foto è bloccato.
- **Prossimo aggiornamento, uniti:** berretti-sospesi, chiome-donne, sci-in-spalla, conducenti-consegna, festa-lenta, cellulare. Partita Mac 52840544658 verde. Giro 52840512259: costruzione, protetti-urti, bambini-salvi e Windows verdi; i rossi vengono da prove che vogliono il gioco aperto o la scheda del PC (sci-in-spalla, stoffe-ms), chieste per sbaglio; una-copia e festa-passi rifatte a mano, verdi.
- **Prima di pubblicarlo:** capire se la berlina con le ruote staccate dalla strada (foto dei conducenti) c'è già su main. Chiesto alla chat della gente.
- Voti: conducenti 5 (auto per aria), spalla 7,5, trecce e coda 7,5, nonne 6,5.
- Liberi: coda-quattro (giro 52766037647 rosso, da leggere), mollica, specchi-vernice, stubn-viva, paese-capi, krampus, ghiaccio-duro, armi-partita: mancano i PRONTO.

## 30 dicembre, 23:15: secondo aggiornamento, tutto unito
- In più: stubn-viva, paese-capi, ghiaccio-duro, mollica, specchi-vernice (gioco a dddb834a). Voti: mollica 9, negozio e strade 8,5, vernice 7 (getto a quadretti, da rifare). Tunnel: foto viste solo dalla sua chat.
- Giro 52848856037 verde, tranne negozio-riflessi: confrontava con la stanza di prima dei gradini. Contro stubn-viva è identica punto per punto; confronto di partenza corretto.
- Unione a mano in `negozio-stanza.js`: stanza a gradini e foto dei riflessi una faccia per volta.
- Berlina «per aria»: secondo la chat della gente le ruote toccano (metà a +6 mm, uguale su main); manca lo scuro sotto le gomme, in correzione in conducenti-consegna.
- Sito 04b947946f4d aperto su un Mac: verde, 29,5 s; fotocamera non provata lì (manca attore.y4m).
- **Rifugi spariti, trovato prima di pubblicare** (chat della gente): con l'unione di cellulare `m.ombra` voleva dire due cose e sul PC l'operaio non mandava gli edifici. Corretto con 6bbe9734, `prove/edifici-arrivano.mjs` 15 su 15 anche su Windows. La partita di controllo era verde lo stesso: ora è rossa se un edificio non arriva. Da provare sul telefono emulato (chiesto).
- Dentro anche le 426 voci (ramo `claude/magical-lamport-swaibs`). Giro 52852583513 su 282a0a4a tutto verde; partita Mac 52852565377 da leggere.
- La versione online 04b947946f4d ha perso la scheda una volta su un Mac, a «veloce» (giro 52848886103); in altri due giri no.

## 31 dicembre, 00:15: pubblicato il secondo aggiornamento
- **Online `spigolo-cc8dc7505369`, main ba955655.** Partita Mac 52852565377 verde, 14 edifici come prima. Sito vero aperto su un Mac: verde, 34 s, riaperto senza rete in 10; fotocamera non provata.
- Rifugi sul telefono emulato: 14 su 14 (chat del telefono). I suoi numeri di apertura nel PRONTO b2a7c9ec NON valgono: li rimisura.
- **Prossimo giro, già uniti:** conducenti-consegna af14e928 (scuro sotto le ruote, 7,5), chiome-donne a25cedd8 (trecce 8, coda 7,5, nonne 7,5), armi-partita bd847686 (foto non ancora viste dalla regia). Mancano sci-in-spalla e krampus: aspettare il PRONTO.

## Mira e scontri (chiesti da Fabio: «mira dove vuole», «vedo oltrepassare persone»)
- Cause della mira: l'aiuto trascinava la canna fino al 94% verso il bersaglio più vicino entro 10°; la curva degli sci e le gobbe la spostavano; la camera inseguiva in ritardo e
  stava di lato rispetto alla linea del colpo. Ora `src/mira.js`: lo sguardo sta fermo nel mondo, lo muove solo chi gioca; il colpo parte dalla linea del mirino e la canna converge lì.
  Il pendio si legge quando si comincia a mirare; sciando si segue piano, mai con qualcuno sotto il mirino. I gesti davanti alla webcam usano ancora la mira di prima.
  Dito e mouse in mira vanno più fini (0,42 e 0,6); il bersaglio sotto il mirino rallenta solo dito e levetta. Un bambino fra la canna e il punto ferma il colpo.
- Cause degli attraversamenti: sugli sci l'urto c'era solo in pista e sulle pedane; per qualche secondo dopo una caduta non c'era con nessuno; a piedi nessuna reazione.
  Ora `src/contatti-sci.js`: tutti corpi solidi, chi è preso barcolla o cade; di corsa a piedi si dà la spallata. Bambini: ci si ferma prima.
- Prove: `mira-libera`, `persone-solide` (Node), `mira-partita` (gioco vero). `raffica` ogni tanto è rossa per caso anche su main.
- Nel gioco vero (Mac): `mira-partita` verde coi comandi veri, sugli sci e a piedi, scarto dal centro 0; `scontri-gioco` tutto verde (giro 52868540549). Quella prova pretendeva di investire i bambini: il gioco si ferma prima, ora controlla quello.
- Se la prova attraversa l'arco di partenza la gara comincia e le armi si spengono: è voluto (`azione.puo`), non è la mira. Per le foto si aspetta `disegnabile` su fucile e mirino, se no mancano.
- Unito cellulare 882768dc: via `COPIA.piano`, che nella versione online poteva fermare il gioco qualche secondo. I suoi vecchi numeri di apertura non valgono.

## 31 dicembre, 02:20: pubblicato il terzo aggiornamento
- **Online `spigolo-aa48d9472b62`, main 52087fb7.** Mira libera, persone solide, sci in spalla, trecce e code, scuro sotto le ruote, armi, cellulare 882768dc.
- Verdi: nuvola 52875066930, partita Mac 52875053728, comandi 52872962661 (37 su 37, come prima), mira 52872956096, scontri 52868540549.
- I tempi a fotogramma dei Mac virtuali ballano troppo (stesso main al bosco 87 e 132 ms): non dicono se si è perso qualcosa. Da misurare sul PC di Fabio.

## 31 dicembre, sera: arresto, sci di corsa, Krampus (quarto aggiornamento)
- **Arresto e fermo** (`src/arresto-posto.js`, usato da `carabinieri.js` e `fermo-scena.js`): il posto si sceglie guardando muri, cubi, mobili e gente; i carabinieri girano attorno alle cose; le manette solo quando lui è arrivato (dopo 5 s che non arriva si va al buio senza); camera dal primo punto che vede.
  Quasi sempre prima delle manette passa `fermo-scena.js`: va provato quello, non solo `comincia`.
- **Sci tolti e rimessi** (`src/fretta.js`): di corsa se ricercati, inseguiti o con gente entro 28 m (1,35 s), con calma da soli (2,9 s). Vale anche per chinarsi, raccogliere e tornare agli sci.
- Unito il villaggio dei Krampus 2d334370.
- Verdi: nuvola 53025675032, partita Mac 53025647086, `arresto-gioco` sul Mac (cubo, casa, casa a piedi, al largo). Un giro di `arresto-gioco` su tre si è fermato perché la pagina si è ricaricata: non si è ripetuto e la causa non è accertata; adesso la prova la scrive.
- Difetti visti: nella fresca chi è fermato affonda fino a mezza gamba e i carabinieri no; accanto ai muri il secondo carabiniere resta a volte sul bordo del quadro; una frase sola per momento (voci in arrivo).

## 31 dicembre, notte: telefono e fluidità (quinto aggiornamento)
- Uniti `claude/spigolo-festa-lenta` 060aadff (sci piantati uno per volta, la guardia non aspetta la scheda piena) e `claude/spigolo-cellulare` e2943ac0 (stoffe e rilievi dei muri 67 MB più leggeri sulla scheda, muri giusti dopo aver cambiato app).
- Verdi: nuvola 53041614879, partita Mac 53041613046. Fluidità su telefono e PC veri: non misurata.
- Ferme in attesa di Fabio: gente, paese, tunnel e armi, Krampus, voci. Codex non ha ancora spinto niente.

## 1° gennaio: camminata con gli scarponi, scivolata, tuffo
- `passo-scarponi.js`, `posa-piedi.js`: con gli scarponi da sci gambe larghe, peso che passa da un lato all'altro, tacco che picchia, passi corti, braccia aperte; corsa pesante e non da velocista. Al passo 1,4 m/s (era 1,55), di corsa 4,7 (era 5). Profilo della suola completato coi punti d'appoggio veri.
- `scivolata.js` (nuovo): di corsa il comando che abbassa fa scivolare (tenuto: si finisce sdraiati), in aria ci si butta a pancia in giù. Frena secondo neve, ghiaccio e pendio, si ferma contro i muri, lascia il solco. Prova: `prove/scivolata.mjs`.
- Viste in studio (strisce di fotogrammi), non ancora nel gioco vero. Resta da fare: scavalcare.
- Verdi: nuvola 53139488740. Partita Mac 53139479282: verde la versione nuova; rossa quella di prima (scheda del Mac virtuale persa a 217 s, causa non accertata).
- Scavalcare nel gioco vero: cinque ostacoli veri su cinque attorno a tre case (Linux, senza foto). Le foto le fa il Mac. Dopo la scivolata chi corre ancora si rialza da solo.
- Il gioco vero gira anche su Linux qui: `--enable-unsafe-swiftshader`, `s.disegna` spento. Vale per i movimenti, non per le foto né per la fluidità.
- iPhone simulato sulla versione del 6°: entra in pista e scia, nessun ricaricamento (53141794503). Android simulato: la pagina si apre senza errori, ma con la grafica via programma non arriva in pista (53143764387).
- Settimo aggiornamento: scavalcare, animali e discesa di Codex, tasti, mira che salta i protetti, riparo nel tunnel di ghiaccio. Verdi: nuvola 53146186680, partita Mac 53143194994 (fatta prima degli ultimi ritocchi a scavalca.js, provati qui nel gioco vero).

## 1° gennaio, pomeriggio: carabinieri a piedi
- **`src/agenti-piede.js`** (la testa) e **`src/agenti-passo.js`** (il corpo). Chi scappa a piedi con un carabiniere entro 15 m lo vede fermarsi, lasciare i bastoni, sganciare uno sci per volta e corrergli dietro con gli scarponi (4,95 m/s contro i 4,7 di chi gioca, ma il fiato dura 9 s). Il più vicino punta alla spalla e allunga la mano, gli altri chiudono ai lati, girano attorno alle cose. Chi riparte sugli sci li fa tornare ai loro, che restano sulla neve dove li hanno lasciati.
- Le gambe sono la stessa camminata di chi gioca; fermo, documenti e manette tengono le mani della loro mossa. Solo da vicino (corpo vero): da lontano restano sugli sci.
- Prove: `prove/agenti-piede.mjs` (numeri), `prove/agenti-piede-studio.mjs` (strisce), `prove/agenti-piede-gioco.mjs` (gioco vero, anche su Linux senza foto), `bash strumenti/giro-mac.sh agenti-piede` (foto).
- Non fanno ancora: scavalcare e sparare a piedi. Dal terzo livello si buttano e ti tirano giù.
- **Scavalcare, difetto trovato dalle foto:** si passava attraverso porte e finestre chiuse e addosso a chi sedeva. Ora `strada()` controlla tutto il tragitto, vetri e persone compresi.
- `prove/breccia.mjs` ogni tanto è rossa su «superficie conservata» (2 su 40, anche su main): soglia stretta con pezzi a caso, non è un guasto nuovo.

## 1° gennaio, verso l'8° aggiornamento
- Dentro: macerie, carabinieri a piedi, scavalcare corretto (muri, vetri e persone su tutta la strada), braccia nella camminata, pugni, passanti e colore degli animali di Codex, Tasti 35ffe5ebb, Palle di neve 20e697d9.
- Difetto vecchio tolto: `Caccia.azzera()` riportava a zero l'orologio ma non `placcato`, e dal secondo inseguimento quasi nessuno placcava più.
- `panico.js`, `calmato()`: `scarto` mancante non fa più sparire la persona.
