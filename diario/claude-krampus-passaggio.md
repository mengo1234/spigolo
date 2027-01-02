# Krampus: a che punto siamo (31 dicembre 2026, per chi continua online)

**Ramo consegnato:** `claude/lucid-hawking-873xss`, partito da `claude/spigolo-krampus-neve` con dentro main 9fd5c85d4 e `claude/spigolo-krampus-camera`. Su main spinge solo la regia.

## Fatto e visto
Giro intero sui Mac: 52866280220. `bash strumenti/giro-mac.sh krampus-online dopo` rifà tutto (`prove/spigolo-krampus-online.mjs`: re, dialogo, lite, zero).
- **Camera del dialogo, in partita:** 13 tagli, due discorsi, nessun Krampus copre l'inquadratura. Chi parla con Bomba può stare di spalla fino al 45% del quadro: scelta mia, le foto sono buone.
- **Chi traduce resta lì, in partita:** prima Murl se ne andava a metà discorso passando dentro Bomba.
- **Neve fresca, parata, schivata, lite con più Krampus, in partita:** Bomba e il Krampus affondano uguale (38 e 39 cm), restano le conche; un colpo alla volta anche in due o tre.
- **«undefined is not iterable»: escluso.** Mai visto in partita, neanche col tempo zero. La causa possibile (un posto senza numero) è protetta, provata coi conti.
- **Re liscio di notte a 25 metri, nello studio col cielo vero.** In partita, da sotto il balcone, non fotografato.
- **Gigante di paglia:** da dietro non aveva la testa, restavano nell'aria corna e occhi. Ora ha la nuca, vista nello studio e in partita. `public/krampus/lontano.dat` è rifatto: se cambia un pezzo del villaggio, `node prove/krampus-cotto.mjs 0/4 … 3/4` e poi `node strumenti/krampus-lontano.mjs`.

## 1 gennaio 2027: si accorgono di te, e le palle di neve
- **Reazioni a chi si avvicina** (`krampus-accorge.js` decide, `krampus-vicino.js` ha i gesti, `krampus-attrezzi.js` le cose in mano). Ognuno ha la sua indole; il gesto parte solo se ti vede, non si ripete subito, e chi ti ha già visto tante volte si abitua. Visto in partita (giro 53148375646): 11 Krampus, 9 reazioni diverse contando l'urto, guardano nel 72% dei momenti in cui ti vedono da vicino.
- **Ostacoli fuori dal villaggio e neve fonda** (`krampus-intorno.js`): girano attorno, salgono sui mucchi bassi, rallentano nella neve fonda. In partita uno parte con un ostacolo in mezzo e arriva; i mucchi solo nei conti.
- **Palle di neve** (`krampus-palle.js` decide, `krampus-neve-gesti.js` ha i gesti; la palla in volo resta quella di `cubi.js`). Una palla non è una rissa: si scrolla, cerca chi è stato, raccoglie, pigia, tira. Se insisti oltre la sua pazienza diventa lite. Con bambini, allievi o maestri vicini non tira nessuno. In partita, uno in piedi e uno seduto: la rendono e colpiscono Bomba.
- **Chi chiacchiera al fuoco stava in piedi sopra il ceppo o la balla:** difetto vecchio, `sede()` in `krampus-guida.js` faceva sedere solo chi era in `siede`. Prova: krampus-guida, rossa col codice di prima.
- Prove: krampus-accorge, krampus-intorno, krampus-palle, e in partita `krampus-avvicina-partita.mjs`.
- **Non visto in partita:** la palla che fa arrabbiare fino alla lite, i compagni che si uniscono, il rifiuto coi bambini vicini. Solo nei conti.

## Da fare
- **Da misurare sul PC (Radeon):** il dialogo coi corpi vicini, il re a ciocche fino a 45 metri con la criniera più fine, il fuoco (15,5 ms contro 13, misura vecchia e sporca).
- Chi cammina dentro il quadro dopo il taglio non fa cambiare la camera: il posto si sceglie una volta sola.
- Sui Mac la scheda ogni tanto si perde e il gioco si riapre da solo: due volte in nove giri, sempre nella prova `zero`.
- Guardie: ramo `claude/spigolo-krampus-guardie` 7e9849e3 da unire e agganciare a `krampus:tenda`. Per ora non si entra nel villone. Cabina, trono e tappeto della scala sono approvati: non toccarli.

## Regole che contano
- I testi dei Krampus e della storia sono fermi: una riga cambiata va detta prima ad audio, perché ogni battuta ha la sua voce incisa. Ploff non parla.
- Mai contro bambini, scuola sci e maestri: vale `protetto()`. Maschere e nomi inventati, niente immagini o modelli scaricati.
- Nelle prove mai `giro.passo(…, 0)`.
- Dire sempre se una cosa è vista in partita, vista nello studio o solo provata coi conti. Foto a Fabio, parole semplici.

