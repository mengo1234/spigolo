# I Krampus del villaggetto: chi sono, come vivono, come reagiscono

Ramo `claude/spigolo-krampus`. Per ora c'è solo la logica, provata in Node: **non si vede ancora niente nel gioco**. **Nomi, caratteri e battute approvati da Fabio il 29 dicembre 2026: i testi sono congelati**, ogni riga cambiata va detta prima ad audio.

## In due righe
Sette adulti in costume, nomadi da tre inverni: ogni sera dicono che domani si riparte, ma nessuno vuole spostare le balle di paglia. Non lavorano per la Valquieta, e quando passa a chiedere l'affitto della neve gliene danno un secchio a testa, dentro la macchina.

## Chi sono

| Nome | Chi è | Che cosa vuole | Punto debole | Se lo fissi |
| --- | --- | --- | --- | --- |
| **Murl**, il capo | Grande, lento, poche parole. Corna da montone, le più vecchie | Il fuoco fatto bene e tutti a casa la sera | Si commuove se gli danno del lei | Ti fa pagare una spallata. Una sola |
| **Vroni**, il braccio destro | Svelta, lingua tagliente. Scia meglio di tutti | Non annoiarsi mai | Se la fai ridere, ha perso | Ti sfila il berretto e poi se ne parla |
| **Zottel** | Il più grosso e il più peloso. Ha sempre fame | Un panino | Un panino | Si mena, per educazione. Poi si mangia |
| **Zack** | Si crede una stella dei salti. Sta sempre al park | Un pubblico | L'applauso di Ploff, che ha i guanti di pelo | Ti sfida a un salto: chi cade paga la zuppa |
| **Perchta**, la cuoca | La più anziana. Mestolo e cerniere degli altri | Che si coprano il collo | Chi dice «sì, signora» | Ti sgrida. Se insisti, col mestolo |
| **Ploff** | Non parla: suona le campane. Gli altri traducono, male | Essere capito | «Dlong» | Tre rintocchi e un interprete |
| **Lumpi** | Il più giovane, 22 anni. Fa il cattivo ma perde il filo | Fare paura almeno una volta | Si perde sempre, e non lo ammette | Recita il terrore dell'inverno, con qualche vuoto |

I due da fare da vicino con tutta la cura: **Murl e Vroni**.

## La giornata
Nessun orario. Ognuno ha fame, sonno, noia, freddo, voglia di compagnia e stanchezza, che crescono a modo suo. Fa quello che gli pesa di più, tende a finire quello che ha cominciato e si fa tirare dagli altri.

Una giornata uscita dalla prova (cambia ogni volta):
- **Mattina:** si alzano con la luce, uno per volta. Colazione, fuoco, chi si annoia dice «io vado a sciare» e due o tre si alzano con lui.
- **Giorno:** partono dal villaggio verso nord e scendono la **Piste 2b**, da poco sotto la conca fino in fondo. Risalgono con l'impianto e lasciano la pista dove c'è l'imbocco, per tornare a casa sciando. Zack e Ploff al park: salti veri, uno alla volta.
- **Sera:** col buio nessuno parte più. Cena quasi sempre insieme, fuoco, chiacchiere. Vroni e Zack sono gli ultimi a dormire.
- **Notte:** dormono quasi tutti. Zottel ogni tanto si alza perché ha fame.
- **Con la bufera** restano a casa.

**Chi manca.** Se uno tarda, gli altri cominciano a pensarci: prima col buio, col brutto tempo, o se è Lumpi. Uno chiede «quanti siamo?», poi il più adatto brontola, va a prenderlo e tornano insieme. Se nel frattempo sei tu a trovare Lumpi seduto a metà pista, è lì davvero.

## Lo sguardo di un secondo
1. **Un terzo di secondo:** si ferma, ti fissa, le campane tacciono.
2. **Guardi altrove in tempo:** borbotta e lascia stare.
3. **Un secondo:** ti viene incontro camminando. Puoi scappare, e ti urla dietro.
4. **Quando arriva** parla lui, risponde Bomba, poi scegli: scusarti, scherzare, accettare, menarti.
5. **Dopo:** se fai pace o ti batti bene se lo ricorda. Da un certo punto ti saluta e basta.

