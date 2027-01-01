# Cartina, menu e obiettivi: un disegno solo · il gesto del telefono

## Che cosa non andava
Il telefono parlava ardesia e tagli obliqui; la pausa era un cartello bianco gonfio con la neve sopra; i nomi sulla cartina erano pillole bianche; «dove vai» era una scatola tonda; i traguardi erano blocchi di neve. E la mappa della prima schermata era sgranata.

## La regola, una per tutti
- Fondo ardesia `#0f151f`, righe `#1c2636`, angoli tagliati, Barlow Condensed; solo i titoli sono scolpiti.
- **Oro:** quello che scegli, dove vai, il premio (anche la via a puntini sulla mappa). **Verde:** la missione e le cose fatte. **Rosso:** si esce o va male. **Ghiaccio:** il resto.
- Un obiettivo si dice sempre con la stessa striscia, `striscia()` di `src/obiettivi.js`: prima schermata del telefono, pausa, pagina dello sciatore. In alto quello che fai adesso (la missione, o il posto dove vai), sotto la sfida di oggi.
- I nomi sulla cartina sono targhe (`targa()`); il posto scelto ha anche il nome, col bordo d'oro.

## Dove sta
`src/menu.css` (si carica per ultimo), `src/obiettivi.js`, `src/pagina-mia.js` (quello che c'è scritto nella pagina dello sciatore, tolto da `main.js`). Le vecchie regole di `#pausa`, `.scheda` e `.traguardi` sono state tolte da `stile.css`, `spigolo.css`, `comandi.css`, `impostazioni.css`.
**Righe toccate nei file degli altri:** `libero.js` (targhe, filo bianco sulle piste, mappa vicina ridisegnata a fuoco), `palco.js` e `guidare.js` (`!mappa.daVicino`: da vicino i segni li mette già la mappa piccola), `scena.js` e `a-piedi.js` (due chiamate al gesto), `prese.js` (la presa `telefono`).

## Il gesto (`src/gesto-telefono.js`)
Il bastone resta appeso al laccio, la mano va alla tasca, tira fuori il telefono e lo porta davanti agli occhi; chiudendo torna in tasca. Il telefono sullo schermo sale mezzo secondo dopo. Non si fa in seggiovia, alla guida, in volo, da caduti, mirando, mangiando, con «riduci movimento»: lì il telefono si apre subito. Sul computer lui resta vivo di fianco al telefono; sugli altri il mondo sta fermo.
Misure: gomito 69–75°, polso 3–23° guardando e al massimo 48° nel gesto, mano sotto i 3,2 m/s.

## Prove
`node prove/telefono-mano.mjs` (scheletro vero, senza browser) · `prove/spigolo-telefono-mano.mjs` e `prove/spigolo-menu.mjs prima|dopo` (studio) · `prove/spigolo-telefono.mjs` (in partita).


## Visto e non visto
**Visto nello studio:** i sette formati per dieci schermate, prima e dopo (giro Mac 52529144857: 70 schermate, 0 difetti); il gesto da fermo (giro 52524944611). Pista e curva: solo misure, i filmati non li ho guardati.
**Difetti piccoli rimasti:** alla tasca le dita si appoggiano alla giacca, non ci entrano; nei formati bassi, quando scegli un posto, qualche nome sulla cartina si sposta lontano dalla sua stazione.
**Non provato:** gamepad vero.

## In partita
I Mac di prova hanno «riduci movimento» acceso: lì il gesto non si fa, ed è voluto. La prova `spigolo-telefono` ora lo spegne, aspetta che il telefono sia fuori prima di toccarlo e scrive quale condizione ferma il gesto. **Visto in partita** (giro 52534363155): il braccio arriva in fondo e nel selfie si vede Bomba che regge il telefono e lo guarda; menu, cartina e obiettivi nuovi su computer.
Giro finale 52537513564: sette formati, 0 difetti, il gesto arriva in fondo in tutti.
**Difetto piccolo:** nel selfie il telefono si vede in mano, anche se è lui che scatta.

## I messaggi delle quattro storie personali
Main ha preso le dodici missioni di `trama-storie.js` senza il messaggio che ti chiama, e `prove/telefono.mjs` non passava più nemmeno su main. Il diario della trama lasciava i messaggi al telefono: li ho scritti in `src/telefono-messaggi.js`, solo con fatti già detti nelle proposte. Milo ne ha due, secondo se l'hai perdonato (`scelte.milo`). Otto dà del lei, come nella storia.
**Alla trama:** da rileggere, sono testi nuovi. **Non ci sono ancora** i messaggi di dopo le scelte `occhi`, `gara`, `sbarra`, `video`.

## I messaggi dopo le scelte
Fabio: «Sì, scrivili». Tredici messaggi `dopo-*` in `src/telefono-messaggi.js`, per i due esiti di `occhi`, `gara`, `sbarra`, `video`. Arrivano a storia finita (`fatte` + `scelte`), non raccontano quello che si scopre passando di là (`TRACCE`) e restano veri anche se arrivano tardi. A pali spenti (`epilogo` sette o tutti) Otto non scrive «zero».
**Alla trama, dettagli miei da approvare:** Luis dice di sì in quattro secondi; Toni segna Pasqua sul calendario; Milo dice a Samuel di avere slegato la corda; che cosa si dicono Milo e Samuel dopo il video cancellato; le risposte brevi.
**Prove:** `prove/telefono.mjs` (ogni esito i suoi, mai a metà storia), studio `menu.html` con `messaggi` e `chi:<id>`, in partita Otto che scrive mentre si scia (`spigolo-telefono`, viste piedi e pc).

## La frase corretta sopra le scelte
Su main da `d72d403e`. In orizzontale la riga della frase è larga al massimo 46em (`src/segnavia.css`): prima dieci frasi andavano su tre righe. Sui Mac: prima 20 difetti, dopo 0 su 61 frasi in quattro formati (`prove/spigolo-scelte.mjs`). Visto nello studio, non in partita.

## «Fischio alle orecchie»
Su main da `834d5611`: riga nelle impostazioni (`src/impostazioni.js`), da 0 a 1, di serie 1, scrive `volumi.fischio`. Il suono che la legge lo porta la sessione dell'audio.

## La schermata di caricamento
Fabio ha mandato la registrazione del caricamento di un altro gioco e vuole quel ritmo, ma con le nostre cose. Di quel gioco non c'è nessuna immagine, scritta o musica: misurati solo tempi e misure.
- **Come è fatta:** fondo ardesia, una striscia storta col luogo dentro, davanti il personaggio che esce dal bordo in alto. Otto secondi a quadro: viene su in 1,4, resta, si spegne in 1,7. Figura e luogo scorrono piano uno contro l'altro. In basso a destra «Spigolo» e che cosa sta facendo il gioco.
- **I cinque quadri:** Bomba alla Kalcheralm, Toni alla Flecknerhütte, Greta alla Enzianhütte, Volpe al Rinneralm, Milo sopra la valle. Sul telefono tre per volta, a turno.
- **Da dove vengono i disegni:** foto del gioco (`prove/spigolo-luoghi.mjs`, `prove/spigolo-pose.mjs`) ridipinte da `strumenti/caricamento-disegni.py`. Per rifarne uno basta rifare la foto.
- **Perché solo CSS:** mentre carica il filo principale è fermo; trasparenza e posizione le porta avanti la scheda grafica (`src/caricamento.css`, scelta dei quadri in `index.html`). Le vecchie regole sono uscite da `stile.css` e `spigolo.css`.
- **Prova:** `prove/spigolo-quadri.mjs`, sette formati; con `GIOCO=1` anche dentro il caricamento vero.

## La pagina iniziale
Stessa mano dei quadri (`src/copertina.css`): striscia storta con la cresta al tramonto, davanti Bomba che scia e la gente del paese con un krampus, sotto il nome e un tasto solo, Entra. Al posto della vecchia foto della scena.
**Il nome è staccato dal disegno:** `strumenti/nome-gioco.py` disegna `src/caricamento/nome.svg` e lo scrive in `index.html` e nel manifesto. Si cambia con un comando, i disegni non si toccano. Fabio ha scelto: resta «Spigolo» (29 dicembre 2026).
**La gente** è un disegno solo per lo schermo largo e uno per il telefono in piedi (`strumenti/copertina-gente.py`, pose in `prove/copertina-pose.json`): 15 persone dal guardaroba del gioco e il krampus capo. Bomba è attaccato al nome e ci scia sopra: `--bordo` lo scrive `nome-gioco.py`.
**La neve** (`strumenti/copertina-neve.py`): tre strati, dietro, in mezzo e davanti alla gente, in diagonale e con le raffiche. Tolta la vecchia `.neve` a puntini da `stile.css`.
**File d'altri toccati:** `src/main.js` (un import), `src/stile.css` (fondo e neve), `public/manifest.webmanifest`. Le vecchie `src/copertina-v.webp` e `-o.webp` non servono più ma restano lì.
**Attenti ai nomi:** `.primo` e `.quadro` erano già di altri pezzi e rendevano nera la prima scena; qui si usano `sc-*` e `cop-*`.
**Visto in partita** sui Mac (giro 52579655411), formato PC e telefono: prima schermata, quadri mentre carica, ingresso in pista; zero difetti. Sul PC di Fabio la prima schermata non è ancora stata vista. Difetti piccoli: gli occhi gialli del krampus si spengono nel disegno; sul telefono in piedi una mano di Milo tocca il bordo.

## Lo scuro dietro le frasi
Chiesto dalla trama: nei dialoghi il velo saliva quasi fino in cima e spegneva i visi (la maschera di Murl). In `src/segnavia.css` il velo ora resta in basso, al massimo a metà schermo e più leggero; il grosso lo fa un alone rotondo senza bordo dietro la frase (una sfumatura, non `blur`: sopra la scena costa ed è vietato da `schermo-lingua`). Di traverso, quando si sceglie, la frase sta in alto e lì il velo è dimezzato. La radio non cambia.
**Visto in partita** sui Mac (giro 52589532989, sette formati, più un dialogo vero con Toni su PC e telefono): visi in luce, frasi leggibili sulla neve. L'ultima forma dell'alone, che toglie un contorno leggero, è vista solo in una pagina di prova, non in partita.

## Chi serve alla locanda, sempre vestito
Segnalato da Fabio: al banco si vedeva la ragazza senza camicetta. Il vestito cucito (`src/abito-oste.js`) è una maglia a parte: la guardia dei materiali (`src/guardia.js`) lo saltava finché non era pronto e disegnava intanto il corpo sotto. Ora chi ha `userData.veste` non si disegna finché il vestito non è pronto nello stesso fotogramma: compare un attimo dopo, ma intero. Da lontano la gente si disegna in un altro modo, che questa regola non copre.
Il banco (`src/bancone.js`, regola in `src/sopravvivi.js`) sta ad almeno 3,4 m da rastrelliere e attrezzi della pista: prima gli sci coprivano chi ordina.
**File d’altri toccati:** `src/guardia.js`, `src/persone.js`, `src/sopravvivi.js` (una riga ciascuno), `src/abito-oste.js` (due).
**Visto in partita** sui Mac (giro 52607371347, PC, qualità media): prima svestita per 8 fotogrammi, dopo 0; tre rifugi senza sci davanti al banco. A 7-13 fps chi serve può comparire in ritardo o sfumando.

## Gomiti, polsi e mani di tutta la gente
Chiesto da Fabio: gomiti brutti e mani che sembravano staccate, da rifare in Blender per tutti.
- **Braccia nude:** rifatte in Blender (`strumenti/gente/braccia-da.mjs`, `braccia.py`, `braccia_impacca.py`) in `public/gente/braccia.bin`, 62 KB. Sostituiscono quelle dei due livelli vicini e sono cucite alla mano (`src/braccia-nude.js`). Se il file manca restano le vecchie. I due livelli lontani non cambiano.
- **Gomito:** punta d'osso e incavo chiuso nel vertice (`src/gomito-gente.js`), anche sotto camicie e giacche.
- **Polso:** la mano aveva una sua immagine e più luce rossa sotto la pelle, e sulla cucitura si vedeva una riga. Ora tutto sfuma nella pelle del braccio con `versoPolso()` (`src/persone-corpo.js`).
- **Chi serve compare tutto insieme** (`insieme()` in `src/guardia.js`): corpo, vestito, mani vere e quello che tengono. Prima si vedevano la camicia vuota, due mani che versavano da sole, o il barista senza mani.
**File d'altri toccati:** `persone-corpo.js`, `corpo-nudo.js`, `pelle-nuda.js`, `guardia.js`, `abito-oste.js`, `mani-oste.js`, `oste.js`.
**Prove:** `spigolo-braccia` e `spigolo-ostessa` (foto), `chi-serve-intero` (solo Node).
**Già rosse su main, non per questo lavoro:** `mondo-vestiti-personale`, `maniche-festa`, `mondo-maniche-famiglia`, `mondo-corpi`.
Vale anche per la figura semplice di chi è lontano, che prima restava fuori dalla regola: si vedeva la testa del barista da sola.
**Banco e servizio in tempo:** il chiosco si cominciava a costruire solo a gioco partito, a pezzettini di 8 ms, e ne servono circa 1.400 (misurato in Node: da 640 a 1.680 secondo il rifugio). Ora quello vicino alla partenza nasce dietro al caricamento (`preparaVivi`, `Bancone.prepara`), dietro allo schermo nero si lavora a pezzi da 250 ms e in gioco per un quarto del fotogramma (con 8 ms fissi, a 5 fotogrammi al secondo il banco del primo rifugio non c'era ancora al momento di ordinare: visto sui Mac). In locanda il nero si alza quando banco, vestito e persona sono pronti anche per la scheda grafica. In coda alla guardia chi serve passa davanti a boschi e rocce. Righe in file altrui: `bancone.js`, `sopravvivi.js`, `main.js`, `guardia.js`. `prove/lavagna-rifugi.mjs` è rossa anche su main (il suo banco finto non ha `rovina`).
**Visto in partita sul PC di Fabio** (qualità media, fila normale, 30 dicembre): tre rifugi, 149 fotogrammi su 149 con chi serve intero e vestito, mai assente; banco del primo rifugio presente dalla prima foto, gomiti e polsi puliti, niente stella sulla camicia.
**Sui Mac** (giri 52680019682 e 52685563972): tre rifugi a posto dalla prima foto, comandi e risalite verdi; avventura e `fiato` verdi (avventura 203 s, su main 237 s sulla stessa macchina). In un giro l'avventura non era partita entro 90 s: rifatta, passa.
**Camicia del barista:** le pieghe dell'ascella giravano tutto attorno e facevano una stella sul petto; ora sono due o tre tiranti (`src/abito-oste.js`).

### Camere cinematografiche più indietro (30 dicembre, visto in partita sui Mac)
Fabio: «io arretrerei la telecamera così si vedono meno difetti, in tutte». Voto 8 della regia sul foglio del PC.
- **PC:** nei dialoghi si sceglie l'angolo come prima e poi si arretra (`LONTANO` in `inquadrature.js`): primi piani 1,28, gli altri 1,17; mai a meno di 2,25 m. Il viso va dal 21% al 16-18% dello schermo. Arretrano anche arresto, finale, seggiovia, valanga, scelta dell'attrezzo e testa e occhiali in negozio.
- **Telefono in piedi:** le distanze sono quelle di prima, se no il viso scendeva all'8%. Restano i quadri nuovi dove prima erano sbagliati: cabinovia (la testa era tagliata), «in due» e «dalle spalle».
- **Quadro pulito:** si evitano cane, bastoni e persone tagliate a metà. Per farlo la camera può girarsi di lato, ma mai fino al profilo (`u` non scende sotto 0,45): Cardamone sembrava guardare fuori dal quadro.
- Righe in file altrui: `finale.js`, `fermo-scena.js`, `salita.js`, `tavola-scena.js`, `valanga-scena.js`, `negozio.js`.
- Prove: `braccio-dentro`, `inquadrature`, `inquadrature-dialoghi`, `inquadrature-vicini`, `cabina-giocatore`; foto con `prove/spigolo-scene-camera.mjs` (un browser nuovo ogni poche scene, se no la scheda dei Mac cade e le foto escono nere).
- **Ritocchi visti in partita sui Mac** (giro 52673396839, 76 foto): Cardamone parla verso Bomba e non si vede di profilo; sul telefono i visi restano grandi, anche in cabinovia. Una foto (Gatta, Bomba al rifugio) è uscita nera due volte: stessa distanza e stesso viso dei tre giri in cui era giusta, quindi non è la camera; probabile scheda dei Mac persa, non misurato.
- Aperto: nel negozio di sci il terreno sta sopra il pavimento, da 0,2 m alla porta a 2 m in fondo, e si vede neve nella stanza. Misurato in partita, c'era anche prima.

## Le parole della gente
Via la nuvoletta bianca: testo chiaro con ombra e alone scuro, vicino alla testa vera di chi parla, tre insieme al massimo, più piccolo e trasparente con la distanza. Lo fa `src/fumetto.js` con pezzi di pagina, non più con un'immagine per frase. Stanno sopra la testa: scelta della regia il 30 dicembre, Fabio non ha ancora votato. Lo stile di fianco (B) è nel ramo `claude/spigolo-scritte-gente`, commit 4eef8fa3; per averlo di nuovo si annulla il commit «Parole della gente: resta lo stile sopra la testa».
- **File d'altri toccati, il minimo:** cubi, festa, gente-pista, impostazioni, main, parlata, scena, sfide, sfide-disegno, voci-intorno.
- **Dietro una casa non si legge.** Il mondo lo dà la camera (`userData.parole`): chi parla non lo conosce. Il segno non può chiamarsi `occhio`, che vuol dire specchio e spegne riflessi e interni.
- **Visto in partita sui Mac**, PC e telefono: neve, bosco, notte, rifugio a 2, 8 e 20 metri; dietro la casa sparisce, davanti si legge (giro 52700505591). Dopo un minuto di frasi restano 0 scritte vive.
- **Scheda ferma al rifugio, sui Mac:** succede anche senza le scritte. Con le immagini leggere: main 1 volta su 20, scritte 1 su 16 più una dubbia; a ordine rovesciato è caduto main (giro 52714719931). Pochi casi: non provano che le scritte non pesino niente. Causa ignota, dati alla regia.
- **Aperto:** cielo nero in tre foto vicino a un dirupo, viste una volta sola, causa ignota. `sfide.mjs` e `voci-partita.mjs` non sono mai arrivate in fondo.
- **Rosse trovate per strada:** `voci-tutte` (la frase di `palle-corpo` manca dall'elenco: viene da main, ma su main non l'ho rifatta), `mondo-corpi` (anche su main), `palle-corpo` a seconda del caso (su main una volta su sei).