## Il momento del colpo (1 gennaio 2027)
- Prova nuova `prove/krampus-contatto.mjs`: quando la lite dice «preso», mano o arma stanno davvero addosso? Prima, con chi cammina, 0 pugni su 6 toccavano (35-45 cm d'aria). Ora 394 colpi su 395, da fermi e a passeggio, con mani e cinque armi.
- Cause: lo spintone aspettava di arrivare a 88 cm prima di muoversi, e intanto il colpo contava; si caricava col corpo ancora seduto o girato di fianco; l'affondo era uguale a ogni distanza; con chi cammina si fermava 40 cm prima.
- Ora: `affonda()` in `krampus-mosse.js` regola il passo su dove sei e su quanto corri; `k.lite.corpo` (krampus-guida.js) dice alle regole dove sta il corpo vero; `tocca` in `krampus-lite.js` è la portata vera di ogni arma. Chi si scosta in tempo non viene preso. A passeggio i Krampus sono più pericolosi di prima.
- A piedi il gioco lascia `tu.v` a zero: nelle liti vale `corre` (krampus-lite.js), la velocità misurata sui passi veri. Prima la tregua partiva anche se camminavi.
- Con fionda o fucile, da un passo, spingono con le mani (`q.mani`). Visto il difetto in partita (Lumpi a 80 cm); la correzione è provata solo nei conti.
- Chi riceve una botta mentre prende l'arma la riprende prima di colpire (`k.lite.corpo.arma`). Visto il difetto in partita (Ploff, mazza ancora alla cintura, 44 cm d'aria); la correzione è provata solo nei conti.
- Visto in partita: spintoni, forcone e mazza addosso a Bomba fermo; spintone di Hois e due mazzate di Ploff addosso a Bomba che cammina (giri 53155631259, 53158078359, 53160693405).
- Visto in partita (giro 53162686855): con Bomba fermo Vroni restava lì a guardare, due cariche in 45 secondi. Si fermava a 40 cm dal suo posto, e da 1,3-1,5 m le mani non arrivano. Ora chi ha il turno si ferma più vicino; `krampus-contatto.mjs` lo controlla da otto distanze con sette armi.
- Chi era sul filo di un muro poteva attraversare tutta la capanna: ora ne esce (`esci` in krampus-lite.js). Zero passaggi in 100 liti con dadi diversi.
- Visto in partita (giro 53166524869): bastava passeggiare a 1,1 m/s e nessuno ti colpiva più, restavano 2-3 m indietro finché la lite si spegneva. Frenavano per fermarsi dov'eri. Ora chi ha il turno mira dove sarai (`avanti` in krampus-lite.js) e ti viene dietro anche mentre carica (`affonda` in krampus-mosse.js). A 1,5 m/s ti prendono, a 3,5 scappi: la difficoltà è da sentire giocando.
- Il forcone da fermo mancava 2 o 3 volte su 5: l'ultimo ordine di cammino girava il corpo altrove. Corretto.
- Giro 53168922269: la pala di Perchta vista addosso a Bomba fermo, 5 su 5. Inseguimento a chi cammina e forcone corretto: provati nei conti, non ancora visti in partita.
- Giro 53170219692: l'inseguimento visto in partita. Bomba cammina a 1,1 m/s nella neve, Vroni gli sta dietro e lo prende 6 volte su 6. Resta qualche vuoto di dieci secondi in cui lo perde e lo ritrova. Rossa solo perché i Krampus caricati erano 7 e non 8.
- «In fila» misurato su 160 liti: 10% del tempo dove c'è un gruppo, quasi tutto in chi scappa all'indietro sparando. Provato a dare a chi aspetta il varco più libero: non migliorava, buttato. Uno addosso all'altro: 0,1%.
- Muri, zero passaggi in 480 liti con dadi diversi: chi si ferma mezzo dentro la tavola ne esce anche mentre uno ti parla; davanti a un palo gli girano attorno invece di corrergli contro; i compagni non ti spingono più dentro un muro (`solido`, `esci`, `fondo`, `larghi`). Solo nei conti.
- Nel villone non si entra (tende chiuse), quindi lì la lite non può finire.
- Giro 53174527061: passa, 8 colpi su 8, 6 su 6 con Bomba che cammina. Nuvola 53174658287 verde.
- Chi insegue ti perdeva per qualche secondo quando aveva attorno cinque o sei curiosi fermi: per scansarli deviava di 40-50 gradi (giro 53176141690). Ora in una lite si fa largo (`foga` in `scansa`, krampus-giornata.js): nei conti, con la folla sulla strada, i secondi persi scendono da 73 a 47. Provato e buttato: far andare i curiosi dietro alla lite, finivano fra i piedi.
- Giro 53179324899: passa, 7 colpi su 8 toccano (6 su 6 camminando), nessuna caduta. Un giro prima (53178000384) Bomba era finito a terra dopo un secondo senza essere toccato: causa non trovata, ora la prova la scrive.
- In due ti camminavano accanto girati di lato senza caricare (nei conti 17-22 secondi su 30). Ora chi ha il turno ed è a un passo cammina di fianco guardandoti (`fianco` in krampus-lite.js, `fianco: true` in `Mosse.vai`): meno di 2 secondi su 30. Giro 53181753556: un Krampus solo, 10 cariche e 10 colpi in 45 secondi (9 toccano), sempre girato verso Bomba; in due non ancora visto in partita.
- Difetti che restano: nella mischia si accalcano e si coprono a vicenda; coi colpi di mazza da vicino Ploff sta molto chino. Non misurata la catena. Non visti in partita: verghe, pala, slittino, catena, fucile.

