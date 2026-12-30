# Tute, attrezzi, divise e vestiti (ramo `claude/spigolo-tute-attrezzi`)

**PRONTO PER MAIN, dodicesimo ingresso: `2cad456a`** (sostituisce tutti quelli prima: su main non è ancora arrivato niente dal settimo in poi; è già unito a main di adesso, senza conflitti) (il commit dopo cambia solo questo diario). Sedere degli sciatori e delle sciatrici in una forma sola, e uomini e donne adulti in costume. Contiene tutti gli ingressi di prima.
- `PROVA=1 su-main` verde: costruzione, gambe-pista, strati-gambe, tagli-vestiti, gamba-viva, rifiniture-pista, giacche-pista, orlo-atleta, figure-giunture, colletto-camicia, tessili, protetti-urti. A parte: bastoni-corpo (13 264 pose) e bastoni-corpo-tu (960), zero contatti.
- **Sedere** (`src/accosciato.js`, `src/calzoni-pista.js`): piegati, la tela scavalca la valle che la maglia ha a riposo fra le due metà; via l'ombra dipinta nel solco; la luce non prende più al contrario qualche triangolo (`DRITTA`).
- **Costume** (`src/corpo-nudo.js`, `src/pelle-nuda.js`, foglio `tute-costume.jpg`): ginocchia con rotula, fossette, incavo dietro e attacco del polpaccio; piegate non fanno più la palla (la sporgenza della stoffa valeva anche per la pelle). Fianchi e cosce della donna senza scalini, spalle dell'uomo meno gonfie. Proporzioni naturali, solo adulti.
- **Pantaloncini**: camminando o da seduti la pelle li bucava in vita e sulla coscia; ora no, a tutti e quattro i livelli. Chi li porta si riconosce con `daBagno()`: la cintola non rientra come quella dei calzoni sotto la giacca.
- Triangoli della figura intera da vicino: donna 119 141 → 118 232, uomo 92 036 → 90 029. Foto sul banco (`prove/persone-studio.html`).
- **Ginocchio di fronte** (`src/pelle-nuda.js`): rotula in rilievo, fossette, tendine e due pieghe leggere, solo nel disegno della pelle; piegando si spegne.
- **Da lontano** (ultimi due livelli, `src/corpo-nudo.js`): via le punte su spalle, ascelle e orlo dei pantaloncini. Busto e braccia si misurano ognuno per conto suo e si compenetrano. Triangoli a figura: donna 1513 → 1567 e 515 → 573, uomo 1467 → 1487 e 483 → 549.
- **Spalle** (`src/corpo-nudo.js`, foglio `tute-spalle.jpg`): scendono dal collo e sono tonde anche con le braccia giù; prima la cima del braccio saliva e faceva uno spigolo. Un po' più di trapezio, deltoide pieno più in basso.
- **Fessura dietro i pantaloncini da seduti, da lontano**: chiusa, mancava un anello sotto il sedere. All'ultimo livello ora 591 triangoli la donna e 567 l'uomo (erano 515 e 483).
- **Visti sulla terrazza con la gente vera** (Stub'n: tinozza, chi trema, chi balla), sempre sul banco e non nel gioco intero. `prove/tinozza-studio.mjs` è rimasta indietro: cerca l'acqua con una forma che non c'è più («Acqua calda mancante»); non l'ho toccata.
- **Bagnati nella tinozza** (`bagnata()` in `src/pelle-nuda.js`, foglio `tute-bagnati.jpg`): chi ha `acqua` fra i suoi dati (quota dell'acqua, casella 53 delle tinte) ha pelle e costume più scuri e lucidi, gocce ferme, gocce che colano, un filo d'acqua dove il corpo entra e la rete di luce subito sopra. Le gocce si spengono fra 2,5 e 6 m. Nessuna derivata in più.
- **Acqua della tinozza** (`attornoAiCorpi()` in `src/terrazza.js`): cerchi attorno a chi è dentro, solo dove c'è davvero qualcuno, e il riflesso del legno calcolato nel disegno; vale anche con la terrazza girata.
- **Riflesso di chi è a mollo** (`src/specchio-vasca.js`, foglio `tute-bagnati-capelli.jpg`): i tre ospiti con la figura leggera (livello 2), capovolti sul pelo dell'acqua, con costume, capelli, cappello e quello che tengono in mano (non il vetro), in un'immagine 1024×576. Circa 6 000 triangoli in tre, una volta per fotogramma, solo entro 15 m; si prepara a 22 m a passi di 1 ms e si compila fuori dal disegno. Non ridisegna la festa e non fa ombre. I suoi colori della pelle (`K`) vanno tenuti uguali a `PELLE_K` quando entrano le chat dei visi.
- **Capelli zuppi** (`cranio()` e `bagnati` in `src/persone-corpo.js`): si abbassano sulla cute vera di ogni testa senza entrarci, più scuri e lucidi, a ciocche, quasi fermi al vento. Anche la barba si scurisce.
- `tinteggia` azzera le caselle 53 e 54, perché una riga può venire da chi era in costume.
- **Per chi unisce le chat dei visi** (dodici-meglio, visi-donne, gente-nuova, chiome-folte): conflitto in `src/persone-corpo.js`. Nel ramo `tipo == 7 || tipo == 9` tenere il loro `PELLE_K` e anche `bagnata(...)` in fondo a `tipo == 9`; nella riga del vertice tenere `vAlt = transformed.y;` dopo `transformed = vivo + soffia()`: se si perde, le gocce e il filo d'acqua finiscono alla quota sbagliata.
- **Unione con main**: conflitti risolti in `accosciato.js`, `pelle-nuda.js`, `persone-corpo.js`, `persone-guardaroba.js`. `specchio-vasca.js` usa `interi()`, perché `chi` e `ossa4` ora sono normalizzati. `gamba-viva` e `colletto-camicia` fallivano già su main: cercavano righe che il programma più corto ha riscritto; ora controllano le righe nuove. Rifatti i bastoncini: 13 264 e 960 pose, zero contatti.
- **Restano**: tempo della scheda e PC di Fabio non misurati.

Sesto ingresso: `38fe0600` (sostituisce `be7f0bef`) (il commit dopo cambia solo questo diario). Sedere rifatto da capo, caduta con la gamba al petto, orlo della giacca; ora anche senza la puntina dell'orlo sui fianchi; contiene anche gli ingressi di prima. La spinta su main la fa la regia.
- `PROVA=1 su-main` verde: unione con main, costruzione, gambe-pista, strati-gambe, tagli-vestiti, gamba-viva, rifiniture-pista, giacche-pista, orlo-atleta, figure-giunture, protetti-urti. A parte, sullo stesso codice unito, verdi: bastoni-corpo (13 264 pose, zero contatti), bastoni-corpo-tu, gesti-pista, cambio-presa, appoggi-pista, bastoni, caviglia-scarpone, colletto-camicia.
- Unione a mano in `src/presa-pista.js`: l'altezza morbida del puntale della chat gente-viva (`g.vola`) sta dentro il giro dell'asta attorno al corpo. Riprovato: zero contatti, il puntale scorre al massimo 0,3 cm (resta il caso già noto di 3,6 cm al livello 1, 120 Hz).
- Per il resto cambia un solo file del gioco: `src/accosciato.js`. Foto sul banco dei vestiti, non nel gioco vero.

Note del quarto ingresso (`f574a4b6`):
- Su main gesti-pista era rossa dopo la neve sugli attrezzi (`this.persone is not a function`): mancava `persone` negli sciatori finti delle prove. Aggiunto in figurante-pista, appoggi-pista, cambio-presa e caviglia-scarpone; il gioco non c'entra.
- In questo quarto giro il Node completo non è stato rifatto: quello qui sotto è del terzo ingresso.
- Giro Node completo prima degli ultimi ritocchi (sbuffi, saluto, calzoni da seduti): 618 prove, 157 rosse (erano 164). Sei erano verdi nel giro di prima: cinque (mondo-deriva-puntali, mondo-ik-puntali, mondo-profilo-leggero, mondo-rilascio-puntali, mondo-sostegno-puntali) sono rosse uguali su main senza questo lavoro; sussulto da sola è verde.
- Foto rifatte nel gioco vero dopo l'unione, in pista e in fuoripista.

## Bastoncini e scia (terzo ingresso)
Chiesto da Fabio: piccoli difetti, bastoncini mai dentro il corpo, scia per terra e in fuoripista fatta bene. Fogli: `tute-bastoncini.jpg`, `tute-scia-neve.jpg`.
1. **Bastoncini della gente** (`src/asta-libera.js`, `src/scansa.js`, `src/presa-pista.js`): dopo la presa l'asta gira attorno a gambe, scarponi, busto, spalla, testa e altro braccio. Su 11 984 pose (`prove/bastoni-corpo.mjs`) gli attraversamenti sono passati da circa 3500 a 5, e adesso, con 13 264 pose (da fermi 24 persone invece di 8), a **zero**. Da fermi i due pugni si incrociavano: ora i polsi restano ad almeno 28 cm lungo le spalle e il pugno non striscia sul fianco (`affianca()` in `presa-pista.js`). Pose e animazioni non toccate. La prova adesso pretende zero.
2. **Chi gioca** (`src/presa-bastoni.js`): zero su 960 pose (`prove/bastoni-corpo-tu.mjs`); prima l'uovo in curva entrava 21 cm nella giacca.
3. **Il puntale non striscia più**: in piega gli esperti lo tenevano 1,5 cm sotto la neve e scorreva fino a 3 metri (`prove/misura-bastoni-npc.mjs`, livello 2). Adesso, fuori dalla battuta, resta 4 cm sopra: zero. Al livello 1 resta un caso di 3,6 cm a 120 Hz, c'era già.
4. **Scia di chi gioca** (`src/solchi.js`, `src/aperto.js`, `src/tracce.js`, `src/spruzzi.js`): via l'orlo ritagliato; neve smossa a grumi, pareti che franano, cresta fra i due sci, coda che si spegne nella neve, raccordo con le buche, raschiate della frenata con l'orlo rotto. I granelli dello spruzzo hanno 16 disegni, non uno ripetuto; lo sbuffo si scioglie seguendo la pendenza, prima il pendio lo tagliava in basso con una riga dritta (da vicino può restarne una traccia).
5. **Bambino**: via il pezzetto di giacca fra le gambe visto da dietro a 15 m.
6. **Seduti con le cosce al petto** (`src/accosciato.js`, foglio `tute-orlo-seduti.jpg`): il dietro dei calzoni entra sotto la giacca invece di sporgere come una coppa vuota, via le schegge ai fianchi e la piega viva all'interno coscia. Solo nel vertice, zero triangoli.
7. **Sedere, caduta e orlo** (`src/accosciato.js`, foglio `tute-sedere.jpg`): rifatto da capo. Prima ogni punto era la media fra bacino e coscia, che schiaccia il volume, più ritocchi sopra. Ora il dietro dei calzoni ruota davvero attorno all'anca, un po' alla volta, restando alla sua distanza (`curvaAnca()`), e la luce viene dalla stessa forma. La giacca segue la stessa curva e l'orlo si raccoglie alla stessa quota per tutte le taglie: il fianco si accosta alla coscia e sale, così non pende più a punta (caduta, uovo, accosciati); via la fessura, il filo di giacca e la piega scura nella caduta. Uomo, donna, bambino, sci e tavola. Zero triangoli; quattro persone in uovo da vicino disegnate col processore, prima degli ultimi ritocchi: 1806 ms prima, 1827 dopo, cioè dentro il rumore o quasi. Sul PC di Fabio non è misurato.
8. **Trattini neri dello zaino** (`src/zaini.js`): sul filo della sagoma la distanza dal bordo cucito andava sotto zero e il solco della cucitura esplodeva in pixel neri. Ora è fermata a zero: nel gioco vero, in curva a 5 m, da 6 a 0.
- **Costo della scia**: da 0,030 a 0,115 ms a fotogramma sul processore di questa macchina; il canale passa da 15 960 a 26 400 triangoli, in una scena di circa 3,7 milioni. **Sul PC di Fabio non è misurato.**
- **Restano**: La maglia media (oltre 14 m in Ultra) fa ancora qualche punta ai calzoni accosciati, visibile solo ingrandendo. Bastoncini contro i propri sci: 18 contatti su circa 31 500 pose.

**Secondo ingresso, già consegnato: `acac03e8`** (il commit dopo cambia solo questo diario). Gambe e pantaloni; contiene anche il primo ingresso `9b5dde9d`. La spinta su main la fa la regia.
- `PROVA=1 su-main` verde: unione con main eb69c6eb, costruzione, gamba-viva, gambe-pista, tagli-vestiti, giacche-pista, rifiniture-pista, colletto-camicia, orlo-atleta, strati-gambe, protetti-urti.
- Giro Node prima di quest'ultima unione: 618 prove, 164 rosse. Le 9 che non erano già rosse nel giro precedente, controllate a parte: quattro (mondo-vestiti-famiglia, ponte-valle, prendi-posto, prossimita-parla) sono rosse uguali senza questo lavoro; tre volevano il gioco costruito e dopo la costruzione sono verdi; due (prossimita-folla, visi-disegno) rilanciate da sole sono verdi.
- Dopo l'unione: foto rifatte in otto viste, tutto a posto.

## Gambe e pantaloni di chi scia (secondo ingresso)
Fogli prima/dopo: `tute-pantaloni-pose.jpg` (in piedi, conduzione, piega, salto, seduto, caduta), `tute-pantaloni-giro.jpg` (davanti, lato, dietro; 1, 4, 15 m), `tute-pantaloni-atleta.jpg` (chi gioca). Uomo, donna, bambino. `tute-orlo.jpg` è di prima dell'ultimo orlo.
1. **Ginocchio**: rotula che si legge, pieghe dietro che si aprono e si chiudono con l'angolo, riga laterale che gira. I buchini erano la tela che bucava toppe e ghette, cucite con una maglia più rada: ora seguono la stessa tela e stanno davanti.
2. **Coscia in alto e cavallo**: tolto il bordo a denti; nella piega la coscia gira tonda.
3. **Forma** (`src/gamba-viva.js`): coscia, rotula, polpaccio. Larghezza diversa per persona, da uomo, da donna, da bambino e da tavola (`tagliaGamba` in `corpi-pista.js`).
4. **Fondo**: due o tre pieghe sullo scarpone e ghetta che le segue, anche nell'ombra.
5. **Carico e vento**: segue l'angolo vero del ginocchio, quindi esterna tesa e interna morbida. Il vento era già in `orli.js`.
6. **Materiale**: trama, cuciture, zip, tasche e liso c'erano già; il due toni da dietro non fa più lo scalino.
7. **Spalle rosso/nero**: confine dritto con la sua cucitura.
- **Chi gioca** (`atleta.js`) ha la stessa forma di gamba; tolti il ricciolo di stoffa sul fianco del ginocchio e le schegge di ghetta dietro.
- **Da lontano**: la figura leggera ha la stessa sagoma; via le macchie di pantalone sull'orlo dei bambini oltre i 10 m.
- **Neve dopo una caduta (per la chat acqua)**: chi gioca ce l'ha già (`neve-addosso.js`). Per gli altri: una funzione in `GANCI` (`persone-corpo.js`) e una casella libera fra 198 e 206 della riga delle ossa. Nel colore, dove `strato == 3` e `vChi.x` fra 24.5 e 29.5: ginocchia a `vRest.y` .42-.58 con `vRest.z > .02`, fondo a `vRest.y < .30`. Toppe e ghette sono lo strato 13 e hanno le stesse quote.
- **Costo**: zero triangoli in più (7 031 384 prima e dopo, quattro sciatori vicini). Il tempo è misurato solo col disegno fatto dal processore: minimo uguale (1773 e 1777 ms), mediana fra +0,6% e +4,7%, cioè dentro il rumore. **Il millisecondo sulla scheda di Fabio non è misurato.**
- **Restano**: vedi il terzo ingresso.

Base: `codex-corpi` 8524082. Chiesto da Fabio: gli sciatori in pista sembravano di plastica accanto al protagonista; poi più modelli di tute, pantaloni meno grezzi, la forma dello sciatore piegato, e divise, camerieri e après-ski.

## Che cosa mancava agli sciatori di pista
Orlo vero ai calzoni e alla giacca, pattina sulla lampo, tasconi con patta, automatici, cordini, filetti, skipass, spallacci fuori dalla giacca; scarponi con ganci e suola veri; attacchi con ski-stopper che si apre; tutti con la stessa giacca ricolorata.

## Che cosa c'è adesso
- **Attrezzi** (`attrezzi-forme.js`, `attacchi.js`, `attrezzi-gente.js`): sci, attacchi, tavola, attacco da tavola, scarponi e boot rifatti, uguali per protagonista e gente. Lo ski-stopper si apre quando lo scarpone esce; nella caduta lo sci perso ha la talloniera ribaltata (`sganciato()` in `corpi-pista.js`).
- **Rifiniture cucite** (`strumenti/tute-rifiniture.mjs` → `public/gente/rifiniture.bin`, 200 KB): ogni persona ne ha una combinazione sua. Solo da vicino.
- **14 giacche** (`giacche-pista.js`): i 7 modelli di prima, ognuno anche stampato: schegge, righe rétro, zig-zag, curve di livello, due colori con confine dritto (prima era un profilo di monti: faceva i denti sulle spalle), sbieco, trapunta a rombi. Campo `stampa` in `folla.js`.
- **7 tagli di calzoni** (`calzoni-pista.js`): fianco a contrasto, ginocchio scuro, filetto a spirale, due toni, righe, schegge, tinta unita. Su tutti: cuciture ribattute, riprese al ginocchio, carré dietro, tassello, pieghe sopra lo scarpone, ginocchio e seduta lisi. I tagli 1, 4 e 5 si vedono anche nella figura lontana.
- **Chi scia piegato** (`accosciato.js`): rotula senza bulbo, due glutei col solco e la cucitura in mezzo, coscia tonda, cintola che non tocca la giacca da dentro. La giacca appoggia sul sedere solo se il bacino è chinato in avanti (nella curva bassa sulla tavola il busto è dritto: spingerla lì apriva un buco davanti). L'orlo davanti si raccoglie sui fianchi. Lavora nel vertice con gli angoli che ci sono già. Nessuna posa toccata, zero triangoli.
  Guardato da dietro, di lato e davanti in: curva a destra e a sinistra, uovo, spazzaneve, conduzione, frenata, distensione, tavola sui due lati, caduta.
- **Divise e feste** (`capi-gente.js`): mimetica per l'esercito; per tutte e due le divise mostrine, nastro col nome (illeggibile apposta), gomiti e spalle trapuntati, strisce rifrangenti; camerieri con camicia, gilet, farfallino e cuoio ricamato; camicie a quadri con taschini e bottoni; felpa del DJ; giacche e calzoni delle feste con gli stessi tagli della pista. Il dirndl delle cameriere era già ricco e non è cambiato.

## Conti
| | prima | dopo |
|---|---|---|
| sciatore da vicino (npc 0) | 118 376 tri, 4,49 MB | 126 924 tri, 4,75 MB |
| sciatore da vicino (npc 3) | 81 511 tri, 1,98 MB | 87 087 tri, 2,12 MB |
| snowboarder/zaino (npc 10) | 84 048 tri, 2,54 MB | 91 352 tri, 3,27 MB |
| sci «cresta», finezza massima | 15 990 tri | 30 384 tri |
| sci della gente oltre 4,5 m | 14 700 tri | circa 9 000 tri |
| scena del protagonista | 575 552 tri, 41 chiamate | 660 664 tri, 41 chiamate |
| carabiniere, esercito, camerieri, DJ, feste | uguale | uguale |

Le stampe, i calzoni, le divise e i vestiti delle feste sono disegno: zero triangoli e zero chiamate in più, ma un po' di conto per ogni punto dello schermo. Le cuciture dei calzoni si fermano a 11 metri. **I fps sul PC di Fabio non sono misurati.**

## Visto e non visto
- Visto in studio, prima e dopo: fogli 1-12 (sciatori, attrezzi, curva, caduta, gambe piegate, calzoni, modelli, divise, feste).
- Partita vera, su questa macchina senza scheda grafica (1 fps, qualità «Leggera»): parte, nessun errore, il protagonista col vestito e gli sci si vede bene. A quella qualità la gente non ha il corpo ricco: **gli sciatori nuovi in partita non li ho visti**.
- Non visti: il passaggio di distanza in movimento, chi cade col corpo morbido e i nuovi tagli, il PC di Fabio.
- I fogli 2 e 6 sono di prima delle stampe: valgono per rifiniture e attrezzi, non per i disegni delle giacche.

## Chi altri lavora qui
- `claude/spigolo-storie` (f9127cfb, 7f92d0a1) ha tolto «l'ala» sotto le braccia e «la gonna» fra le gambe. Non l'ho rifatto né copiato: qui c'è solo ciò che mancava. Provata l'unione dei due rami: nessun conflitto, e i calzoni piegati si vedono bene insieme.
- `codex/mondo-pantaloni-vicini` è già dentro la base.

## I quattro difetti rimasti: corretti (partendo da `claude/spigolo-nuvola` 4105aa35)
- **Orlo della giacca, molto piegati.** Sale tutto insieme davanti e sui fianchi (`accosciato.js`): il gradino si riduce molto, non sparisce del tutto.
- **Giacca aperta dietro, seduti a terra.** Erano due cose: con la coscia al petto il sedere dei calzoni girava via con la gamba, e il davanti della giacca restava giù come un sacco. Ora il sedere resta sul bacino e il davanti sale con la coscia, solo oltre i 112 gradi.
- **Bordo a denti sotto l'ascella.** Non era la cucitura del corpo ma il disegno (`giacche-pista.js`): la pezza scura tagliava le righe a schegge e le curve bianche uscivano dal pannello. Spalle, gomiti e corpo non toccati.
- **Colletto della camicia in rilievo.** `colletto-camicia.js`: fascetta, piega, vele con punte e spessore, impuntura; per i camerieri col gilet anche il farfallino. Copre lo scollo largo attorno al collo. 1 172 triangoli da vicino (1 600 col farfallino), 368 (524) al secondo livello, zero oltre: lì torna quello disegnato. Nessuna chiamata in più. Le prime tre correzioni non aggiungono triangoli.

## Secondo ritocco, dopo i voti della regia (orlo 6, seduti 7, colletto 7)
- **Orlo**: le punte nascevano perché l'orlo seguiva in parte il bacino e in parte le cosce. Ora da piegati è tutto sul bacino, e davanti sale quanto serve per posarsi sulla coscia (si calcola dove passa). Gira continuo, senza angoli.
- **Seduti a terra**: sale tutto il davanti della giacca, quindi non spunta più sotto la coscia distesa. Il cavallo dei calzoni rientra e la cintola resta sul bacino: spariti i pezzetti accartocciati e una scheggia di stoffa fra giacca e gamba.
- **Colletto**: lo scollo della camicia del file ai lati è largo quasi il doppio del collo. Aggiunto uno sprone cucito fra scollo e collo: il colletto sta sette millimetri dalla gola, è più stretto di circa tre centimetri per lato e ha le punte strette. 1316/404 triangoli, col farfallino 1744/560, solo ai livelli 0 e 1.
- Provato anche insieme a `claude/spigolo-figure` 58af1533, in copia: orlo, seduti e colletto reggono, il conflitto è sempre e solo quello scritto sotto.

## Difetti rimasti
- A mezza piega si vede un po' più di cintola dei calzoni davanti; da seduti, sulla tuta bianca, resta un angolo della giacca un po' vivo sul fianco e qualche grinza piccola sotto il cavallo.
- A braccia alzate il colletto ora si alza intero (media delle ossa vicine, vela più stretta sulle spalle); resta una piega scura piccola sulla spalla. Con la testa girata o china è a posto.

Fogli prima e dopo: `prove/fogli/tute-orlo.jpg`, `tute-seduti.jpg`, `tute-ascella.jpg`, `tute-colletto.jpg` (anche braccia alzate e testa girata).

## Prove
`node prove/rifiniture-pista.mjs`, `node prove/tagli-vestiti.mjs`, `node prove/colletto-camicia.mjs`.

Giro finale sul ramo con `main` 7f7f20ba dentro: 543 prove Node, 112 rosse, tutte già rosse su `main` da solo (che ne ha 119). `npx vite build` verde.
Unendo `main` l'unico conflitto era in `scarponi.js`: tenuto il battistrada di `suole-scarponi.js`, aggiunti gli strati dell'intersuola, le viti e le nervature di qui.
`main` non è stato toccato: Fabio ha chiesto di non unirci; la regia propone la regola nuova, decide lui.

Giro sui quattro difetti (3f39de9c): 568 prove, 124 rosse. 122 lo sono già su `claude/spigolo-nuvola` 4105aa35. Le altre due, `gara-misure` e `podio-misure`, sono rosse anche su `main` af1671c9 da solo: l'arco d'arrivo di `archi.js` passa i 65 536 vertici. Non viene dalle tute e qui non è stato toccato.

Giro sul secondo ritocco, con `main` 6d25250c dentro: 602 prove, 134 rosse. 133 sono rosse anche su `main` da solo, con lo stesso errore. L'altra, `breccia`, misura il tempo: a macchina scarica è verde due volte su due. `npx vite build` verde. Restano da vedere la partita vera e i fps sul PC di Fabio.