Regole fisse: sempre uno contro uno, gli altri fanno il tifo. Chi dorme non se ne accorge. Finita con uno, il vicino non ricomincia subito. **Con un bambino, un allievo o un maestro entro 14 metri non comincia niente: fa un inchino.** Se il bambino arriva dopo, si ferma lì.

## Come parlano
161 battute, tutte a botta e risposta, mai su origine o lingua di nessuno. Tre assaggi:

> **Zottel:** Allora perché mi guardi? Uno che guarda o ha da mangiare o vuole menarsi. Le regole sono due, me le sono fatte corte apposta.
> **Bomba:** Guardavo la pelliccia. — **Zottel:** È capra. L'ho lavata. — **Bomba:** Quando? — **Zottel:** Non mi piacciono le domande con la data.

> **Lumpi:** Oggi un signore mi ha chiesto una foto. — **Murl:** E tu hai fatto paura? — **Lumpi:** Ho fatto il pollice. — **Murl:** Il pollice. — **Lumpi:** Però era un pollice cattivo.

> *(Ploff, tre rintocchi)* **Vroni:** Ha detto che lo fissi da un pezzo e che vuole sapere se gli devi dei soldi. — **Bomba:** Tutto questo con tre colpi? — **Vroni:** Il terzo era lungo.

Le altre sono in `src/krampus.js` (`SFIDE`, `FRASI`, `DISCORSI`). L'elenco per audio, con chi parla, a chi, umore e forza, è `diario/battute-krampus-bomba.json`: 431 incisioni, 193 testi, comprese 31 risposte brevi di Bomba a chi gli parla, lo urta o lo insulta (`src/bomba-risposte.js`, prova `prove/bomba-risposte.mjs`, non ancora agganciate al gioco). Si rifà con `node strumenti/battute-krampus.mjs`. **Le voci si incidono solo dopo l'approvazione**, perché poi i testi si congelano.

## Che cosa serve dagli altri
- **rifugi:** `POSTI` = `{ letti[7], fuoco[7], tavolo[7], rampe[{ ingresso, uscita }], partenza, arrivo }`, ognuno `{ x, z, giro }`. Ora sono quelli veri di `src/krampus-posti.js` (212, 1306); la giornata usa porte, sponde dei letti, spalti e rampe.
- **parlato:** sette maschere che facciano capire il carattere da lontano. `k.faccia` (sorriso, rabbia, triste, stupore) e `k.detto` come una Comparsa.
- **gesti:** legge `k.stato` e `k.fase`. Gli arrivano gli eventi `krampus:fissa, viene, faccia, spinge, ruba, rende, rissa, stordito, inchino, saluta, tifo, sfidaPark`; a fine rissa chiama `finita(id, 'tu' | 'lui' | 'niente')`.
- **audio:** `k.campane` falso = silenzio. Evento `krampus:campane` con `n` rintocchi: è la voce di Ploff.
- **gente viva:** nessun doppione. Le sue «intenzioni» sono i gesti di chi è già a una festa; qui si decide dove si va e perché. Da fermi al fuoco i gesti restano i suoi.

## Provato in Node
- `node prove/krampus.mjs [seme]`: tre giorni interi, 13 prove, passate con 4 semi diversi. 0,01 ms a fotogramma.
- `node prove/krampus-sfida.mjs`: 22 prove, con il dialogo vero del gioco e tutte le scelte di tutti e sette.

## Ancora aperto
- Non è agganciato al gioco: niente corpi, villaggio, rissa o voci. Nessuno l'ha visto.
- Dal fondo della pista risalgono «fuori dalla vista», col tempo vero dell'impianto. Farli sedere davvero in seggiovia è un lavoro a parte.
- Oggi l'orologio del gioco si ferma alle 17:12: la notte al villaggio si vede solo quando la notte c'è.

## Da sette a quattordici (29 dicembre 2026)
Fabio ne vuole almeno quattordici. I testi dei primi sette sono rimasti uguali; quelli dei nuovi stanno in `src/krampus-nuovi.js`: 7 sfide, 2 varianti per il gemello rimasto solo, 49 frasi, 22 discorsi.