## Cadi o salti davanti a loro (1 gennaio 2027)
- Prima, se cadevi con gli sci in mezzo al villaggio o atterravi da un salto, nessuno faceva una piega. Ora `krampus-pubblico.js` decide e `krampus-vicino.js` ha i gesti: `smorfia`, `sganascia`, `applaude`, `porge`.
- Regole: dopo una botta forte nessuno ride finche non ti rialzi; le risate durano finche sei per terra; uno solo viene a porgerti la mano, e si ferma se ti rialzi da solo; al quarto salto di fila si sono abituati; coi bambini vicini nessuno ride di te; dopo una lite nessuno ti aiuta.
- Prova nei conti: `prove/krampus-pubblico.mjs`. In partita: `prove/krampus-pubblico-partita.mjs` (pezzo `pubblico` del giro krampus-online).
- Visto in partita (Mac, giro 53188199706, codice f138154e8): botta 4 smorfie e poi 4 risate solo da rialzato; cadutella 4 risate e uno che parte ad aiutare; salto di 1,8 s: 3 applausi, 3 menti. Nuvola 53188366163 tutta verde.
- Quel giro Mac resta ROSSO in un punto: «almeno sei Krampus» all'inizio, erano 4 coi corpi pronti dopo 520 s (Mac lento); nelle scene dopo erano 5, 6 e 7. Soglia non toccata.
- Difetti aperti: la mano porta a te che sei ancora per terra non e mai stata vista in partita (al giro 53184522562 e arrivato mentre Bomba si rialzava; dopo ho accelerato il passo); la piega grande della risata vista solo nello studio; manata sulla coscia alzata, non rivista da vicino; suoni non sentiti; costo sulla Radeon da misurare sul PC.

## Te ne vai dal villaggio (1 gennaio 2027)
- Quando arrivi ti notavano, quando te ne andavi niente. Ora decide `krampus-congedo.js`, gesto `saluta` in `krampus-vicino.js` (mano in alto, o due dita al corno).
- Regole: solo se sei rimasto almeno 12 secondi e te ne vai davvero; da nessuno a tre, chi e da lui; uno comincia e gli altri gli vanno dietro; se torni indietro smettono; se ti fermi e ti volti uno ti risponde una volta; dopo una lite nessuno saluta e al massimo un duro ti manda via, mai coi bambini vicini.
- Prova nei conti `prove/krampus-congedo.mjs`. In partita: scena «congedo» di `prove/krampus-pubblico-partita.mjs`, col dado fermo per avere le foto.
- Visto in partita (Mac 53190856520, codice 150571ec0): Ploff saluta, Lumpi gli va dietro un secondo dopo, Bomba si volta e Ploff risponde. Nuvola 53191013050 verde. La mano passava davanti alla faccia: portata piu in fuori dopo quel giro, prova rossa col codice di prima; il ritocco non e ancora stato rivisto in foto.
- Il giro Mac resta rosso nello stesso punto: 4 Krampus coi corpi pronti invece di 6 dopo 520 s.
- Nello stesso giro si vede Murl che tira su Bomba: chiuso il difetto «mano porta mai vista in partita».

## Di notte e nella bufera (1 gennaio 2027)
- Prima ti vedevano a 15 metri anche al buio. Ora la vista dipende dalla luce (`SCURO` in `krampus-accorge.js`): circa 6 metri di notte, 8 nella bufera, di piu se stai alla luce del falo. Di notte sentono un po' meglio, nella bufera peggio. Di giorno non cambia niente.
- Chi sente passi e non vede chi e: gesto `scruta` (mano sopra gli occhi). Quando ti riconosce la mano scende e ti fa un cenno.
- La lampada frontale si accende solo nelle missioni di notte: niente reazione alla luce negli occhi, non si vedrebbe quasi mai.
- Primo giro in partita (Mac 53195031298): nessuno scrutava camminando, ti sentivano solo da 4 metri; e la mano finiva sulla bocca. Corretti tutti e due, prove rosse col codice di prima.
- Prova nei conti `prove/krampus-buio.mjs`; in partita scena «notte» di `prove/krampus-pubblico-partita.mjs`.
- Visto in partita (Mac 53197807473 tutto verde, codice 8ba124987): Vroni sente Bomba, mette la mano sulla fronte, lo riconosce e alza il mento. Nuvola 53198054578 verde. Nella bufera non visto in partita.
- Nella scena Gidi ha un'asse in spalla: lavorava, e la prova lo ha spostato di forza. Non e un difetto del gioco.

## Ti fermi al fuoco con loro (1 gennaio 2027)
- Nuovo `krampus-falo.js`, gesti `posto` e `scansati` in `krampus-vicino.js`, tutti e due da seduti.
- Se resti fermo qualche secondo nel giro delle sedute, uno solo si stringe e batte la mano accanto a se. A volte nessuno; dopo una lite mai.
- Se ti pianti fra uno seduto e le fiamme, lui si sporge e ti fa segno di spostarti. Se ti levi subito non dice niente. Dopo due volte puo mandarti via; coi bambini vicini lo chiede per piacere.
- Bomba non puo ancora sedersi: l'invito per ora e solo un gesto.
- Prova nei conti `prove/krampus-falo.mjs`; in partita scena «fuoco» di `prove/krampus-pubblico-partita.mjs`, col dado fermo.
- Visto in partita (Mac 53201019743, codice 7d08f0b8c): Murl si sporge e fa segno a Bomba di levarsi, si legge bene. Perchta invita, ma la foto la prende di spalle: il gesto per intero si e visto solo nello studio. Nuvola 53201250253 verde. Il giro Mac e rosso solo sulla condizione iniziale (5 corpi pronti invece di 6 dopo 520 s).
- Correzione alla settima consegna (notte): nella bufera non scrutava mai nessuno (0 su 20 nei conti), perche li si sente pochissimo. Ora chi si muove si intravede un po' oltre la vista (`sagoma` in `SCURO`): 20 su 20. Visto in partita (Mac 53203926550, codice 513869116): nella bufera scrutano Vroni e Ploff, di notte Zack. Nuvola 53204147673 verde. Mac rosso solo sulla condizione iniziale (5 corpi pronti invece di 6).
- Ritmo dei gesti se resti fermo con loro: prima 28 al minuto appena arrivi e 0 dopo un minuto (statue). Ora 15,6 nei primi 20 secondi, 9,8 fino al minuto, 7,3 fino a due, 2,5 fino a quattro. Misurato nei conti (`prove/krampus-falo.mjs`, rossa col codice di prima); in partita da vedere.
- Il ritmo nuovo aveva un effetto cattivo, visto dal Mac (53207735781): di notte non ha scrutato nessuno. La pausa lunga valeva anche per chi sente arrivare qualcuno. Ora lo scrutare aspetta solo il turno normale: nei conti 60 visite su 60, prima 50.
- Visto in partita (Mac 53210658000, codice a4342c760): di notte scrutano Murl e Zottel, nella bufera Vroni, Perchta e Lumpi; al fuoco 8 gesti invece di 13. Nuvola 53210925923 verde. Mac rosso solo sulla condizione iniziale (5 corpi pronti invece di 6).

## Bomba si siede al fuoco con loro (1 gennaio 2027)
- Nuovo `krampus-siediti.js`. Davanti a una seduta vuota il tasto degli attacchi dice «Siediti»; da seduti «Alzati», o basta muovere la levetta. Usa solo gli agganci della camminata (`offri`, `porta`, `sopra`, `regia`): `a-piedi.js` non e toccato.
- Da seduto: gomiti sulle ginocchia, ogni tanto le mani verso le fiamme, la testa segue la camera. Chi siede accanto fa un cenno.
- Ogni seduta ha un padrone. Se torna si ferma a due metri e la rivuole; dopo due volte ci resta male e va a mangiare, senza rissa. Con bambini vicini, o da amico, la lascia.
- Chi ti invita (`posto`) sceglie prima chi ha davvero una seduta libera accanto, e la batte da quella parte.
- Nei conti `prove/krampus-siediti.mjs` (16 prove, camminata vera); in partita `prove/krampus-siediti-partita.mjs`.
- Visto in partita (Mac 53214035943, codice 16f0f8cae, tutto verde; nuvola 53214305213 verde): ci arriva, si siede sul ceppo senza entrarci, si scalda, Murl torna e rivuole il posto due volte, a 1,8 m. Le foto «dalla camera del gioco» da seduto di quel giro erano sbagliate (era la camera della prova): da rivedere.
- Dopo quel giro: i polsi pendevano, ora i palmi guardano le fiamme (`palmi`). Da vedere in partita.
- Mac 53215823497 (7b3454d68) tutto verde, nuvola 53216077923 verde: i palmi guardano le fiamme, visto in partita. Trovato li: chi arriva girato restava con la camera dall'altra parte del fuoco. Ora mentre ci si siede la camera viene piano alle spalle (`occhi`), e se la muove chi gioca comanda lui. Da vedere in partita.
- Visto in partita (Mac 53217929367, codice 88b726b69, tutto verde; nuvola 53217583823 verde): la camera viene alle spalle, Murl protesta due volte e rinuncia, Bomba si rialza. Il giro prima, sullo stesso codice (Mac 53217340254), e rosso: `CONTEXT_LOST_WEBGL` a meta prova, poi foto nere e mondo fermo. Una volta su due con questo codice, mai nei sei giri precedenti. Causa non trovata: da tenere d'occhio.