| Nome | Al villaggio | In pista | Se lo fissi | Come si fa pace |
| --- | --- | --- | --- | --- |
| **Gidi** | costruisce, litiga con Zack | dritto e lento | ti fa reggere un'asse | «Che bell'incastro» |
| **Urschl** | ripara, fa gare con Vroni | veloce, curve lunghe | ti svita gli attacchi (poi te li ridà sempre) | un motore che gira bene |
| **Hias** e **Hois** | scommettono su tutto | sempre in coppia, a specchio | uno comincia la frase, l'altro la finisce a modo suo | giocare con loro |
| **Burga** | suona, traduce Ploff meglio di tutti | serpentine larghe | ti fa tenere il tempo | fare la pausa |
| **Vigil** | racconta il '78 | lento e largo | ti racconta la Coppa del Secchio | «Che neve c'era?» |
| **Nandl** | dipinge, insegue Zottel col pennello | curve strette e saltini | ti fa una riga sulla giacca | capire il disegno |

- **Quanti sono:** `Banda` prende chi le si passa, e mai più dei letti che ci sono in `POSTI`. In gioco entrano solo quelli che hanno già un corpo.
- **Di nuovo nella giornata:** `lavora` (ai posti `POSTI.lavori[id]`) e `giro` (passano a trovare gli altri). In pista si va in due o tre. Quando un posto è affollato la voglia di andarci cala.
- **Strade:** girano attorno a capanne, fuoco e tavola, si scansano, si alzano da tavola all'indietro. Chi passa sciando accanto a uno che si è perso si ferma a prenderlo.
- **Eventi nuovi:** `krampus:asse, asseCade, svita, riavvita, ritmo {n, tu}, balla, bastone, dipinge`; dalla giornata `lavora, visita`.
- **Prove:** `prove/krampus.mjs` (22), `prove/krampus-sfida.mjs` (22). Finché i posti veri sono sette, gli altri sono di prova (`prove/krampus-quattordici.js`).

**Visto in partita (Mac, giro 52573807746), solo Murl e solo da vicino:** lo fissi, viene, parla, compaiono le tre scelte. Lo studio in quel giro non è partito (porta già occupata, corretto). I sette nuovi non li ha ancora visti nessuno: mancano i corpi.

## Dopo il voto della regia sul primo incontro (29 dicembre 2026, da vedere in partita)
- **Chi non parla fa posto** (`Krampus.largo`): si alza e va a 3,3 metri dal punto di mezzo, poi torna. La camera dei dialoghi ora sa chi c'è attorno.
- **Porte:** si passa dal centro; chi viene dopo dà la precedenza (`cede`). Prova nuova `prove/krampus-paese.mjs`: undici case, quattordici Krampus, tutti a letto insieme; il più lento ci mette una quarantina di secondi. Provata con le undici case di fa8a551c (pianta da votare).
- **Peso pezzo per pezzo:** `prove/spigolo-krampus.mjs` separa conti, corpi, pelo, ombre, villaggio e fuoco. La striscia `5-viene-*` e `passi` in `esiti.json` dicono se Murl cammina o salta.
- **Velo scuro sui volti:** è `#dialogo .ombra` in `src/segnavia.css`, chiesto a schermo.
- **Strade fra la gente** (`Banda.attorno`): chi si alza dal fuoco esce dal varco fra due sedie e gira da fuori; prima tirava dritto anche nel fuoco (visto nello studio con Vroni). Prova nuova `prove/krampus-incontro.mjs`: ottantaquattro incontri, mai a meno di 70 cm da chi è seduto.
- **Giro Mac 52581823496:** nello studio seduti, tavola, cammino, salto e sci si vedono; a letto non si vedeva ancora (striscia allungata). In partita non era nato nessun corpo e non si sa perché: la prova ora scrive posti liberi, nascosti e tempo, e aspetta.