## Un'arma in mano fra i Krampus (`krampus-armato.js`)
- Prima reagivano solo allo sparo. Ora vedono l'arma vera in mano (sparaneve e lanciavernice no: sono giochi) e sentono la canna addosso.
- In mano: uno solo ti dice col palmo di abbassarla (`giu`); se resti, un altro te lo ripete una volta. La metti via: cenno di chi l'aveva chiesto.
- Puntata: chi ha paura (`PAURA`) alza le mani (`mani`) finche miri; Murl, Zottel, Perchta e Urschl no, braccia incrociate e poi `giu`. Chi sta dietro esce dalla linea e torna dopo. Chi e di spalle o dietro un muro non lo sa. La canna in cielo o nella neve non conta.
- Da sola non fa partire la lite (rabbia al massimo 2). Lo sparo resta di `krampus-lite.js`. Coi bambini vicini solo `mani` e `giu`.
- Prove: `prove/krampus-armato.mjs` (20), in partita `prove/krampus-armato-partita.mjs`, pose `armato_*` nello studio.
- Mac 53221498931 (b41c37881), rosso su un punto: nessuno diceva di abbassarla, perche quando non miri il fucile torna subito sulla schiena e contavo solo la mano. Visto in partita: Lumpi alza le mani, Hias esce dalla linea, Murl incrocia le braccia. Poi corretti: conta anche l'arma in spalla; il palmo sta fuori dal fianco (sul pelo non si vedeva). Da rivedere.
- Mac 53223204720 (73f2539f2), rosso su un punto; nuvola 53223467031 verde. Visto in partita: Lumpi con tutte e due le mani su, si legge subito anche dalla camera del gioco. Murl pero non arrivava a dire di abbassarla: la mira tremava sul vicino seduto e lui ricominciava da capo. Ora riprende (`riprende`). Il palmo di Murl non ancora visto: la foto lo prendeva dietro uno seduto.
- Mac 53224410728 (f2b760401) tutto verde, 13 foto; nuvola 53224664257 verde. Visto in partita: il palmo di Murl si legge anche dalla camera del gioco, braccia incrociate e poi `giu`, Lumpi con le mani su, Hias fuori dalla linea, niente lite. Difetti: mirando accanto al fuoco il corno di uno seduto puo finire davanti alla camera; l'arma nascosta bene non e distinta da quella in spalla.

## Curiosano gli sci lasciati nella neve (`krampus-curiosa.js`)
- Lasci sci o tavola vicino a loro e ti allontani di almeno 4,5 m: dopo un po' uno ci va (chi: `NASO`), ci gira attorno senza pestarli, si china e li guarda da una punta all'altra (`sbircia`), a volte da un colpetto con le dita (`tocca`) e lo sci vero si sposta di poco (`toccaSci` in `krampus-scena.js`).
- Se torni se ne accorge: i duri restano a braccia conserte, gli altri «prego» o un sussulto, poi se ne va. Se te li riprendi lascia perdere. Al massimo due volte, mai lo stesso due volte di fila. Non li porta mai via.
- Niente dopo una lite, mentre punti un'arma, o dietro un muro. Coi bambini vicini nessuno fa il duro.
- Prove: `prove/krampus-curiosa.mjs` (15), in partita `prove/krampus-curiosa-partita.mjs`, pose `curiosa_*` nello studio. Vista in partita (giro Mac 53228546625): va, guarda, tocca, e se torni se ne accorge. Il colpetto allora spostava 8 mm, non si vedeva: rinforzato, ora 7,5 cm (giro Mac 53229852676, tutto verde).
- Difetto non mio (`sci-lasciati.js`): nel villaggio gli sci posati sono quasi sepolti nella neve, spuntano solo gli attacchi.