## La lite: rabbia, armi, rinforzi (29 dicembre 2026)
`src/krampus-lite.js` e `src/krampus-lite-battute.js`. Rabbia a sei gradi, un'arma a testa, corno che si può interrompere, rinforzi che partono da dove sono davvero, al massimo tre addosso, tregua a parole, villaggio freddo dopo. Con bambini o scuola sci entro 14 m si smette subito.
- **Provata solo in Node, non vista.** `prove/krampus-lite.mjs` gioca venti liti (18 controlli), `prove/krampus-lite-corpi.mjs` controlla che i corpi seguano.
- I colpi con le armi non si vedono ancora: servono gesti e modelli. Al loro posto spintone, vanto e resa.
- I danni a chi gioca e quelli delle armi vere li collega cadute, con `colpito()` e l'evento `krampus:colpo`.
- 289 incisioni nuove, testi **non ancora letti da Fabio**.
- Aperto: in `krampus-guida.mjs vita` resta lo strappo del bacino, 1,16 e 1,22 m/s (gesti).

### Strade, aggancio e pezzi uniti (29 dicembre 2026, sera)
- Uniti pianta stretta di rifugi, modelli delle armi e suoni. La pianta non è ancora votata.
- Strade: mappa degli spigoli e percorso più corto (`sentiero` in `krampus-giornata.js`). Prima 316 percorsi su 4.290 tagliavano una casa, ora nessuno.
- Colpi e reazioni: un solo oggetto `botta`, proposto a sballo (`BOTTA` in `krampus-lite.js`). Aspetta la sua risposta.
- **In partita non ancora visti:** sui Mac la pagina si riapre prima che nascano. Giro con la diagnosi in corso (52605071978), fatto prima della pianta stretta.
- Aperto: con alcuni semi la giornata esce dai limiti (Lumpi o Zottel sfiniti, Zack poco al park, qualcuno mai in pista). `krampus-guida.mjs`: bacino a 0,68 m/s, limite 0,62 (gesti).