## Freni accanto a loro e li riempi di neve (`krampus-spruzzo.js`)
- `getto(d)` dice la neve che stai buttando: dove va, quanta, fin dove (di traverso in avanti, in curva verso l'esterno; meno sul ghiaccio). Chi è sotto la prende davvero: il pelo si imbianca ciocca per ciocca dalla parte da cui arriva (`uNeve` in `krampus-corpo.js`, `imbianca` e `sciogli` in `krampus-scena.js`; nessuna immagine in più), e se ne va scrollandosi. Foto nello studio: `ANGOLO=swiftshader CHROME=… node prove/krampus-corpo.mjs cartella hias neve`, gira anche senza scheda video.
- Poca: se la spolvera. Tanta: se la scrolla, cerca chi è stato e spesso la rende con una palla (`krampus-palle.js`); uno ride o batte le mani.
- Frenare non fa mai scoppiare una lite: arrivato al limite della pazienza sta a braccia conserte. Coi bambini vicini o dopo una lite nessuno la rende.
- Prove: `prove/krampus-spruzzo.mjs` (16), in partita `prove/krampus-spruzzo-partita.mjs` (giro Mac 53237300244, verde): gambe bianche, si scrolla, torna pulito, tira la palla; uno applaude.
- Oltre i 25 metri si imbianca anche la versione semplice (`unita(neve)` in `krampus-corpo.js`, stessi `uNeve` e `uNeveG` del pelo). Vista nel gioco con la camera vicina (giro Mac 53242191350, `neve-lontano-semplice`); dalla distanza vera non si è visto nessuno, coperti da Bomba o dal dosso.
- La camminata nella neve fonda è vista in partita (`neve-cammina`): parte con le gambe pulite, affonda 49 cm, gambe a 0,68.
- Visto passando: un bidone col fuoco accanto alle case sembra staccato da terra di qualche centimetro (`neve-lontano`).

## Nevica sui Krampus (`krampus-imbianca.js`)
- Quando nevica la neve si posa su testa e spalle (un paio di minuti per coprirsi), nella neve fonda si imbiancano le gambe fin dove affondano. Al fuoco e in casa si scioglie. È `uNeveG` in `krampus-corpo.js`, nessuna immagine in più.
- Chi ne ha troppa si scrolla (`scrollata`), la neve vola, e spesso chi è accanto lo imita. Niente durante liti e dialoghi.
- Prove: `prove/krampus-imbianca.mjs` (11), in partita `prove/krampus-imbianca-partita.mjs`, studio `krampus-corpo.mjs … neve`. Vista in partita (giro Mac 53239667709, verde): si scrolla Hias, lo imitano Murl, Vroni e Zack.

## Ti vengono dietro (`krampus-dietro.js`)
- A piedi, passi accanto a uno in piedi e cammini via: a volte ti segue quatto (gesto `quatto`), dietro e di lato così non copre la visuale. Ti fermi, si ferma; ti volti, si tira su e guarda altrove; gli vai incontro, sobbalza o ride. Poi torna al suo posto.
- Mai Murl, mai sugli sci, con un'arma in mano, dopo una lite o coi bambini vicino. Chi non ne ha voglia lascia perdere per 20-50 secondi, chi l'ha fatto per 45-120.
- Prove: `prove/krampus-dietro.mjs` (12), in partita `prove/krampus-dietro-partita.mjs`. Vista in partita (giro Mac 53249133730, verde), anche dalla camera di gioco: sta 1,7 metri dietro e 1,3-1,6 a destra, perché la camera è a 3,7 metri e più indietro non si vedrebbe.
- La testa da dietro (`krampus-corpo.js`): in cima i capelli facevano un ponte e sotto si vedeva il cielo (Hias soprattutto). Ora lì stanno più coricati e la cotenna sale fino a loro; stretta ai lati, se no spunta alle tempie. Controllato nello studio (`krampus-corpo.mjs … busto`) e visto in partita su Hias (giro Mac 53250788567, `dietro-gioco`): ne resta un puntino.

## Ti sbarrano la strada (`krampus-sbarra.js`)
- A piedi, cammini verso di loro: ogni tanto due si mettono davanti a te, spalla a spalla, a braccia conserte. Calcolano dove riescono ad arrivare prima di te. Provi di lato e si spostano con te (fino a 1,3 metri); aspetti, e uno dà di gomito all'altro e si aprono; vai dritto, e si aprono subito; cambi strada, e ridono.
- Non è una lite: non toccano e non spingono. Mai sugli sci, con un'arma in mano, dopo una lite, coi bambini vicino (16 metri) o a un amico. Poi pausa di 90-200 secondi.
- Quando la strada si apre, per 14 secondi si scostano anche gli altri (`sbarra.aperta`): prima uno dietro restava in mezzo.
- Chi ti lascia passare (`krampus-accorge.js`, vale sempre, non solo qui) ora fa un passo di fianco guardandoti e, nella neve fonda, parte prima. Prima si girava, poi con un compagno accanto gli cedeva la precedenza e restava in mezzo: 48 urti su 56 nei conti, ora 0.
- Il passo di lato passa da `krampus-guida.js` (`k.passetto`), le braccia restano conserte mentre si spostano (`tieni`).
- Prove: `prove/krampus-sbarra.mjs` (18), in partita `prove/krampus-sbarra-partita.mjs`. Vista in partita: giro Mac 53262146107 (nove foto), nuvola 53262363993. Difetto: dalla camera di gioco le braccia conserte si leggono poco, pelo scuro su pelo scuro.

## Ti fanno il verso (`krampus-verso.js`)
- A piedi, fermo davanti a loro: salti due o più volte, o stai accovacciato un secondo, e uno ti imita. Salta quante volte hai saltato tu (a volte una di più), dopo che hai finito; sta giù finché stai giù tu. Ogni tanto si aggiunge un compare. Poi si stufa, o smetti tu, e la chiude con una risata. Il capo non lo fa mai.
- Gesti `saltello` e `accuccia` in `krampus-vicino.js`. Il salto stacca davvero i piedi (`c.aria`, `B.su`); interrotto in aria, quel salto lo finisce.
- `krampus-scena.js` passa `tu.volo` e `tu.basso`: prima i Krampus non sapevano né che salti a piedi né che ti accovacci.
- Visto in partita una prima volta (giro Mac 53264279928, verde). Poi: salto più alto (26 cm, prima 16: nella neve fonda i piedi non uscivano dalla buca), neve che schizza allo stacco e all'atterraggio (`zompo` in `krampus-scena.js`), e di solito comincia uno che Bomba non copre alla camera (`coperto`).
- Prove: `prove/krampus-verso.mjs` (14), `prove/krampus-mosse.mjs saltello`, in partita `prove/krampus-verso-partita.mjs`. Gesti visti nello studio (`verso_salta`, `verso_giu`); in partita giro Mac 53266249806 (otto foto), nuvola 53266466567. Difetto: la neve che schizza nelle foto non si vede.

## Entri in casa loro

- `src/krampus-casa.js` (`CASA`, `GELOSO`, classe `Casa`, fasi va/guarda/scosta/fuori): chi ci abita se ne accorge, viene alla porta, resta fuori e ti indica l'uscita; agli amici, e coi bambini vicino, fa segno di accomodarsi. Esci e si scosta. Non entra, non ti chiude dentro, non è una lite. Se dorme non si alza.
- In `krampus.js` casa, sbarra, dietro e verso passano da un solo elenco: una alla volta.
- Trovato dalla prova: si dava per uscito appena mettevi il naso fuori, e vi sfioravate (0,37 m). Ora conta averlo superato.
- Visto in partita (giro Mac 53269673314, verde). Mancava una cosa: chi rovista dà le spalle alla porta e non sapeva che il padrone era lì. Ora, se la camera non lo inquadra (`visto`), scuote i campanacci (gesto `scampana`, al massimo tre volte) e smette appena ti volti. Mai tre volte di fila lo stesso gesto.
- Neve del salto («ti fanno il verso»): aggiunto uno sbuffo, ma nelle foto non si vede ancora: gli schizzi salgono solo 14 centimetri.
- Prove: `prove/krampus-casa.mjs` (16), `prove/krampus-casa-partita.mjs`; in partita giro Mac 53272050967 (dieci foto, 20 rintocchi contati), nuvola 53272292623. Il saluto finale che non ripete l'ultimo gesto è dopo quel giro: provato solo senza grafica.
- Difetti: se ti volti restando in mezzo alla porta, Bomba lo copre alla camera; il suono non l'ha ascoltato nessuno.

## Arrivi forte e saltano via

- `src/krampus-schiva.js` (`SCHIVA`, classe `Schiva`): conta dove stai andando. Sopra i 5 m/s, se la tua strada passa a meno di un metro, si butta di lato; chi ha paura subito, il capo all'ultimo. Poi si volta e dice la sua coi gesti, il vicino a volte ride. Se non c'è posto sussulta e basta.
- Chi frena in tempo non li fa saltare (`ferma`): se no lo spruzzo di neve (`krampus-spruzzo.js`) non prendeva più nessuno. Trovato dalla nuvola, 53275617943.
- Gesto `balzo` in `krampus-vicino.js` (stessi tempi: stacca .12, vola .40). In volo il corpo lo porta il gesto e la giornata lo segue (`k.balzo` in `krampus-guida.js`); `vola: true` è il segno dei gesti che possono stare in aria.
- Neve dei salti rifatta: gli schizzi salivano 14 centimetri, ora arrivano al ginocchio.
- Visto in partita (giro Mac 53275354180): il salto e la neve si vedono, Bomba passa a 1,7 m. Rosse due prove: se ti fermavi accanto a lui senza superarlo non diceva più niente; corretto.
- Giro Mac 53278300097 verde, spruzzo compreso; nuvola 53278533235 verde. Dalle foto: Hias e Murl atterravano nello stesso punto. Ora chi salta guarda dove atterrerà l'altro (`giu`); visto in partita, giro Mac 53280586469: uno per parte, 1,88 m fra loro.
- Costo nei conti: 0,066 ms a quadro contro 0,048 di main (`krampus-sfida.mjs`): da misurare sul PC.
- Prove: `prove/krampus-schiva.mjs` (17), `prove/krampus-schiva-partita.mjs`.

## Salti in pista con loro accanto
- `src/krampus-insalto.js`: ti seguono con gli occhi in volo; atterri in piedi e, al massimo in due, reagiscono: braccia al cielo per un gran salto (oltre 2 s: quello normale in discesa ne dura 1,5-1,9), testa che fa no per uno piccolo, o saltano anche loro e poi ti indicano. Nessun gesto nuovo. Mai salti coi bambini vicino, nemmeno i saltelli di Nandl.
- Giro Mac 53307294390 (`prove/krampus-insalto-partita.mjs`, porta 5494): esulta, salta e il cenno quando ti rialzi visti. Corretti dopo: reagivano a 18 m di distanza e ogni saltello contava come un gran salto. Giro Mac 53309564363 verde: visti corretti, e anche la testa che fa no.
- Prove: `prove/krampus-insalto.mjs` (14).

## Cadi in pista mentre uno di loro scende
- `src/krampus-caduto.js` (chi decide), gesti `mano` e `ridi` in `krampus-gara-posa.js`. Gancio della gara con `k.gara.segue` e `k.gara.caduto`.
- Chi è ad almeno la sua frenata di distanza si ferma accanto a te e si gira. Ti rispetta: mano tesa. Ce l'ha con te: ride. Gli altri dipende dal carattere. Al massimo in due, uno per parte. Chi è troppo vicino ti gira al largo.
- Una caduta dura pochi secondi: se ti sei già rialzato ma sei lì, arriva lo stesso.
- Giro Mac 53298818790 (`prove/krampus-caduto-partita.mjs`, porta 5493) rosso: Vroni si ferma e tende la mano, ma dentro un cubo regalo che la copre (scena spostata); Zack non riusciva a frenare (ora frena di più). Trovato anche: oltre 110 m da Bomba i Krampus non giravano al largo dai bambini, ora entro 500 m.
- Giro Mac 53303048986: la mano tesa e la risata viste in partita, bambini a 12 m. La prova finiva prima che se ne andassero (Bomba restava giù 25 secondi: era la prova, che col `trattieni` congela la caduta; nel gioco dura 4-8 s).
- Giro Mac 53304766740 verde. Non visto in partita: il cenno quando ti rialzi.
- Prove: `prove/krampus-caduto.mjs` (10).

## Uno di loro si è perso in pista
- `src/krampus-smarrito.js` (chi decide), gesti `cerca`, `niente`, `cenno`, `aspetta`, `grazie` in `krampus-gara-posa.js`. Usa il gancio della gara: `k.gara.segue = true`.
- Chi si perde (succedeva già, ma restava fermo e basta) sta di traverso e cerca la strada. Arrivi: fa finta di niente. Ti fermi lì accanto: ci pensa e ti viene dietro nelle tue tracce, si ferma se ti fermi. Dopo 260 m sa dov'è, ringrazia, +1 rispetto. Se lo semini si perde di nuovo.
- Giro Mac 53291441319 (`prove/krampus-smarrito-partita.mjs`, porta 5492): cerca, finge, segue e aspetta visti in partita. Ringraziava alle spalle di Bomba, non si vedeva: adesso affianca e si mette un po' avanti, visto nel giro Mac 53294509797 (verde). Difetto: di spalle la mano sul petto non si legge, serve un gesto più alto.
- Prove: `prove/krampus-smarrito.mjs` (12).

## Ti fanno la gara in pista

Prima chi sciava non ti vedeva: era escluso da ogni reazione, e se lo guardavi si piantava in mezzo alla pista per litigare.
- `src/krampus-gara.js` decide: ti nota, ti guarda, ci sta o scuote la testa (dipende da quanto gli piace sciare). In gara conta quanto correte davvero: ha un fiato che si consuma oltre il suo passo e torna quando molla, ti aspetta se resti indietro, si volta a cercarti.
- Finisce se ti fermi, se cadi, se uno stacca l'altro o se finisce la sua discesa. Se lo batti dopo almeno 200 metri ti porta rispetto (+1).
- `src/krampus-gara-posa.js`: accucciato, lo sguardo dietro la spalla, otto gesti fatti sciando. Strisce dello studio: `gara_*`.
- Chiunque di loro scii ti gira al largo (`scansa`, in `krampus-giornata.js`). Bambini, allievi e maestri: la gara va in tregua (si tira su, rallenta) e riprende quando sono passati; chi scia, in gara o no, ci passa ad almeno tre metri e se non c'è posto frena (`k.scudo`, `cedi` di `bambini-salvi.js`). Prima ci passava attraverso.
- Giro Mac 53283277434: la prima parte si vede bene, poi la gara finiva per sempre al primo bambino vicino. Corretti anche gli sci che affondavano in velocità, e ora lasciano la scia nella neve (`scie.js`).
- Giro Mac 53285431598: sguardo, sfida, scia e braccia alzate visti in partita; dai bambini veri è passato a 6 m. Corretti dopo: il fiato non finiva mai e non lo si superava, la striscia larga in frenata, e si fermava troppo lontano.
- Giro Mac 53287286685: frenata, scia e fermata a posto; il sorpasso arrivava solo dopo 15 secondi, fiato accorciato. Girano al largo anche dagli sciatori adulti.
- 2 gennaio, dal giudizio di Codex (sfida 4, accelerazione 4): sfida rifatta con il braccio steso verso di te, alto, poi a valle; spinte con braccia e busto quando prende velocità (`k.gara.spinge`); accucciato più basso. Coi bambini in pista fa segno di andare piano, e poi o ti risfida o chiude con un no. Giro Mac 53313305640: viste in partita sfida, mani che dicono piano, risfida e accucciata; rosso per due cose, corrette dopo: fra Bomba e un altro sciatore gli veniva addosso (0,98 m), e un altro gesto poteva coprire le spinte (spinta non vista in partita).
- Giro Mac 53289078772 verde: visti anche il sorpasso, il pugno di rabbia e quello in aria. Con gli adulti minimo 2,3 m, coi bambini 2,4 m nel giro prima.
- Prove: `prove/krampus-gara.mjs` (17, sulla pista vera), `prove/krampus-gara-partita.mjs`. In partita ancora da vedere.

## Chiusura del 2 gennaio (tutti fermi, lo chiede Fabio)
- **Finito e unito per il 13°:** gara in pista, Krampus smarrito, cadi in pista, salti in pista (4686087c5).
- **Ultimo pezzo in mano:** sfida e accelerazione rifatte, pausa coi bambini, Krampus che non viene addosso a Bomba per scansare un altro sciatore. Conti verdi (`prove/krampus-gara.mjs`, 23); il primo giro Mac 53313305640 era rosso, quello di verifica 53316688877 (versione 0baecd759) è ancora rosso, per una cosa sola: **NON FINITO**.
  - Visto in partita: sfida col braccio steso, mani che dicono piano, risfida, accucciata. Distanza minima da Bomba 2,44 m (prima 0,98), dagli altri sciatori 2,43, dai bambini 6,43.
  - Non va: le spinte per accelerare (`k.gara.spinge`). Con Bomba da 9 a 13 m/s non partono entro i 600 quadri che la prova aspetta: Zack arriva a 13,3 m/s già accucciato. Ipotesi, non verificata: prende velocità così piano che la differenza richiesta (`G.v - k.v > 1` in `krampus-gara.js`) non si crea quasi mai. Nei conti partono solo perché Bomba scatta da 7 a 15. Senza spinte resta l'accucciata, niente di rotto.
  - Da rifare quando si riprende: far partire le spinte in partita, poi un giro Mac. La nuvola è verde su 1287a8a2e, non rifatta sull'ultima versione (38 prove locali verdi).
- **Non fatto, resta fermo:** mano tesa e testa che fa no poco leggibili da lontano; risata dopo la botta, scrollata di gruppo e gomitata (voti 4-5 di Codex in `diario/codex-movimenti.md`); un Krampus può fermarsi dentro un cubo regalo; suoni mai ascoltati; costi da misurare sul PC; sciatori che non evitano i Krampus fermi (`cervello.js`, segnalato).