## Memoria e montaggio del villaggio (29 dicembre 2026)
- Peso contato fuori dal gioco (`prove/krampus-peso.mjs`): 321 MB in tutto, 210 dopo che `una-copia.js` ha liberato i doppioni. 143 sono elenchi di triangoli, 67 punti. I 1.668 MB del giro 52605071978 c'erano già prima che il villaggio cominciasse.
- In quel giro i corpi non nascevano perché la prova aspettava a 127 m dal fuoco e nascono entro 95. Non era un guasto.
- `monta()`: 3 ms per quadro, si ferma ai passi 'attesa', comincia a 950 m, si smonta (case e corpi) oltre 1300. Un pezzo rotto si scrive in console e la giornata va avanti. Prova: `prove/krampus-smonta.mjs`.
- `neveSu` mancava fra gli import di `krampus-altri.js` dopo l'unione della pianta nuova: due pezzi morivano. Rimesso.
- `prove/spigolo-krampus.mjs` pesa nello stesso posto: senza, col villaggio, coi corpi, smontato.
- Da fare: reazione guidata di sballo (claude/spigolo-rissa 9598de1a) dopo che è su main, col ritocco a `lotta()` in krampus-mosse.js.
- Giro 52618539391, in partita sul Mac: il villaggio si monta (416 quadri, 400 di attesa, 69 s con la prova che va a circa 6 quadri al secondo). Memoria JavaScript nello stesso posto: 1.725 MB senza Krampus, 2.017 col villaggio (villaggio 246 MB nella pagina, 324 sulla scheda, nessuna immagine). Poi la scheda cade, sempre all'avvicinamento; nel giro 52605071978 cadde nello stesso punto senza villaggio montato. Prossimo giro: quattro casi separati (`SOLO=senza|case|corpi`, poi tutto).
- Regola della regia (30 dicembre 2026, «meno prove ripetute»): dopo il giro 52623745543 niente altre partite finché non sono insieme le quattordici maschere votate, il villaggio dei rifugi e il cartello. Poi una sola. Le foto da studio non si rifanno a ogni unione.
- **Visti in partita** (giro Mac 52623745543, 30 dicembre): villaggio, otto corpi al fuoco, Vroni che si alza, gira attorno, parla, scelta. La scheda ha retto in tutti e quattro i casi (senza, case, corpi, tutto). Prima cadeva in un avvicinamento di 9 secondi chiesti in un colpo solo; a pezzi da mezzo secondo no. Sospetto quindi la prova, non è dimostrato.
- Costo sul Mac di prova, in mezzo al villaggio: 114 ms a quadro, di cui 74 dei Krampus (villaggio 32, corpi 11, fuoco 8, conti 3; le parti non si sommano). Va misurato sul PC: il tetto è 2 ms.
- Memoria: villaggio 234 MB nella pagina e 324 sulla scheda, corpi 37 e 95 più circa 484 di immagini. Lasciato il villaggio a metà di un dialogo i corpi restavano: corretto (`congeda`).
- La lite della prova si è fermata alla tregua dopo 8 secondi: chi gioca stava fermo. Prova corretta, da rilanciare solo nella partita unica.
- Da rivedere nelle inquadrature: nella scelta lo zaino copre Vroni; nella tregua chi parla si vede di spalle.
- **Corpi più leggeri** (`src/krampus-sobrio.js`, `prove/krampus-sobrio.mjs`): oltre gli 8-9 m maschera, corna e arnesi sono un pezzo solo per osso, da 23-29 disegni a 5 per corpo; fuori dall'inquadratura niente; ossa a passi per lontani e fuori vista. Visto nello studio (Linux), interi e fusi a confronto: nessuna differenza. I millisecondi sul PC non sono ancora misurati (`prove/krampus-costo.mjs`).
- **Distanza quando si parla** (`src/krampus-distanza.js`): dopo il berretto o lo spintone restavano a 0,6-1,1 m; ora tornano a 1,34 m camminando all'indietro. Solo conti, non visto.
- **Villone del re**: lo fa un agente sul ramo `claude/spigolo-krampus-villone`. Fabio lo vuole metà robaccia e metà lusso rubato. Le due guardie e le loro parole sono da scrivere qui, e vanno all'audio.
- Pelo della tuta ancora «a penne»: chiesto a parlato. Cartello a 3 secondi: chiesto ai rifugi. Tre inquadrature: chieste a schermo.
- **Guardie del villone** (`src/krampus-guardie.js`, `prove/krampus-guardie.mjs`): Hias e Hois, 30 battute. Fabio: «Vanno bene» (30 dicembre). L'audio le sta incidendo. Mancano l'aggancio (posti di guardia, ALT la prima volta, ANCORA le altre, TENDA) quando arriva il villone, e le maschere dei gemelli votate.
- Frasi dette in due nei dialoghi: `Dialogo.passo` passa a chi finisce la frase appena tace la voce di chi l'ha cominciata (puntini in fondo e puntini in testa). Per ANCORA e TENDA, da fare con l'aggancio (chiesto dall'audio): la battuta di Hois parte appena `k.detto` di Hias diventa null, e il messaggio `krampus:dice` di Hias porta `poi: { chi: 'hois', testo }` così la voce è già caricata.
- **30 dicembre, unito main 6aed4667** e le inquadrature vicine di parlato (ddfe3990: zaino e casco non coprono chi parla, chi parla si vede in faccia). Conflitto in `persone-ossa.js` (`_davanti`): tenuta la versione di main, non quella di fb0dcaf0; gesti avvisati. Non visto in partita.
- La «scelta vuota» della foto 10-largo l'aveva creata la prova, spostando chi gioca a discorso aperto. Il difetto vero corretto: chi si allontana oltre 9 m chiude il discorso (`congeda` in `src/krampus-distanza.js`).
- Il ramo `claude/spigolo-scene-camera` NON va preso: aspetta il voto di Fabio.
- **Guardie del villone**: agganciate dall'audio, `claude/spigolo-krampus-guardie` 7e9849e3 (contiene la prima stesura del villone 956de01f). Da unire dopo la misura sul PC e col villone finito; poi `node prove/krampus-guardie-turno.mjs`. Restano: ascolto di `krampus:tenda` verso `G.userData.tenda()`, voto alle maschere di Hias e Hois prima di metterli in PRONTI, prova che chi si allontana chiude anche il discorso delle guardie. Solo conti, mai viste.
- **Pesi**: `FORME.presto` = 0.65 (307dfd0f) buca le ombre di tre case: aspettare la correzione dei rifugi prima di qualunque partita, poi rimettere `PRESTO = FORME.presto` in `prove/krampus-vivi.html`. Rifiniture del villaggio ai rifugi: note comuni `krampus/villaggio-rifiniture.md`.
- **Pelo a ciuffi sottili** (parlato, 3318546d) unito: 9000 ciocche, un po' più larghe. Costo non rimisurato, lo dirà la misura in fila. Visto nello studio da parlato, non in partita. `petto` dei Krampus ora è un verso, come `fronte`: prima era una posizione e la camera non sapeva dove è girato il corpo.
- **Quattordici maschere accese** in PRONTI: Fabio, all'audio, sul foglio `FOGLIO-VOTO-quattordici-c79e8340.jpg`: «le maschere vanno bene». Prima della partita unica guardare la memoria: ogni corpo pesa 37 MB nella pagina e 95 sulla scheda, più le immagini. Il limite `LONTANO.corpi: 7` è scritto ma nessuno lo usa. La misura confronta «tutto» e «sette corpi».
- **Peso misurato sul PC di Fabio** (30 dicembre, studio, Radeon 890M, 1280×800, MISURA=1, quattordici corpi, tre rimedi dei rifugi), ms di scheda villaggio / corpi / insieme: piazza 12,1 / 7,2 / 20,0 · fuoco 11,7 / 7,6 / 20,7 · dall'alto 6,8 / 3,9 / 11,2 · arrivo a 35 m 7,3 / 3,8 / 11,8 · a 90 m 2,6 / 4,3 / 6,7. Il tetto era 2: **NON passa**, niente main. I rimedi tolgono 3,5-5 ms alle case, i pezzi fusi 4-5 ms ai corpi. Un corpo costa quasi uguale a 35 e a 90 m (0,3 ms, 96.000 triangoli): manca una versione da lontano. La vista «spalle» era sbagliata (una porta da vicino): ora si chiama «porta». Dietro un dosso i corpi non si disegnano più (`coperto`, prova `krampus-dosso.mjs`).
- **Tetti nuovi della regia** (al posto dei 2 ms), a 1920×1080 in Ultra, villaggio e quattordici insieme: 12 ms in piazza e al fuoco, 5 a 35-45 m, 1 a 90 m, zero oltre 150 m o fuori vista (la prova segna 0,3, che è il disturbo della misura); in partita 30 fps fermi. Nessuno dei quattordici si toglie. `krampus-costo.mjs` ora misura a 1920×1080 e dice se sta nel tetto. Se non basta, dentro il villaggio si può non disegnare la gente delle piste che non si vede (`coperto` in `krampus-distanza.js`).
- **Gesti delle armi**: ancora nessuno (30 dicembre). Li farà la chat dei gesti in `krampus-mosse.js` dopo cappucci, testata, resa e scherzi; fino ad allora valgono i provvisori di `LITE_GESTI`. Suoi anche `R.casa.guida` in `lotta(dt)` e lo strappo di Urschl a 36,7 s (`krampus-guida.mjs` rossa). `_davanti` in `persone-ossa.js`: tenere sempre quella di main.
- **Figure per distanza** (parlato, d52887a8) unite: 95.000 triangoli fino a 8 m, 18-20.000 fino a 25, 3.900 fino a 60, poi 790, ombra leggera. Dagli 8 m in su le ossa in `portati` sono nascoste: le armi in mano vanno appese altrove o messe nella sagoma. `krampus-sobrio.js` ora tiene solo la palla dell'inquadratura. Da misurare, e da guardare se la nascita dà scatti.

## 30 dicembre: peso, partita di prova e armi in mano
- Peso nello studio a 1920×1080 (93b8c0c4): piazza 10,6 ms, fuoco 13,5, arrivo 5,9, dall'alto 6,0, 90 m 3,3. Tetti della regia in partita: 13, 13, 6, 6, 2; di spalle, coperto o oltre 150 m nessuna chiamata; nessun blocco all'arrivo.
- Prime due partite sul PC: fermate agli 8 minuti col PC pieno (20-24 processori su 24), numeri di velocità annullati. Due blocchi da 20 e 17 secondi ad aspettare la scheda, prima che ci fosse una casa: causa ancora ignota. La prova ora aspetta con fenceSync e scrive il nome dei programmi quando nascono.
- `prove/krampus-compila.mjs`: i quattordici nascono e si compilano tutti, al massimo 14 immagini su 16.
- Scaricamento: public/krampus non parte più all'apertura (regia). Tetto 15 MB sul computer, 5 sul telefono: parlato stringe le maschere. Il villaggio leggero dei rifugi pesa 2,36 MB, non ancora unito.
- Gesti delle armi e del corno (gestualità) uniti e agganciati: `krampus-inmano.js` mette l'oggetto nella mano vera, prova `prove/krampus-inmano.mjs`. NON ancora visti in partita. Le forme le fa un lavoratore (oggetti, c341d9a8): passo più lungo nella pagina 1,3 ms invece di 94.
- Uniti il villaggio leggero (6edad970) e le maschere strette di parlato (19f1200d): public/krampus è 14 MB, tetto 15. `krampus-maschere.js`: prima nascono tutti con la maschera leggera, poi le piene entro 12 m, dal più vicino, due alla volta, mai più di cinque (circa 100 MB l'una sulla scheda); si lasciano oltre 25 m. Sul telefono sempre la leggera. Il prima e dopo delle maschere aspetta il voto della regia.
- **Visto in partita (8ed9cc45, 1280×720):** tutti e quattordici al fuoco, discorso con Zottel, lite con Vroni. Sera, sonno e armi in mano non visti.
- **Il blocco di 125 s** era il programma della gente («persone»), preteso a metà disegno. La guardia c'è, ma riconosce un programma nuovo dal nome, e svelto e intero si chiamano tutti e due «persone»: passato all'intero lo dà per pronto anche dove non è stato preparato. guardia.js e persone-corpo.js sono di fluido-45: detto a loro.
- **I colpi arrivano a chi gioca:** `krampus:colpo` lo sentivano solo suoni e gesti. Ora `addosso()` in krampus-scena.js lo passa a `mondo.lotta.tu.prende` (la rissa di sballo): a piedi reagisce il corpo, sugli sci è una botta che rallenta. Chi è a terra non viene menato. Prova: krampus-addosso. Non ancora visto in partita.
- Il contachilometri fermo a 26 nelle foto era la prova: spegne il ciclo del gioco e il cruscotto resta all'ultimo numero.
- **I pugni e le palle di neve arrivano ai Krampus** (sballo, c80459cc, unito qui). `mondo.krampusVicino(x, z, r)` in krampus-scena.js dice chi è il più vicino in piedi. `src/krampus-botte.js` muove il corpo: punto colpito, spinta, muro che ferma, caduta quando finisce il fiato, si rialza da solo. Chi è a terra non mena. A raffica non si blocca: la sua carica interrompe il dolore. Prova: krampus-botte (pugni veri, corpi veri, in Node). Non ancora visto in partita: lo fa krampus-lite-partita.
- **30 dicembre, su main con difetti noti (deciso da Fabio):** il blocco all'arrivo non è riprovato in partita con la guardia nuova; la lite nei due versi è vista solo nei conti; il villone è visto solo nello studio, e la ringhiera sfondata neanche lì; la maschera piena del re si aggiunge alle cinque di krampus-maschere.js (circa 100 MB in più sulla scheda quando la tenda è aperta).
- **Parata e schivata** (sballo, difesa.js): `mondo.lotta.difesa.stato(x, z)`. Schivato = nessun danno, parato = un quarto (`LITE.parato`). Il corpo di chi gioca riceve il colpo comunque. Prova: krampus-difesa. Limite: la guardia non si alza se il Krampus attacca per primo. Non vista in partita.
- **Il Krampus senza testa del 30/12 era della prova, non del gioco.** La misura «con e senza» di `prove/spigolo-krampus.mjs` faceva un passo con tempo zero: `fisica.js` divide per dt, chi gioca diventa NaN (sparisce anche Bomba) e chi lo guarda perde l'osso della testa per sempre. In gioco dt è almeno un millesimo (`main.js`). Senza quella misura, su 113f64d7c: teste tutte al loro posto e dialogo partito, visto in partita. Regola: nelle prove mai `giro.passo(…, 0)`.
- **Camera del dialogo coi Krampus.** In partita, mentre parlava Murl, la schiena di Ploff copriva il centro. In `inquadrature.js`, se c'è un terzo entro 2,5 metri si provano più posti e costano: una delle due facce coperta, una schiena in mezzo, un corpo a meno di 2 metri dall'obiettivo dentro il quadro. Sul telefono in piedi non cambia niente. Prova coi posti veri della partita: `prove/krampus-camera.mjs`, rossa con la camera di prima. Da vedere in partita.
- Nel dialogo i corpi vicini alla camera restavano al livello da lontano: `corpi()` misura prima che la regia sposti la camera. Ora vale il posto del quadro prima (`occhioVero` in `krampus-distanza.js`). Da vedere in partita, col costo.
- **Lite vista in partita, 30/12** (Vroni contro Bomba a piedi, neve fresca, nessun errore): 5 colpi presi da Bomba, 12 pugni arrivati a Vroni, verghe e corno in mano, alla fine Vroni a terra. Difetto: Bomba affonda nella neve fino al ginocchio e scava un fosso, il Krampus ci sta sopra (il suo suolo è la superficie). Nelle foto il braccio che colpisce non è mai steso: la foto arriva dopo il colpo, il contatto va guardato apposta. Non viste: parata e schivata, lite in più di due.
- **Neve fresca** (`krampus-neve.js`): i Krampus affondano con la stessa regola di chi gioca e scavano le conche entro 16 metri dalla camera; dov'è battuto lasciano le orme della gente. La pianta del battuto del villaggio (`battuto` in `krampus-vita.js`) ora la sa anche il mondo (`M.battuto`): a piedi in piazza Bomba non va più giù. Da vedere in partita.
- `DIFESA=1` con `prove/krampus-lite-partita.mjs`: parata, schivata e lite in tre, con le foto. In fila.
- **Visto in partita sui Mac, 30/12 sera (giro 52860795961):** camera del dialogo, neve fresca, parata, schivata, lite con due Krampus addosso. Le righe qui sopra che dicono «da vedere in partita» su queste cose sono superate. In più:
  - Camera: contano anche le schiene fino a 0,8 metri dietro chi parla; se qualcuno riempie ancora più del 10% del quadro si passa al volto, poi al volto stretto. 13 tagli su 13 puliti. `prove/krampus-camera.mjs` rifà sei scene vere.
  - Chi traduce (Murl per Ploff) se ne andava a tavola a metà discorso passando dentro Bomba: ora resta lì, e se è in cammino si mette di fianco (`resta()` in `krampus.js`). Prova: krampus-sfida.
  - «undefined is not iterable»: mai visto in partita, neanche col tempo zero. Nasceva da un posto senza numero che svuotava le scelte della camera (`inquadrature.js`); ora quel posto si salta. Provato coi conti.
  - Nella neve fonda un piede di Bomba appoggia sul fondo della conca e l'altro è a metà passo: nelle foto sembra inginocchiato, ma è la guardia bassa con la neve al ginocchio.
  - Regola per le prove: `unPasso` ferma l'orologio, e il villaggio si monta a rate di 3 ms. Col tempo fermo la rata non finisce: 330 secondi di blocco. Prima si aspetta `userData.mancano() === 0`.
- **Palle di neve, indoli** (`INDOLE_PALLE` in `krampus-palle.js`): pazienza = quante ne sopporta (in testa una e mezza), tiri = quante ne rende, mira, presto. Lumpi sopporta di più (8) e mira peggio; Murl e Perchta meno di tutti (3) e quasi non sbagliano; Vroni, Zack, Ploff, Gidi, Hias, Hois e Nandl ne rendono due.
