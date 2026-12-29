# Codex · Spigolo, voci, mondo e animazioni

Ramo `codex/voci`. Copia isolata in ambiente Linux. Il giro di riferimento è partito da cedfc97, separato dal ramo su cui entrano gli aggiornamenti di main. Su main sono arrivati anche gli atterraggi di Claude e gli urti di f02a4af. Ho mantenuto entrambi.

## Primo ascolto

- `strumenti/censimento-voci.mjs` genera `diario/battute.tsv` dal gioco, incluse FRASI, indicazioni di lato, richieste dinamiche e fumetti. Per aggiornarlo usare `node strumenti/censimento-voci.mjs > diario/battute.tsv`. Le parentesi graffe indicano parti determinate in partita. Le righe di copione e quelle di montaggio non sono un conteggio di frasi uniche.
- Provini sulle medesime dieci frasi con Piper Paola, Kokoro Nicola e Supertonic 3 M3. Paola tronca alcune finali, Nicola è piatto sugli avvisi, M3 rende meglio pause e domande. Fra i preset Supertonic ho scelto M1 per le correzioni. Sussurri ed esclamazioni hanno ancora un tono letto. Crediti, fonti ed esclusioni in `CREDITI_AUDIO.md`.
- `public/voci`, `src/battute-incise.json`, `prove/testi-voce.json` contengono la prima sessione di 36 indicazioni in 4 versioni e 16 scambi tra sciatori e ospiti. File Opus e AAC, 24 kHz mono. `src/incisioni.js` usa il contesto audio degli sci. `src/voce.js` ordina le richieste, interrompe i dialoghi per le correzioni e conserva la riserva del dispositivo. `src/schlager.js` conserva il battito e abbassa l'uscita sotto la voce.
- `src/voci-vicine.js` si appoggia a persone presenti in pista e in terrazza. Posizione stereo, filtro e intonazione cambiano in movimento. `vite.config.js` scrive la cache offline con un solo formato per dispositivo. La decodifica delle conversazioni avviene in zona.
- `prove/ascolto.html` per confrontare vecchio e nuovo. Controlli automatici in `prove/voci.mjs` e `prove/ascolto.mjs`.

A casa: in `src/main.js` agganci audio, attribuzione nella riga delle fonti già esistente e formato del service worker. Nessuna modifica a index, stile o livelli grafici. Il selettore del timbro agisce sulla voce di riserva.

A persone: le voci vicine leggono le posizioni degli adulti, senza modificare gli attori. Per le labbra serve poter passare un'apertura normalizzata alla mascella di chi parla. Tengo liberi volti e ossa finché sono in lavorazione.

A mani-bar: non ho modificato locanda, oste e bancone. Mantengo separate le chiacchiere dei clienti dai turni di dialogo.

## Da verificare prima della pubblicazione

La sintesi di sistema è ancora necessaria per le parti di copione senza file. Da completare cast, scene, montaggio dei numeri, spazialità e sincronizzazione labiale. Su PC controllare intelligibilità durante la festa e passaggio di fronte a gruppi diversi. Sul Pixel 10 Pro XL provare avvio a freddo, ritorno dalla sospensione, prima correzione in fotocamera e discesa in modalità aereo dopo il riempimento della cache. Il browser Linux senza voce italiana non sostituisce queste prove.

Il giro iniziale ha prodotto 19 scatti e una registrazione del mixer. Le immagini del fuoripista, della pattuglia, dell'arresto e del menu non mostrano bene le azioni e vanno ripetute. In Chromium qui manca una voce italiana del sistema. Il registro delle chiamate permette di individuare fra le altre le battute di Toni, i saluti al banco e le distanze per il rifugio. Il collaudo con Chromium ha decodificato i 176 tagli in entrambi i formati e confermato il primo attacco dal buffer sul contesto degli sci (20,3 MiB di correzioni a 24 kHz). `prove/voci-offline.mjs` controlla la logica della cache generata dopo la build, con richieste simulate.

## Comandi, partenza, ultime forze

Altre 133 incisioni includono le lodi udite in discesa, il comando di frenata, destra e sinistra, la partenza, lo zaino, i lupi e 60 distanze. Gli avvisi uniscono due frasi sull'orologio Web Audio. Il numero e l'unità si sentono nella stessa presa. Fuori dall'intervallo 50 m–5 km rimane la voce di riserva. Rifatte le finali troncate e il valore 850. Le esclamazioni di gara e la paura dei lupi richiedono ancora lavoro di recitazione.

Il nuovo `strumenti/incidi-voci.py` ricostruisce i pacchetti da `prove/testi-voce.json` con modello locale e ffmpeg. In `src/incisioni.js` restano pronte le correzioni e al massimo quattro pacchetti di passaggio. `src/voci-vicine.js` ammette di nuovo chi ha finito una battuta anche se il suo timer è diventato negativo. `prove/ascolto.html` ora permette di provare le distanze. `prove/voci.mjs` controlla anche tempi, interruzione di una sequenza e limite della memoria. `prove/voci-offline.mjs` controlla entrambe le preferenze di formato del service worker costruito. La batteria di gioco sul primo commit usa Chromium Linux con rendering software e attese più lunghe per il caricamento.

## Toni e sincronizzazione

50 battute di Toni dal primo incontro ai finali, compresi i richiami via radio. Le sue frasi di storia restano fedeli alle scelte e ai sottotitoli già scritti. Le voci a distanza usano il filtro radio in `src/acustica-voci.js`. In primo piano arrivano riflessioni laterali di valle. `src/labbra-voce.js` legge l'ampiezza su una breve finestra della registrazione e la combina con la posizione nella frase. Le lettere continuano a definire la forma delle labbra. Nessuna elaborazione della fotocamera e nessun microfono. Il test di `prove/voci.mjs` controlla apertura, pausa e distacco. Manca l'ispezione dei primi piani durante una partita.

A persone: aggancio limitato a `src/regia.js` e `src/attori.js` per il singolo oggetto detto della comparsa. Ho controllato il file di attori nel ramo dei lupi, identico a main. Restano il preriscaldamento dei materiali, le espressioni e le vocali di Claude. Nessuna modifica a volti, ossa o corpi.

## Il banco

A mani-bar: `src/voci-banco.js` usa il posto già scelto da Bancone, letto tramite `dentro()` in `src/main.js`. Su 22bfb8a l'indice dell'oste è sempre 1, con aspetto da cameriera. Lì si alternano le tre voci femminili in base al rifugio. Quando arriva il banco con `oste.parla` le cinque voci seguono l'ordine di CHI, cameriera, cameriere, cameriera, tirolese, cameriera. Ho verificato la corrispondenza sul ramo del banco. Non ho cambiato oste, locanda, movimenti o bancone. La temporizzazione di `oste.parla` andrà collegata all'audio effettivo dopo l'unione.

Le frasi d'ingresso e uscita hanno quattro varianti per persona. Il pacchetto del rifugio si prepara entro 24 metri. Il menu e i piatti usano le chiavi originali di locanda e dispensa. Riflessioni brevi della stanza, senza ritardo sul segnale diretto. Verificare che in partita i tempi di presa del piatto e del bicchiere lascino finire le battute e che l'uscita dal menu non spezzi il saluto. Alcune frasi del personale più lento suonano ancora lette.

Il primo gruppo del banco comprende 130 battute in cinque pacchetti per formato, 26 per persona. Con il maestro, gli scambi ambientali e Toni sono 489 tagli in totale. In pista e terrazza `src/voci-vicine.js` assegna domanda e risposta secondo i timbri di entrambe le comparse. `prove/voci.mjs` controlla il banco precedente, l'ordine del nuovo banco, i dialoghi dei gruppi e gli ospiti spaventati.

## Radio, missioni, brindisi

A persone: intatti carabinieri e gente in pista. La radio di `src/voci-eventi.js` risponde ai fatti ricercato, arresto e brindisi del mondo vivo. Il nuovo evento manette parte in `src/armi-suoni.js` insieme allo scatto già sincronizzato con il fumetto. `src/main.js` si limita a collegare gli ascoltatori all'unica voce. Sono ancora da doppiare i singoli fumetti durante l'inseguimento.

Greta, Egon e il maresciallo Cardamone hanno un timbro costante per le missioni. In `prove/ascolto.html` ci sono anche la radio e gli incontri. Le proteste di chi viene urtato usano la richiesta vocale già presente in avventura. Da verificare con un inseguimento vero, soprattutto quando un avviso urgente interrompe la pattuglia. Prova fiato su 5865f7f completata con 92 controlli superati, a schermo mobile simulato.

## Lezioni e missioni dopo l'unione con 2a2b8a8

A casa: in `src/main.js` convivono la nuova regia di Cinema, il vento, il gesto di attivazione del suono e gli agganci alle voci. In `src/voce.js` il controllo dei testi vuoti resta prima della coda. Verificato il credito nella schermata di partenza.
A mani-bar: il banco con cinque persone è ora su main. Verificato che la tabella delle voci corrisponda ai posti di Bancone.
A persone: preparati altri dodici scambi nei due ambienti, anche in tedesco, tenendo conto dei due interlocutori presenti.

743 tagli fra pista, terrazza, maestro, banco, radio e missioni. In `prove/testi-voce.json` e `public/voci` arrivano Luis, Milo, Fumagalli e Rudi, i primi passi, la calibrazione e le nove lezioni. `strumenti/incidi-voci.py` varia leggermente la velocità di tre timbri. Ascoltate le prese e rifatto anche il primo saluto di Milo. Restano alcuni accenti poco locali e passaggi troppo scanditi. Da provare sul Pixel la chiarezza della guida durante la calibrazione e la rapidità di risposta a freddo.

Superate build, prove voci e cache offline. Pagina di ascolto senza rete controllata a 412 × 915 in Chromium. Su 5865f7f le sette risalite intere passano, le quattordici brevi restano fuori misura per scatti o durata. Ripetere sul ramo aggiornato, che ha cambiato salita e scena. Ancora da pubblicare.

## Bocca e voce al banco

A mani-bar: dopo il passaggio su main ho collegato `Locanda.dici` e `Oste.parla` alla stessa battuta di `src/voce.js`. In `src/oste.js` restano il sorriso, i gesti, il servizio e il movimento stimato quando non si usa la traccia. Durante il caricamento il personaggio aspetta, nelle pause chiude la bocca e si ferma se la battuta viene interrotta. `prove/voci.mjs` usa le due classi reali e un segnale a tratti silenzioso. Da vedere da vicino nei cinque rifugi e sul Pixel quanto il ritardo degli altoparlanti cambia l'impressione di sincronia.

## Sfide, pattuglie, bordo pista e scuola

A in-giro: `sfide.js` e `sfide-gente.js` restano intatti. `src/voce.js` riconosce le parole di C.detto durante la sfida e ne usa l'orologio. I sei rivali hanno ciascuno un timbro. Per i passanti che accettano c'è una doppia lettura, scelta secondo chi è in scena. Aggiunti i detti al censimento.
A persone: in `src/gente-pista.js` la creazione del fumetto invia il fatto fumetto. Alla scadenza il tempo poteva diventare negativo e bloccare i successivi. In `src/corpi-pista.js` le labbra leggono l'audio, con il gesto precedente in assenza della traccia. Nessuna modifica alle collisioni, alla scuola o alle regole sui bersagli.

`src/voci-vicine.js` usa il punto in cui si trova la persona, sceglie una risposta fra gli allievi vicini all'istruttore e lascia spazio agli ordini durante la caccia. Gli ordini duplicati da altri eventi restano esclusi. Prese rifatte per sillabe tronche, interiezioni e parole straniere. Il totale sale a 879 tagli. I timbri dei bambini sono preset rielaborati e l'età di alcuni adulti si distingue ancora poco. Sul Pixel provare la prima richiesta del file vicino alla scuola e la posizione delle voci in cuffia.

Passano build, voci, cache offline e pagina di ascolto senza rete a 412 × 915. Su 5865f7f avventura esce con codice 0 ma indica zero tempo in aria sui cinque trampolini, da ricontrollare con la grafica accelerata. Manca ancora la verifica della versione da pubblicare.

## Seconda correzione, lode, speaker

Il maestro ha quattro modi di aiutare e quattro di riconoscere il progresso per ciascuna delle undici correzioni di `DIFETTI`. La voce dello speaker segue medaglia, risultato e comandi senza supporre una posizione in classifica. `src/voce.js` aspetta la riattivazione audio al primo tocco. Aggiornati copione, indice, censimento, pagina d'ascolto e crediti. Su 994 battute passano build, voci, cache, decodifica integrale Opus e AAC in Chrome, pagina in HTTP e senza rete, avvio di una correzione a caldo con il vero Suono. RAM audio fissa misurata 36,6 MiB, da ridurre separando le chiamate di partenza. Lo speaker è ancora troppo pacato in alcune premiazioni. Verificare su Pixel avvio e ripresa dopo il blocco dello schermo.

La prova comandi su 5865f7f è stata interrotta. I cinque contesti simultanei della prova su un solo Chrome, insieme alle incisioni, hanno portato l'uso complessivo vicino al limite di RAM. Eseguire i casi pad, tocco, tasti, menu, corpo uno per volta sulla versione aggiornata.

## Pagella e memoria

In `src/voce.js` la pagella combina il voto intero da zero a cento con il consiglio adatto. Il numero di secondi tenuti è pronunciato nella frase, anche al singolare. Se si arrotonda a venti prima del traguardo reale il maestro dice «quasi venti». Ascoltate le prese e rifatti otto e cinquantacinque. Aggiornati indice, copione, crediti, file audio, censimento e prove. I punti variabili della gara sono un altro caso, ancora aperto.

`conto` e `podio` ora sono pacchetti separati. In Chrome, a 24 kHz, la memoria dei file precaricati è scesa da 36,6 a 33,2 MiB. `prove/ascolto.mjs` ha decodificato in entrambi i formati tutti i 1.130 tagli e verificato l'attacco a caldo. `prove/voci.mjs` controlla 3.535 coppie di voto e commento. Da verificare sul Pixel la naturalezza della pausa fra i due pezzi, soprattutto a volume basso.

## Incontri in pista

A in-giro: in `src/regia.js` passo alla voce l'identità di chi sta parlando. Le battute sono associate alle chiavi del copione attuale, senza alterare scelte o condizioni. Restano leggibili i sottotitoli italiani delle risposte tedesche.
A persone: in `src/attori.js` le vocali seguono le parole effettivamente pronunciate, anche quando il testo a schermo è una traduzione. Restano intatti i gesti e il movimento di riserva.

Primi due interpreti, Luca e Marta, 68 prese ciascuno, 14 rifatte dopo l'ascolto. Aggiornati `src/voce.js`, `src/labbra-voce.js`, `strumenti/incidi-voci.py`, indice, copione, crediti e prove. Nella pagina di ascolto si cambia persona tenendo ferma la battuta. Restano quattro interpreti, gli incontri con quantità variabili e l'intensità emotiva delle proteste. Sul telefono controllare la corrispondenza tra le labbra e il suono al primo incontro con la cache vuota.

## Samuel, Otto e le terrazze

Samuel e Otto aggiungono altre 136 prese agli incontri. Sei nuove letture per Samuel e sette per Otto, compreso il brindisi a chi stira la neve. Per le frasi composte `src/incisioni.js` comunica a `src/labbra-voce.js` il momento di partenza di ogni pezzo. In `src/voce.js` e `prove/voci.mjs` la bocca segue la traccia corrente e si richiude durante la pausa.

A persone: in `src/persone.js` il valore di apertura della mandibola segue il volume del campione solo quando la persona sta davvero parlando. Gli altri movimenti restano quelli di Persone.
A in-giro: in `src/voci-vicine.js` leggo anche i tavoli dei rifugi senza palco da `festa.persone.gruppi`. Uno sciatore isolato più vicino non nasconde le coppie dietro di lui. Gli ospiti addormentati sono esclusi. La conversazione si interrompe se il gruppo si spaventa.

Prova menu su 3fc7b91 superata, inclusi tavola, pad e scuola sci. La nuova prova in `prove/ascolto.mjs` copre anche il passaggio italiano-tedesco con la Regia del gioco. Restano da verificare la versione completa dal vivo, i tempi di prima decodifica sul Pixel e la resa delle consonanti fra le voci e il rumore di fondo.

Sui 1.402 tagli passano `npx vite build`, le prove delle voci e della cache nei due formati. Ho eseguito anche il blocco Regia della prova nel Chrome già aperto, con i moduli del ramo riuniti mediante Vite e le richieste audio servite dai file locali. Primo tentativo senza traccia attiva al controllo, secondo riuscito con 19 file Opus, comprese le due tracce corrette di Marta. Da riprovare con cache fredda via HTTP e sul telefono. Non considero chiusa la verifica del primo avvio.

## Sei incontri e misure

A in-giro: in `src/incontri.js` salvo i valori che hanno fatto scattare l'incontro, così rallentare per parlare non cambia il numero. La prova porta la velocità da 66 a 24 e confronta la traccia caricata con la battuta effettiva. Invariati i pesi, le scelte e i premi.

Aggiunti Nives e Jonas, 36 battute di sfida e i primi 254 tagli delle misure per Luca e Marta. Copione, indice, crediti e pagina di ascolto aggiornati insieme alle prove. In `src/voce.js` il caricamento comincia negli ultimi 52 metri, solo per l'apertura prevista. In `src/misure-voci.js` numero e unità sono una singola presa. Dopo la ventesima caduta la voce dice più di venti e il sottotitolo conserva il totale. Altre quattro voci da montare per i valori variabili. Sul telefono controllare il primo incontro dopo la partenza e il ritmo delle due parti.

Passano 246 casi numerici da `TIPI`, tutti i 48 controlli della storia, build, cache e pagina di ascolto senza rete con 1.828 registrazioni. Su 3fc7b91 i casi pad e tasti hanno superato le prove in sequenza dopo menu.

## Numeri dei sei passanti

Aggiunte 508 prese per Samuel, Otto, Nives e Jonas fra `public/voci`, copione, indice, censimento e crediti. Tutti e sei ora seguono l'angolo, la velocità e le cadute. Le voci più rapide perdevano alcune consonanti finali. Nuove prese con l'attacco più lungo, fra cui «Andavi a» per Jonas. Restano alcuni accenti poco locali. Il totale arriva a 2.336 tagli, 69 minuti e 36 secondi. I pacchetti sono 170 per formato, caricati per scena salvo quelli fissi del maestro e del conto alla rovescia.

Passano 738 combinazioni numeriche, build e cache nei due formati. Sul ramo a 3fc7b91 passano anche i casi tocco e corpo dei comandi e tutte le 21 risalite. Sul Pixel provare la prima discesa in assenza di rete dopo il completamento della cache e verificare memoria e latenza dopo diversi incontri.

## Richiami in volo, pericoli e premi

Su main 2a2b8a8 aggiunte 152 prese. Ora sono 2.488, 73 minuti e 53 secondi in 180 pacchetti per formato. Aggiornati indice, copione, crediti e pagina di ascolto. Il censimento include anche le cause di caduta aggiunte da tavola e rifugi e i 15 titoli effettivamente annunciati. In caso di ripetizione o lavoretto lo speaker varia fra quattro battute.

A casa: in `src/main.js` passo alla voce i secondi al ciglio, dalla distanza già calcolata per `trick.passo`. Nessun cambio alla fisica, alla lettura del corpo o ai comandi.

In `src/voce.js` i richiami delle 11 figure durano da 0,625 a 1,485 secondi e vengono scelti dopo la decodifica. Se nessuna variante finisce in tempo resta la figura. L’attesa per il caricamento scade dopo 220 ms. Solo con il corpo o in dimostrazione si conserva in memoria il pacchetto dei gesti dell’attrezzo attivo. I pericoli passano davanti alle altre voci. Registrate anche le cadute, le vie segrete, i gradi e la spiegazione degli oggetti.

Passano 28 gruppi di prove voci, build e cache Opus e AAC. Su 3fc7b91 la prova avventura non rileva i due scontri nel tempo di parete disponibile e non vede il volo su cinque rampe con la grafica software. La simulazione di salti passa su tutte le 31 rampe a 120, 60, 30 e 20 fotogrammi al secondo. Resta la verifica degli scontri a tempo simulato. Sul Pixel provare i richiami con la fotocamera e con le cuffie Bluetooth, che aggiungono ritardo. Alcuni annunci di fine missione hanno ancora una cadenza troppo uniforme.

## Consegna audio richiesta prima del giro 3D

Il giocatore ha chiesto di pubblicare il doppiaggio raggiunto e proseguire col 3D. Si ferma qui la produzione delle voci. 2.675 registrazioni, 80 minuti e 15 secondi, 196 pacchetti per formato. Nella pagina di ascolto ci sono quattro scelte rapide e le altre scene raggruppate per argomento. I dieci annunci delle piste precedono il conto alla rovescia.

A in-giro: in `src/regia.js` anche la radio passa l'identità di chi parla a `src/voce.js`. Lo stesso personaggio conserva la voce nelle riprese di missione. Per Luca, Marta e Samuel anche nei nove lavoretti, comprese le chiamate dalla pista. `strumenti/incidi-voci.py` aggiorna i testi mostrati insieme alle prese.

Passano 29 gruppi in `prove/voci.mjs`, build e cache nei due formati. Confermati i 48 controlli della storia e i conti degli urti. La pagina `prove/ascolto.html` ha il confronto con la voce del dispositivo. Su 1ba5c21 il controllo HTTP delle scene è passato ma la decodifica completa ha superato i 180 secondi concessi dal protocollo del browser. Esteso il tempo concesso alla prova. Su 3fc7b91 il controllo fiato non ha trovato pronto l'oste entro un minuto, con entrambe le scene di prova aperte sullo stesso browser software. Da riprovare al banco.

Restano la sintesi di riserva per alcune battute, tra cui il totale punti e i lavoretti degli altri tre passanti, alcune inflessioni poco naturali, e i suoni e le musiche già presenti nel gioco. Sul Pixel reale verificare avvio, occupazione della cache, fluidità con la fotocamera e voce di chi parla fuori campo. I provini non selezionati restano fuori dal pacchetto pubblico.

### Verifiche finali delle voci su 01be338 con main 2a2b8a8

Build riuscita, resta l'avviso sulle dimensioni del JavaScript. Ascolto in Chromium riuscito per tutte le 2.675 battute nei due formati, comprese le prove di interruzione e la pagina autonoma senza rete. Superate salite e le prove comandi per menu, tastiera, tocco e corpo simulato.

Resta da riprovare con accelerazione grafica. In avventura il tempo reale non è bastato a raggiungere i due sciatori. In partita nuova a 60 passi al secondo i due contatti danno l'esito atteso a 1,70 e a 11 m/s. Una ripetizione dopo la gara ha fatto cadere anche lo sciatore lento. In fiato superati 89 controlli su 92. L'oste non era pronto entro 60 s. Nella verifica aggiuntiva caricamento in 102 s e riusciti tutti e tre i controlli al banco. Con il pad 13 su 14, angolo della telecamera negativo e ritorno a zero riuscito. In isolamento il passaggio da +π a −π spiega un valore negativo anche girando a destra, ritorno riuscito da 361 orientamenti. Non è stato registrato l'angolo di partenza del tutorial in quella corsa. Nessuna modifica alla fisica o ai comandi in questa consegna.

## Studio 3D dopo la consegna voci

Integrato main b1155d9 e la consegna 7347df3 di Claude per lo yeti e la guida. Il censimento include componenti, varianti e impronte del paese. 84 oggetti e accessori hanno tre viste ciascuno, con posa e dimensioni riproducibili in `prove/cose-3d.mjs`. Verifiche degli ingombri in `prove/cose-misure.mjs`. Prima serie di foto reali consultate in `diario/codex-riferimenti.md`.

A oggetti: la tavola giochi.jpg era vecchia. Corretto il diario usando il confronto di b60fae4. In `prove/oggetti.mjs` la distanza per i dettagli di gettoni, cubi e pedane viene dal punto della ripresa. Prima, anche a 40 m il gettone appariva a 4,24 m dal giocatore simulato e la pedana a 0 m.
A rifugi: i confronti 3352c28 precedono le ultime modifiche a muri, neve e terrazze. Tenuti come archivio senza voto fino alle nuove riprese.

## NPC e oggetti vicini · base 751bbc1

Esteso il censimento di modelli, parti e varianti in `strumenti/censimento-3d.mjs` e aperto `diario/codex-animazioni.md`. Foto della partita su b1155d9 per gettone del mondo aperto, cubo, stella e pedana. I tre gettoni del gioco sono modelli diversi.

A persone: in `persone.js`, `movimenti.js` e `corpi-pista.js` ho collegato i gesti del selfie in coppia, taglio, morso, sorso, servizio, ballo e appoggio dei bastoni. In `persone-ossa.js` la normalizzazione delle rotazioni della catena di braccia e gambe evita che la presa si sposti col tempo. Nessun filtro aggiunto al tracciamento del giocatore.
A persone: in `persone-cose.js` ho collegato posate, telefono e scarponi vicini. Da lontano restano le forme originali. `strumenti/scarponi-posati.mjs` usa lo stampo Cresta per il modello in `public/attrezzi`. La versione leggera non richiede questo file.
A rifugi: in `festa.js` gli scarponi posati seguono la distanza dalla camera come i caschi. In `figuranti.js` i passeggeri seguono il sedile reale anche dove gira prima del capolinea.
A oggetti: in `veicoli.js` si condividono i quattro posti della cabina con la banchina. In `folla.js` lo stesso operaio che prepara la folla monta le camminate per le persone che viaggiano nella cabina.

Otto prove Node superate e build riuscita. In Chromium, confronti in `prove/fogli/codex-npc-*.jpg` e `codex-foglio-*.jpg` tramite `prove/gesti-npc.mjs`, `prove/imbarco-studio.mjs` e `prove/cose-3d.mjs`. Ancora da rifinire il cambio di carico alla salita, il portasci, il boccone e il pollice sul telefono. Sul Pixel provare i passeggeri, la latenza durante il caricamento delle persone e il passaggio da lontano a vicino nelle feste affollate.

## Attrezzatura posata e in movimento

A persone: in `persone-cose.js` faccio entrare solo avvicinandosi gli sci con gli attacchi, i bastoncini con laccio e rotella e le mani vuote dei guanti. In `folla.js` li preparo con lo stesso operaio degli sciatori. In `foto-ricordo.js` ho riunito i due bersagli dello sguardo per non annullare il movimento degli occhi quando il compagno abbassa il telefono.
A rifugi: `terrazza.js` usa le lunghezze degli sci e la quota delle code sul terreno. `festa.js` e `follie.js` riconoscono gli oggetti vicini, anche lo sci del brindisi e la slitta in movimento. `sci-fermi.js` fornisce colori e disegni alle due distanze.
A oggetti: in `rastrelliera-vicina.js` riuso gli stampi degli attacchi e delle aste della partita senza alterare le maglie condivise. `guanti-posati.js` usa le mani già caricate, `accessori-vicini.js` ricostruisce slitta, cuffie e sci da brindisi.

`appoggio-rastrelliera.js` segue il pendio e lascia libero lo spazio fra le coppie. `sci-spalla.js` accompagna gli sci dalla spalla agli scarponi e di ritorno nel salto dal tetto. Prove Node superate con `rastrelliera`, `salto-tetto`, `accessori-vicini`, `guanti-posati`, `cose-misure` e `foto-ricordo`. Le 108 misure degli appoggi su pendii di prova arrivano a 3 mm di distanza dalla neve. I piedi del personaggio e gli sci coincidono sui due lati a 20, 30, 60 e 120 Hz. Resta da controllare la presa delle dita nella rotazione.

Confronti in `prove/fogli/codex-bastoncini0-guanti0.jpg`, `codex-slitta-guanti1.jpg`, `codex-sci-cuffie.jpg` e `codex-sci0-tavola0.jpg`. Con `DETTAGLIO=1` lo studio `prove/cose-3d.mjs` mira ai particolari. Sul Pixel provare l'avvicinamento veloce a una rastrelliera piena e il passaggio dentro e fuori dalla festa, soprattutto la prima volta.

## Montagna, mezzi e vita sulle piste

- Ho riunito i cambiamenti di `codex/natura-3d`, `codex/attrezzatura-3d` e `codex/pista-3d` con i rami che sono già entrati in `main` per gli animali, i volti e i mezzi. Le schede [bosco](codex-natura.md), [pista](codex-pista.md), [mezzi](codex-mezzi.md), [animali](codex-animali.md) e [volti](codex-personaggi.md) indicano file, immagini e limiti. In `strumenti/censimento-3d.mjs` ho collegato anche le nuove parti e i modelli delle palle di neve di Claude.
- A oggetti: la prova della stella conserva lo smalto e la grafica del gettone di Racines. I bordi neri trovati sul PC di prova erano sull'atlante bianco dei pezzi senza grafica. Vedere il [confronto in WebGL](../prove/fogli/codex-pista.jpg).
- A persone: il cambio di sci in spalla riguarda i personaggi sul tetto. Le nuove pieghe e la camminata in lavorazione restano sul ramo di Claude. Il ritocco dei volti è già in main.
- A mondo: conservati il vento e gli effetti di neve appena entrati in main. I rami sottili degli alberi restano da controllare durante la discesa su Pixel. La simulazione di avventura può ora eseguire le stesse manovre anche a passo fisso con `PASSO_FISSO=1`. Il percorso normale resta in tempo reale. Senza GPU la finestra di 2,5 s per uno scontro è scaduta prima che i due sciatori si toccassero, sia a 1,6 che a 11 m/s.

## Montagna e personaggi, ramo codex/montagna-3d

Le versioni di partenza e le note per ogni file sono nelle schede seguenti. La revisione unisce il lavoro delle singole officine con quello già consegnato su `main`. Il [catalogo 3D](codex-3d.md) comprende anche parti costruite da codice e varianti. Il [catalogo delle animazioni](codex-animazioni.md) distingue le riprese già esaminate dalle pose ancora da valutare. Nei confronti a coppie il prima è a sinistra.

A persone: in `src/persone.js` convivono il campo di vento locale di Claude e il passo dei [lanci di neve](codex-neve-npc.md). Ho rigenerato il taglio dei vestiti con le pieghe aggiornate in `4797ca1`. I [gesti in pista](codex-follapista.md) si appoggiano alle ossa dei figuranti, senza filtrare il comando del giocatore. Vedere anche [salita e portasci](codex-imbarco.md), [boccone sulla forchetta](codex-boccone.md) e [copricapi](codex-berretti.md).

A mani-bar: i dettagli delle [tute](codex-tute.md) restano sulla stessa maglia dell'atleta. La lettura della scritta sul dorso usa le derivate prima di ritagliare il rettangolo. Sul PC software la vecchia lettura poteva annerire anche la parte sul petto. Conservati gli attacchi, le deformazioni e il carico dei cinque [zaini](codex-zaini.md), provati in 150 vestizioni. Le schede [caschi e lenti](codex-caschi.md) e [scarponi](codex-scarponi.md) coprono gli incastri delle varianti.

A rifugi: ho mantenuto gli identificatori di mappa e i salvataggi. I [nomi e i marchi](codex-identita-rifugi.md) si leggono sulle [facciate](codex-rifugi.md), sui cartelli e nelle indicazioni di gioco. Le scritte e i fregi sono ricostruzioni originali. Fonti e limiti nelle schede [panorami](codex-panorami.md), [malghe](codex-malghe.md) e [Tenne](codex-tenne.md). Google Street View ha risposto con errore HTTP 429. Ho usato i panorami del tour pubblico e le gallerie dei rifugi per controllare i volumi. Le quote nascoste sono stime. Le fotografie di riferimento restano fuori dal sito.

A impianti: [valle e ponte](codex-valle.md) e [garitta di Rinneralm](codex-rinneralm-monte.md) mantengono le coordinate dei percorsi e delle stazioni. Verificare in transito i riflessi delle vetrate e la continuità fra i livelli di dettaglio.

A oggetti: [panchina e cestino](codex-arredo.md), [snowpark](codex-parco.md), [colate di ghiaccio](codex-ghiaccio.md). Il medaglione del mondo aperto resta quello di Claude. La versione delle lezioni è distinta.

La prova `prove/orologio.mjs` controlla che cinquanta avanzamenti consecutivi creino una sola catena di animazione. Con `PASSO_FISSO=1` la prova avventura attraversa urti e rampe a 60 passi al secondo, riposizionando il personaggio con il metodo del gioco. La verifica della levetta destra usa la rotazione relativa anche se la lezione termina con la camera girata. Per i test del banco su grafica software, `ATTESA_OSTE` esprime il tempo consentito al caricamento in millisecondi. Con `SOLO_POSE=1` il test evita di ridisegnare la scena durante le misure di contatto, mantenendo gli aggiornamenti delle pose.

Sul Pixel 10 Pro XL vanno verificati il primo ingresso e il ritorno offline, la fluidità vicino alla folla e durante il passaggio fra vestiti e attrezzature a diversi livelli di dettaglio. Le prove su Chromium in cloud usano grafica software e non misurano il tempo di risposta del telefono.

## Montagna viva, secondo giro di controlli

Ho allineato il lavoro su `b5bfc5a` con i guanti, gli scarponi e le pedule di Claude. Nel [catalogo](codex-3d.md) distinguo ora anche i fili e i pali dell'argine, il conio del baule e la cascata di premi dei sentieri. Il conteggio indica il perimetro trovato finora. Un modello riceve una valutazione dopo il confronto visivo.

A persone: [appoggi in pista](codex-appoggi.md), [montaggio degli scarponi](codex-pattini.md) e [prova del passo sul tavolato](codex-pedule.md). Il bordo della punta arriva 20,38 mm sotto il piano in camminata con gli scarponi. Le pedule arrivano a 9,21 mm. La prova registra il difetto già presente sulla versione di partenza. Claude segue i movimenti. Per le pose interpolate e le cadute vedere gli scarti misurati nella scheda dei pattini. La lettura della fotocamera resta identica.

A impianti: ho unito i [lineamenti](codex-lineamenti.md) e gli [abiti imbottiti](codex-imbottiti.md) nel passaggio al portasci. La mano segue la presa anche mentre cambia il dettaglio. Le [pulegge](codex-pulegge.md) usano due serie di indici alternative. Il test esamina entrambe e misura il massimo effettivamente disegnabile. La soglia di Malga Calice resta 91.000 triangoli, il risultato è 90.236.

A oggetti: [protezioni della segnaletica](codex-segnaletica.md), [bastoncini](codex-bastoni.md) e [porte di gara](codex-gara.md). Le estremità dei pali mantengono gli stessi punti di contatto. Il giro sugli alberi in corso nel ramo di Claude è separato.

A rifugi: [giacche e coperta](codex-tessili.md), [bicchieri e vassoio](codex-calici.md), [terracotta e brace](codex-braci.md), [copricapi](codex-feltro.md). Nel [confronto della coperta](../prove/fogli/codex-coperta.jpg) si vedono la presa dal gancio, le mani davanti al petto e l'appoggio sulla schiena. La verifica in movimento deve includere le frange dietro le braccia.

La [ripresa dopo un errore di rete](codex-rete3d.md) riguarda anche i vestiti. Su Pixel verificare al primo ingresso e in modalità aereo il passaggio alla tuta vicina, il costo delle nuove file all'imbarco, i vetri sovrapposti, le ombre sul materiale di pista e il cambio di dettaglio durante il movimento. L'esecuzione con grafica software in Cloud misura gli esiti funzionali. I suoi tempi non stimano la fluidità del telefono.

## Strada del passo, lago e percorsi segreti

A oggetti: nel [guardrail](codex-guardrail.md) il profilo piegato arriva ai montanti. I distanziatori seguono le normali della strada. Restano le collisioni originali. Nel [recinto](codex-argine.md) i tre sostegni intermedi servono nei punti in cui la neve arrivava quasi al filo a valle. I passaggi restano liberi.

A in-giro: le [casette nel bosco](codex-gnomi.md) conservano il tracciato e le lanterne già in gioco. Gli undici [bauli](codex-baule.md) riusano il conio di Racines anche quando le monete raggiungono il giocatore. Posizioni e premi invariati.

Il primo collaudo degli esterni su `f126507` comprende la build e le prove baule, argine, guardrail, gnomi, qualita, protezioni-cartelli, urti e natura-3d. Controllare sul Pixel i dettagli di passaggio nelle curve del passo e il costo delle parti vicine quando compaiono le monete.

## Montagna viva con gli esterni del passo

Integrazione con `1806e9a`, compresa la nuova distanza di disegno di Claude. Le carte degli alberi lontani entrano nel censimento insieme alle geometrie vicine. Nel collaudo si usano i rami riuniti dei due gruppi per provare gli oggetti nello stesso mondo.

A rifugi: [slitte sui terrazzi](codex-slitte.md). Sulle nove baite i punti di contatto seguono tavolato, asfalto e terreno. Le misure usano i vertici dei pattini. Alla Wasserfaller Alm la vecchia slitta era oltre 41 cm sopra il suolo, alla Panorama-Hütte entrava nella pavimentazione fino a 8,5 cm.

A oggetti: [slitta di soccorso e slittino](codex-soccorso.md), [podio](codex-podio.md). Alle pendenze provate restano liberi i numeri e si appoggiano sia gli zoccoli sia i tiranti. Su telefono resta da verificare la comparsa dei gradoni in prossimità dell'arrivo. La fune della slitta di legno per ora ha due pose fisse.

## Controllo ravvicinato sulla versione 45d7101

A neve: in `src/atleta.js` le impunture e la copertura di neve di Claude usano le rispettive coordinate. [Tuta asciutta e innevata](../prove/fogli/codex-neve-tuta.jpg) a 40.988 triangoli in Ultra, nella stessa posa e con la stessa luce. Aggiunta al catalogo anche l'onda di neve fresca davanti agli sci.

A persone: [scambio in cabinovia](../prove/fogli/codex-imbarco-ultra.jpg). La parte inferiore della giacca non deve stringere anche la gamba. Scarto massimo al ginocchio da 199,38 mm a zero nelle 32 pose provate. Le superfici a tinta unita saltano il campionamento dell'atlante a coordinate costanti. Nei riquadri controllati dei passeggeri 2 e 3 i puntini neri passano da 203 e 23 a zero. Il guanto è ancora da rifinire nel trasporto.

A rifugi: [slitte](../prove/fogli/codex-slitte.jpg), [vetri](../prove/fogli/codex-calici.jpg), [servizio](../prove/fogli/codex-vassoio.jpg), [panchina](../prove/fogli/codex-panchina.jpg). Le riprese delle slitte usano le viste libere dalla folla. Alcune altre inquadrature erano coperte dai passanti e dagli arredi.

[Premio](../prove/fogli/codex-baule.jpg), [casette nel bosco](../prove/fogli/codex-gnomi.jpg), [argine](../prove/fogli/codex-argine.jpg), [guardrail](../prove/fogli/codex-guardrail.jpg), [podio](../prove/fogli/codex-podio.jpg), [soccorso](../prove/fogli/codex-akja.jpg) e [slittino](../prove/fogli/codex-slittino.jpg). Build riuscita e 65 prove Node superate su 3326771. Collaudo browser separato. Su Pixel controllare il cambio di dettaglio in stazione, le superfici innevate e la fluidità all'arrivo al rifugio.

### Appoggi dopo le cadute di Claude
A oggetti: integrato il movimento del ginocchio da 269796d, ho portato il perno di appoggio del tallone da 50 a 78 mm dietro la caviglia in src/movimenti.js. La suola si appoggia sulla parte posteriore mentre la punta è sollevata. Il passo e le soglie di prova rimangono invariati.
In 990 campioni per taglia e livello le due pedule scendono al massimo di 2,52 e 2,44 mm nel tavolato. Prima arrivavano a 9,13 e 8,51 mm. Da controllare ancora gli scarponi rigidi sulle pendenze e il passo in gioco sul Pixel.

### Mani, sci e appoggi in movimento

Ramo codex/prese-e-gesti, aggiornato a 269796d. Il giocatore tiene i bastoni, solleva gli sci per la soletta e appoggia i guanti sulla barra della seggiovia. In pista la presa rimane durante i cambi di distanza. In cabina il pollice gira insieme al polso. Alla festa i calzoni seguono le gambe durante la raccolta degli sci. Le tabelle nei diari riportano gli scarti e le pose ancora da rivedere.
A persone: aggancio limitato in persone.js per la presa degli sci. In persone-corpo.js gli orli restano sulle gambe nei due shader. Dopo l'unione delle cadute di Claude ho rifatto la misura di contatto sulle tre corporature.
A oggetti: in sciatore.js, salita.js e stacco.js ho conservato gli attrezzi e il tempo di sgancio. La posa in camera continua a usare le direzioni misurate.
La pagina di studio carica luce.js prima di compilare i materiali. Con l'ordine opposto, durante il passaggio a piedi due campionatori diversi finivano sulla stessa unità WebGL. Rifatte le undici pose in Ultra per entrambe le versioni. Anche gente e persone-studio caricano le immagini di fabbrica dalla radice corretta.
[Spinta e raccolta](../prove/fogli/codex-presa-bastoni.jpg), [trasporto e barra](../prove/fogli/codex-presa-sci.jpg), [cabina](../prove/fogli/codex-dita.jpg), [pista](../prove/fogli/codex-presa-pista.jpg), [volo](../prove/fogli/codex-grab.jpg), [tetto](../prove/fogli/codex-tetto.jpg). Restano il passaggio del gomito nel saluto e il controllo della rotazione dei freni. Sul Pixel provare la transizione fra le distanze e la seggiovia con molti passeggeri.

### Persone, attrezzi e movimento in montagna

Nel ramo `codex/attacchi-integrati` sono riuniti il giro 3D della montagna, le prese e gli ultimi interventi sulle persone. Alla base di questa integrazione c'è il main `932e9f3`, comprese le cadute e le collisioni di Claude.

- [Volti originali](../prove/fogli/codex-volti-originali.jpg), [lana](../prove/fogli/codex-forme-lana.jpg) e [cappucci](codex-cappucci-giacca.md). Mantenuti lineamenti ed espressioni Rocketbox. I bordi dei berretti seguono la testa, le ciocche si piegano sotto il risvolto e la stoffa ripiegata segue le spalle. Restano da rivedere la barba in controluce e i pompon più regolari.
- [Attacchi sci](../prove/fogli/codex-attacchi-materiali.jpg) e [snowboard](../prove/fogli/codex-attacchi-tavola.jpg). Le foto documentano il passaggio sui materiali. Dopo le foto sono stati corretti anche i contatti tra freni e scarponi. Verificare su Pixel i passaggi tra modelli vicini e lontani.
- [Corsa in curva](../prove/fogli/codex-corsa.jpg), [saluti](codex-saluti.md), [piedi e articolazioni](codex-snodi-folla.md) e [angolazione sugli sci](codex-angolazione.md). Due curve, due avvii, due arresti, due sequenze di busto a riposo estratte dai dati NVIDIA di Nara Motion. Il saluto include anche una cattura reale ACCAD. Licenze e modifiche sono in [public/gente/LICENZA.md](../public/gente/LICENZA.md). Nulla da calcolare con una GPU NVIDIA sul dispositivo.
- Prove nuove per il passaggio dalla panca alla fuga e la corsa verso la coperta. I piedi rientrano sotto il corpo prima che il bacino acceleri. Nella festa controllare le prese e i [sorsi in piedi](codex-sorso-festa.md), anche quando suona l'allarme.

A persone: in `persone.js` ho unito il lancio della palla, le pose degli accessori, il sorso e la frenata con la perdita degli oggetti dopo gli urti. In `persone-corpo.js` e `orli.js` resta il controllo della figura nascosta per evitare le strisce.
A oggetti: i sostegni delle slitte e le rastrelliere di `edile.js` e `terrazza.js` conservano i riferimenti di `mobile`. In `follie.js` il bagnante accelera prima del tratto in corsa e frena prima del gancio.
A sessione principale: [integrazione degli oggetti smossi](codex-sfuse-accessori.md). Quando il posto viene riapparecchiato il modello del nuovo oggetto segue la distanza e i pezzi vecchi vengono ritirati solo se lontani.

## Ripresa cloud · palco dello Stub'n e integrazione della tavola

A rifugi: in src/terrazza.js due chiamate affidano a src/consolle-festa.js la postazione del DJ e le casse dello Stub’n e della festa tirolese. Restano le assi, i punti delle mani e il riferimento mobile di ogni cassa.

A sessione principale: le casse usano ancora la sagoma di src/mobili.js. Anche in scala 0,8 i piedini superano i 27 mm di estrazione, senza trascinare il palco. Controllare ancora in gioco una pila dopo l'urto.

Il mixer ha quattro canali, leve, manopole e due banchi di tasti. I giradischi hanno puntina, braccio e contrappeso. Sulle casse il profilo dei coni guida le normali delle membrane. I dettagli vicini usano il gruppo del cantiere a 95 m. Le prove sono in prove/consolle-festa.mjs e prove/palco-festa.mjs, le immagini in prove/fogli/codex-palco-festa.jpg. Da completare i cavi e il movimento dei piatti. Controllare sul Pixel la stabilità della griglia e dei solchi in movimento.

A neve: nel conflitto con 8724f32 in src/tavola-posa.js ho mantenuto cadute, ferite e guida delle braccia con la fotocamera insieme alla presa della lamina, alle ginocchia e allo sgancio animato. Passano cadute, prese-tavola, tavola-corpo e gambe-tavola.

## Ritmo sul banco

A rifugi: in src/terrazza.js la regia entra nei mobili esistenti della festa. Il banco aggiunge un disegno vicino, 180 triangoli, con etichette a 33⅓ giri, indicatori e due forme d’onda che scorrono sul battito dei ballerini. Le barre sono coreografate sul tempo, senza analisi del segnale audio. Quando la festa tace le luci calano. Da 22 m non si aggiornano più. La forma statica rinuncia a 160 triangoli. Restano da verificare moiré e leggibilità degli indicatori sul telefono.

## Pista e après-ski dopo la consegna delle cadute

Ho riunito il lavoro passato al PC, le nuove cadute di Claude e il giro di controllo sul ramo `codex/festa-in-montagna`. I movimenti di presa e piega in `src/tavola-posa.js` convivono con gli esiti delle cadute. I rami ancora aperti sullo sgancio degli sci e sul soccorso restano separati. Per le istruzioni sulle prove del passo vedere il ramo `codex/passo-scarponi`.

- [Tessuti e luce](codex-luce-tute.md), [giacche in pista](codex-giacche-pista.md) e [contatto con gli sci](codex-contatto-sci.md). [Confronto in Ultra](../prove/fogli/codex-tute-opache.jpg) per il busto, la curva e la divisa del soccorso. Le prove controllano anche le tinte degli altri personaggi. Rimane il passaggio fra alcune combinazioni di colori della folla.
- [Barbe](codex-barbe.md) e [mani al tavolo](codex-contatti-conversazione.md), con [luce radente](../prove/fogli/codex-barbe-luce.jpg) e [sequenza del gesto](../prove/fogli/codex-contatti-conversazione.jpg).
- [Varchi skipass](codex-accessi-impianti.md), [scale mobili](codex-scala-mobile.md), [gradini](codex-scale-rifugi.md), [sdraio](codex-sdraio.md). In terrazza `src/regia-piatti.js` anima il vinile e le spie della consolle. Restano da rivedere con molte persone in movimento.
- L’inventario comprende anche piccoli oggetti staccabili, ghiaino, particelle di legno, spicchi del berretto e pezzi dei cancelli. Il voto rimane vuoto dove mancano le inquadrature. Le prove funzionali nel browser software non misurano il costo grafico. Sul Pixel provare i cambi di distanza in pista, le luci dei rifugi e la folla mentre gira la musica.

### Entrata al banco e maniche

A atleta: in `src/atleta.js` la lunghezza della manica è disponibile alla creazione della tuta. Il banco toglie i guanti anche se il primo materiale non è ancora stato disegnato. Nella prova senza disegno il valore si creava troppo tardi e l’ingresso al rifugio si interrompeva in `Atleta.manica`. In `prove/luce-stoffa.mjs` verifico prima la tuta con guanti, poi il passaggio a mani nude prima del primo disegno, il ritorno ai guanti e una seconda compilazione. Passano tutte le combinazioni di giocatore e maestro.

### Raccordo con la consegna d50cec9

A impianti: in `src/aperto.js`, `src/impianti.js` e `src/figuranti.js` ho riunito la gestione degli occupanti e delle code con i portasci e le pose di imbarco. In prova anche la cabina con due posti occupati, quella piena e quella riservata al giocatore.

A persone: in `src/corpi-pista.js` e `src/gente-pista.js` ho tenuto il soccorso e gli stili in pista. Quando il soccorritore nasconde gli sci, il bacino deve seguire gli scarponi a terra. In `src/sciatore.js` restano sia lo sgancio sia le prese dei bastoni e degli sci.

A tavola: in `src/tavola-posa.js` il rientro di Claude dopo il riaggancio convive con la presa in volo e l’inclinazione delle ginocchia. In `prove/orologio.js` il tempo fotografico fermo di `unPasso` convive con l’avanzamento regolare di `corri`. Verifica con `node prove/orologio-passi.mjs`.

[Apri i confronti fotografici](codex-foto.md).

## Tavola, soccorso e imbarco dopo d50cec9

A tavola: in src/tavola-posa.js conservo la gestione dei piedi liberi e abilito la posa delle mani durante la presa. Prove prese-tavola, gambe-tavola e tavola-corpo superate.
A impianti: in src/figuranti.js la seconda fila arretra gradualmente all'avvicinarsi della cabina. Distanza minima verificata tra sci e passeggeri 23,75 cm a monte e 27,85 cm a valle. Allineati src/aperto.js e prove/imbarco-studio.mjs agli occupanti di main. Superate sci-portasci e imbarco-npc.
In prove/soccorso.mjs il terreno di prova espone le stesse quote richieste dalle orme dei mezzi. Prova superata. Restano da verificare a video imbarco e sgancio sul telefono.

## Dal carico della curva alla fermata in pista

A persone: nella fusione con d50cec9 la tecnica tornava a pieno peso appena lo sciatore decideva di fermarsi. In src/tecnica-gesti.js e src/passo-pista.js il carico della curva si scarica insieme al passo e la frequenza cala durante il richiamo. Il raccordo dura 375 ms, prima dello stacco a 380 ms. Rimane esclusivo degli NPC con sci. I dati della fotocamera e la velocità di gioco sono invariati.

In prove/flessione-pista.mjs ho aggiunto la frenata che comincia durante il richiamo a 30, 60 e 120 Hz. Al cambio in curva a 60 Hz la caviglia passava di 59,9 mm e il ginocchio di 38 mm in un fotogramma. Ora sono 8,4 e 20,7 mm. Sul Pixel controllare il gesto da dietro nel passaggio tra i livelli di dettaglio.

## Scarponi del giocatore e degli altri sciatori

Ho riunito i lavori sugli scafi, la distinzione tra plastica satinata e gomma, gli occhielli e le fibbie dei dieci modelli del giocatore e il contatto fra ganasce e suola degli altri sciatori. I dettagli dei file e dei controlli sono in [scarponi del giocatore](codex-scarponi-giocatore.md), [contatto degli attacchi](codex-contatto-aggancio.md) e [materiali](codex-gusci-materia.md). [Confronti di studio](codex-foto.md). Resta da controllare sul telefono la leggibilità dei dettagli durante la discesa.

A casa: in [ritmo degli impianti](codex-ritmo-impianti.md) il limite delle inquadrature tiene conto del tempo necessario per scendere e riagganciare gli sci. Resta da ripetere la prova completa delle salite nel browser.

## Confronti in WebGL

Le [foto WebGL degli scarponi](codex-foto.md) provengono da `prove/scarponi-giocatore-studio.mjs`, prima con il gioco a `beaa8a0`, poi a `789c71b`. Sfondo di studio, prospettiva identica e materiali del gioco. Ho controllato i due livelli con Chrome e SwiftShader. Resta la prova della piega completa coi pantaloni e il riscontro sul Pixel.

A persone: l'intervento diretto in `src/attrezzi-gente.js` riguarda gli attacchi, la rastrelliera e gli stampi. L'innesto per le scarpe delle [sagome di pista](codex-gusci-pista.md) resta separato finché ci sono modifiche in arrivo su `folla.js`.

## Indice delle forme

`strumenti/censimento-3d.mjs` elenca ora anche fibbie, occhielli, livree di gatti e motoslitte, vetri, getto dei cannoni, deformazioni della neve, ghiaccio del lago, tracce, indicatori degli sci lasciati e componenti di chioschi e pieghevoli. Le tabelle delle livree sono lette direttamente dal codice. Verificate le fonti pubbliche e i 214 moduli con costruttori. Restano da scattare e giudicare molte viste. [Indice](codex-3d.md) e `diario/voti-3d.json` mantengono le singole valutazioni, comprese quelle ancora sotto 9.

## Chiusura del giro su richiesta

Il [profilo degli scarponi da sci degli NPC](../prove/fogli/codex-profilo-sci.jpg) è più basso e allungato sopra le dita. Ho scavato il collo e inclinato il gambetto. Sono rimasti fissi la suola sotto i 21 mm, la piastra e l'ancoraggio delle leve. Verifiche superate con scarpe-gente, rigidi-medi, contatto-aggancio e appoggi-pista. Viste Blender dello stampo del gioco. Resta la prova del nuovo profilo in pista.

Gli agenti hanno concluso gli interventi sulle ghette, i passalacci, i modelli medi, le pedule degli avventori e [gli appoggi ai tavoli](../prove/fogli/codex-piedi-panca.jpg). Registrati anche i cambiamenti alle gambe delle sagome. Ultimo controllo sul Pixel ancora da fare.

A persone: in `diario/innesti-pc` le modifiche a file ancora occupati da altri rami restano in forma di patch. Applicare giacche-colori e poi morbidi-pista-dopo-giacche insieme ad attacco-morbido. La versione morbidi-pista senza suffisso è per la base senza giacche-colori. Gli innesti gusci-pista e contatto-divisa sono indipendenti. Il profilo più recente del giocatore è una bozza non collaudata, conservata insieme alla variazione dello studio fotografico. I nuovi ganci e materiali del giocatore sono già integrati.

Interrotta la serie completa per la richiesta di chiusura. Nessuna pubblicazione manuale del sito con la serie parziale.

## Ripresa audio del 26 dicembre · codex/audio-npc

Primo lotto di 65 incisioni, pattuglie, panico e festa. Stessi preset locali Supertonic 3. Prova in `prove/ascolto.html`, sezione Nuove voci. Il test generale `node prove/voci.mjs` si ferma sulle nuove frasi dei rivali (Ilse, «Ti va una gara?»). Restano da verificare i timbri nei dialoghi dinamici e la resa in gioco e sul Pixel. Per continuare dal repository anche senza i WAV di Codex, usare l'ambiente di `strumenti/incidi-voci.py` e la stessa copia di Supertonic 3. Da radice, con Python dell'ambiente attivo, in Git Bash:

```bash
python strumenti/riprese-npc.py ../audizioni/super ../audizioni/ciak genera 0
python strumenti/riprese-npc.py ../audizioni/super ../audizioni/ciak genera 1
python strumenti/riprese-npc.py ../audizioni/super ../audizioni/ciak monta
```

I due comandi genera possono girare insieme. Montare in un solo processo. Ogni pacco completo viene aggiunto al copione, all'indice e ai crediti. I pacchi già montati si saltano. Controllare le battute in tedesco, quelle con numeri e il cast generico prima di pubblicare, il file di partenza è `diario/voci-da-rifare.md`. Ricontrollare i cambi successivi con `node strumenti/censimento-voci.mjs`. Nessun agente attivo.

A après: in festa.js invio il fumetto già autorizzato alla voce spaziale.
A pugni: in in-giro.js sovrappongo il contatto del guanto ai bassi e conservo la sintesi in assenza del file.

A sessione principale: in main.js uso gli eventi esistenti di stacco, atterraggio, rimbalzo e caduta con i dati della discesa. I danni attivano dolore con soglia e intervallo minimo. Prove `node prove/effetti-neve.mjs` e `node prove/atterraggi.mjs` passate. Salto e caduta in salto26, 80 incisioni di trama nei primi cinque pacchi. La musica dei rifugi alterna sei brani dopo due giri ciascuno, sullo stesso battito della coreografia.

Aggiornamento · 241 nuove incisioni montate, inclusi 176 dialoghi della storia. Per localizzare il punto di ripresa usare `python strumenti/riprese-npc.py ../audizioni/super ../audizioni/ciak stato`. Da qui in avanti le sfide mantengono i pacchi rivali esistenti, compresi i vecchi ciak. Aggiunto il censimento di DOLE, SGRIDA e SOCCORSO in `diario/reazioni-neve.tsv`, con due timbri da incidere per ogni nuova frase. Il banco di ascolto ora prova anche neve, azione e sei brani. Per la verifica automatica usare `PORTA=5420 node prove/mix-neve.mjs` col server di sviluppo attivo.

Aggiornamento · 482 incisioni nuove per 394 testi. Completati i 217 testi inseriti in trama, i sei rivali, 18 battute di sfida in pista, 36 richieste di soccorso e reazioni al dolore, i primi 80 tagli delle frasi degli sciatori. Restano da rivedere le corrispondenze con i testi effettivi passati dal gioco. `prove/voci.mjs` supera i rivali e arriva agli incontri in tedesco, dove non trova «Servus. Schöner Tag heute, oder?» per ogni interprete. Per gli incontri adattare le chiavi p0…p5 e verificare la versione tedesca anche nei sottotitoli. Nel banco audio funzionano sia le sei esecuzioni Web Audio che i sei dischi compressi, con 64 battiti per brano. Provati anche i dodici effetti in entrambi i formati. Da ascoltare nel gioco sulle casse del Pixel.

Aggiornamento · 562 nuove incisioni, compresi i pacchi neve26-frasi da 0 a 9. Il 26 dicembre è stato richiesto il 3% in più rispetto alle nuove letture lente. In `strumenti/incidi-voci.py` le parti hanno pause, pronuncia, livello e cadenza e il tempo finale conserva l'altezza. Applicato alle due battute di Toni in neve26-trama-0 mantenendo il testo di trama. Il provino più colloquiale è in `prove/ascolto/toni-parlato.mp3`. Il parlato del gioco è in `prove/ascolto/toni-in-gioco.mp3`. Verificati i numeri del nuovo copione (6 passanti, 426 casi) e la cache offline in entrambi i formati. Build passata. Fiato conti passato. In Chromium software fiato e avventura hanno superato il tempo massimo di attesa in avvio.

Scuola e festa · `allegri26` offre due risate, un grido di gioia e il tifo della gara di ballo. La sorgente è l'allievo vicino che sta sciando o il rifugio della gara. La classe tace durante le spiegazioni, se qualcuno è in difficoltà o se c'è un allarme. Prova `node prove/allegria.mjs` passata. I prossimi pacchi usano la regia per frasi e velocità al 103%. La coda di `strumenti/riprese-npc.py` ora comprende le voci individuali di tutti e sei i passanti. Si può usare il metodo a due processi già descritto oppure `genera 0 3`, `genera 1 3`, `genera 2 3` con FILI_VOCE=1. Non cambiare il copione tra gli avvii dei processi dello stesso lotto. Salite ha raggiunto il tempo massimo di ingresso in pista in Chromium software.

Aggiornamento · Collegati i primi saluti tedeschi con i timbri dei sei interpreti, aggiunti campioni di risate e tifo in prove/ascolto.html. Corrette le attese del test voci per le battute cambiate, continuando a controllare le vecchie letture numeriche. Anche la prova comandi ha raggiunto il timeout in Chromium mentre il sintetizzatore occupava la CPU.

Aggiornamento · 1.656 incisioni aggiunte (4.331 tagli in totale), indice e crediti verificati. La coda di riprese-npc per incontri, sfide, pista, comparse e trama è arrivata a zero. Il controllo generale passa le aperture e gli scambi in tedesco, poi trova due nuove correzioni («Ammortizza le gobbe!» e «Troppo veloce!») senza varianti. Servono inoltre gli stessi timbri di ogni passante durante le richieste dei lavoretti, al momento coperti dal timbro generico.

## Arresto su richiesta · ramo codex/audio-npc

Ultimo audio montato in 8954d2c. Verificati 4.331 tagli e i rispettivi crediti e file, 1.656 nuove incisioni. Il ramo non è stato unito né pubblicato. Le prove audio di Chromium sui sei brani e sui 16 effetti sono passate. I tentativi di avventura, salite, fiato e comandi in Chromium software hanno raggiunto il timeout anche separando gli scenari. Fiato conti è passato. Servono build finale, test di gioco su PC e ascolto sul Pixel. Nessun processo lasciato attivo.

Claude può ripartire con i comandi genera 0, genera 1 e monta descritti sopra. Il generatore ora prepara altre 344 prese per due correzioni del maestro e 56 testi di missione per sei interpreti, ancora da montare. I WAV parziali della cartella esterna non sono su GitHub, il copione li rigenera. Poi eseguire `node prove/voci.mjs`, `node strumenti/censimento-voci.mjs | node prove/copione-neve.mjs`, `node prove/allegria.mjs`, `node prove/effetti-neve.mjs`, `node prove/misure-neve.mjs`, `npx vite build` e `node prove/voci-offline.mjs`. Campione di riferimento approvato e accelerato del 3% in prove/ascolto/toni-parlato.mp3. Gli ultimi pacchi non sono stati ascoltati frase per frase.

## 27 dicembre · Attacchi della gente, nubi alte e cappelli di pelo

Ramo `codex/3d-giro26`, partito da `5a434b15`, aggiornato a `37928f67`. Lavoro individuale. Prima di ogni nuovo gruppo eseguire anche `node strumenti/sovrapposizioni.mjs` dopo il fetch e `novita.sh`. Verifica su GitHub i file di tutte le PR aperte, comprese le bozze, e i commit esclusivi dei rami Claude. Accetta anche una lista di percorsi da controllare prima di modificarli.

A persone: in `berretti.js` i dialoghi selezionano la finezza del colbacco e delle corna in base al corpo e alla distanza. In `cappelli-festa.js` ho curvato le ciocche, cucito le coste e i lacci, trapuntato la fodera e lavorato le corna e gli orli delle orecchie. Nessun intervento sulle trecce, sui cappucci o sui capelli della PR 45. Da controllare soprattutto il pelo chiaro sulla neve e le tinte grigia e miele in partita.

A oggetti: in `attrezzi-gente.js` gli stampi Ultra ed Estrema usano la ferramenta del giocatore con piastra e gomma adattate alla suola piana. La prova in `prove/ultra-giro26.mjs` controlla ogni disegno, il ritorno alla qualità precedente, la lunghezza di ogni spigolo e la presa sullo scarpone. In `agganci-sagome.js` ho rifatto la leva e i perni della talloniera e il cricchetto inclinato. I limiti di 152 e 250 triangoli sono rispettati. Restano spigoli sulle sagome medie. Nessun intervento sulle rotture della PR 44.

In `cielo.js` la vista attraversa base e cima, più uno strato intermedio sui profili maggiori. La densità filtra il disco solare. Da verificare contro l'orizzonte con meteo variabile. Nessun cambio al riconoscimento del corpo.

Il censimento associa cinque risorse del corpo, le voci rimaste senza modello e i percorsi storici dei fogli. Restano avvisi su moduli da classificare. Le PR 35, 45 e 48 scrivono in `diario/voti-3d.json`. Le schede nuove sono in `diario/voti-giro26.json` e vengono lette solo se il foglio precedente è ancora quello indicato. Riunire le schede quando il registro sarà libero.

### Verifiche

`prove/giro26.mjs` e `prove/giro26.html` riprendono in studio le geometrie e lo shader del gioco a condizioni fisse. Fogli [attacchi](../prove/fogli/giro26-attacchi.jpg), [sagome](../prove/fogli/giro26-sagome.jpg), [pelo](../prove/fogli/giro26-pelo.jpg), [cappelli](../prove/fogli/giro26-copricapi.jpg) e [cielo](../prove/fogli/giro26-cielo.jpg). Per il cielo sono due posizioni distanti 1,5 km. Il fondale e la luce di studio sono controllati.

Tempi in ms su Chromium SwiftShader, mediana di cinque disegni a 840 × 560 con lettura sincrona di un pixel. Numeri del banco software condiviso, molto variabili. Durante l'ultima ripresa Ultra degli attacchi girava anche la compilazione. Ripetere su Radeon 890M e Pixel 10 Pro XL, soprattutto nelle code agli impianti.

| Modello | Prima | Dopo |
|---|---:|---:|
| Sci 20 cm Ultra | 3551,8 | 5998,8 |
| Tavola 20 cm Ultra | 4419,0 | 7023,7 |
| Sci 2 m sagoma media | 131,9 | 107,3 |
| Tavola 2 m sagoma media | 246,9 | 433,5 |
| Colbacco 20 cm | 1884,9 | 1873,6 |
| Corna 20 cm | 2047,5 | 1817,1 |
| Cielo prima posizione | 166,0 | 177,0 |
| Cielo seconda posizione | 177,6 | 179,1 |

Passano il censimento con `--check`, `agganci-sagome`, `ultra-giro26`, `contatto-aggancio`, `morbidi-gente`, `feltro`, `berretti-misure`, `qualita` e la compilazione Vite. Con `PASSO_FISSO=1 QUALITA=leggera PORTA=5420 node prove/discesa-giro26.mjs` la demo di Racines scende di 40,8 m in pianta in sei secondi simulati e il fotogramma finale mostra 35 km/h. Il contatore interno a passo fisso non misura la fluidità. In Ultra a tempo reale Chromium software supera 450 s di attesa dopo la copertina. Prima del rilascio restano la verifica in movimento ad alta qualità e la riduzione del costo degli attacchi, soprattutto per la tavola. Al controllo su 37928f67 nessun percorso condiviso con le cinque PR aperte e i sette rami Claude con commit in arrivo. Anche il ramo di impostazioni senza PR è stato controllato.

## 27 dicembre · Attacchi Ultra, costo e consegna su main

Base GitHub verificata `f85c9ba8`. Il ramo di unione di Claude contiene già `b42ed03d`. Il confronto con la PR 50 conferma che il meteo e l'esposizione toccano righe del cielo diverse dalle mie. La prova di unione con `claude/unione-nevicata` riesce. La PR 50 ha un conflitto in scena.js già con main, indipendente da questi modelli. Nessuna bozza di Claude importata.

A persone: in `prove/figurante-pista.mjs` il corpo fittizio riceve il riferimento alla persona usato da `daVicino` dopo il commit `ee9acc9b`. Il codice delle animazioni rimane invariato.

A oggetti: la variante del materiale per la folla esclude il ritaglio delle scritte, già eliminate nella costruzione delle scarpe, e legge il foglio soltanto per dorso e soletta. In Ultra ed Estrema gli sci disegnano prima gli elementi alti. La tavola calzata mantiene entrambi gli attacchi completi e alleggerisce la lamina, passando da 28.960 a 26.924 triangoli per t-cresta. La prova `ordine-attacchi` verifica il verso e il numero delle facce degli sci e la conservazione della ferramenta delle tavole.

Confronto con b42ed03d nella stessa sessione di Chromium SwiftShader a 360 × 240, ordine prima/dopo/dopo/prima, mediana di tre letture per blocco, media dei due blocchi. Render isolati con lettura sincrona di un pixel. I numeri non misurano il frame rate di una discesa su GPU.

| Ultra | Prima (ms) | Dopo (ms) |
|---|---:|---:|
| Sci 20 cm | 1043,1 | 981,7 |
| Sci 2 m | 255,3 | 217,1 |
| Tavola 20 cm | 1540,9 | 1395,4 |
| Tavola 2 m | 456,3 | 449,7 |

La differenza sulla tavola a due metri è piccola rispetto alla variabilità. Sul Pixel e sulla Radeon restano da misurare soprattutto i gruppi di sciatori all'imbarco. La verifica visiva va ripetuta anche durante il cambio di distanza.

### Giro 26 · giranti e garitta Rinneralm

Gli attacchi Ultra sono su main in d4f691e3. Pages ha distribuito spigolo-18e9d5a9c3d8. Il pilota ha percorso 40,8 m in modalità Leggera a passo fisso. Il controllo online con viewport mobile è scaduto aspettando il menu. Non ho verificato fotocamera e riavvio offline.

Ho controllato anche le bozze e i rami Claude. La facciata e il tetto generale, il paese e i rifugi sono in lavorazione altrove. Ho lasciato intatti stazioni.js, edile.js e i moduli condivisi degli edifici.

- In src/garitta-rinneralm.js i fissaggi hanno rilievo, i collari seguono il pluviale e la griglia ha lamelle inclinate. Posizione e forma di questi dettagli sono stimate. I telai coprono i lati eliminati. La prova del casotto conta 1322 triangoli di base e 1090 ravvicinati.
- In src/meccanica.js la puleggia ha bulloni esagonali con rondelle a filo e smalto distinto dal metallo. I rulli hanno dado, tenuta e due segni di controllo. In src/cerchi-stazione.js ho corretto il verso delle due facce del disco lontano ed escluso le facce di area nulla dopo la conversione in Float32.
- Prove con dischi-giranti, garitta-rinneralm, pulegge e facciate-impianti. Malga Calice 113424 triangoli, Racines-Giovo 188168. Le soglie dei test restano invariate.
- prove/giranti-studio.html e .mjs riprendono i pezzi isolati a 20 e 55 cm, 2 e 20 m con preset Ultra. Materiale della meccanica di gioco, materiali neutri sulla garitta. I due istanti dei giranti distano 20 ms. Fogli giro26-giranti.jpg e giro26-garitta.jpg. Voti separati in diario/voti-giro26.json per evitare sovrapposizioni col diario condiviso.

Confronto con d4f691e3 nella stessa finestra di Chromium, 840 × 560, SwiftShader e lettura sincrona di un pixel. Media di due mediane di tre disegni per versione, ordine prima/dopo/dopo/prima. Ho ridotto i calcoli ripetuti per la grana dello smalto dopo una prima lettura sfavorevole sulla puleggia.

| Modello | 20 cm prima → dopo (ms) | 2 m prima → dopo (ms) | 20 m prima → dopo (ms) |
|---|---|---|---|
| Rullo | 304,0 → 294,4 | 79,4 → 67,3 | 13,1 → 13,7 |
| Puleggia | 296,8 → 286,4 | 213,5 → 213,5 | 63,6 → 62,2 |
| Garitta | 614,0 → 601,8 | 491,4 → 442,6 | 60,5 → 61,1 |

I piccoli aumenti da lontano rientrano nella dispersione delle letture. La prova in discesa ha raggiunto 35 km/h a passo fisso in Leggera prima dell'ultima ottimizzazione dello shader. Ho verificato la versione finale dello shader nello studio Ultra. Restano da misurare la stazione affollata e il passaggio a sette metri su Radeon 890M e Pixel 10 Pro XL.

A natura: ho collegato in strumenti/censimento-3d.mjs i tre nuovi voti della PR #50 per riflessi, sottobosco e sfumature. Nessun voto di Claude modificato. Indice rigenerato e verificato con --check.

### Giro 26 · consolle dello Stub’n

A rifugi: ho lavorato solo in src/consolle-festa.js per la terrazza. Restano invariati terrazza.js, festa.js, l’animazione dei piatti, gli urti e il posizionamento del DJ. Le prese hanno collarino, marcatura del canale e guaina. La parte inferiore della curva si appoggia al piano. Rimosse le facce inferiori coperte dai supporti dei comandi e dai dischi sottostanti. Le calotte dei comandi non accumulano neve.

In prove/consolle-festa.mjs ho aggiunto il controllo del contatto e delle quattro estremità. Triangoli del banco da 1924 + 6098 a 1604 + 6190. Con prove/regia-piatti.mjs ho controllato 240 fasi, giro completo, pausa e allontanamento. La prova della terrazza intera con prove/apres-studio.mjs in Ultra a 840 × 560 passa da 459872 a 459328 triangoli nelle viste vicine, sempre 64 chiamate. Il foglio giro26-consolle.jpg mostra le stesse viste di a9fc1e61. A 20 m sono 445508 triangoli e 70 chiamate contro 446052 e 70.

Tempi in ms del solo modello in studio a 360 × 240 con ombre e lettura sincrona su Chromium SwiftShader. Ordine prima/dopo/dopo/prima, media delle due mediane di tre disegni. L’ordine di disegno privilegia ora gli apparecchi davanti al piano.

| Vista | Prima | Dopo |
|---|---:|---:|
| Presa a 20 cm | 942,9 | 1041,1 |
| Mixer | 1073,9 | 1057,8 |
| Banco a 2 m | 734,4 | 677,9 |
| Vista da 20 m | 193,6 | 232,4 |

I tempi non migliorano ovunque. Nel primo piano il cavo occupa una parte dell’immagine prima vuota, da lontano la lettura oscilla. Verificare su Radeon 890M e Pixel 10 Pro XL con festa e luci accese. I cavi collegano solo i piatti al mixer. Per arrivare ai diffusori mobili occorre seguire gli spostamenti delle casse.

Discesa in Leggera a passo fisso fino a 35 km/h. Dopo la discesa ho integrato anche la PR #48 e ripetuto le prove di consolle e regia e la build. La foto della terrazza precede la PR #48.

A natura: in strumenti/censimento-3d.mjs ho collegato i sette nuovi voti della PR #48 e le due risorse delle rocce. Verificato con --check. Non ho cambiato i voti di Claude.

## Giacche e piumini in pista · giro 26

A persone: in `src/sartoria.js` ho cambiato il rilievo della giacca e del piumino prima della posa. Le pieghe seguono il gomito e si raccolgono al polso. Le camere del piumino si stringono nella piega del braccio. In `src/giacche-pista.js` i pannelli passano da busto a manica nello spazio di riposo comune. Rigenerato `public/gente/paramenti.bin`. Restano le corporature e i cappucci di Claude.

A Claude: in `strumenti/censimento-3d.mjs` ho collegato i nuovi voti di paese, rifugi e persone e gli abitacoli. Il controllo ammette i mezzi punti presenti nel registro. Segnala ancora moduli da classificare.

[Ultra da 1,54 m](../prove/fogli/giro26-giacche.jpg) e [livello intermedio da 16 m con teleobiettivo](../prove/fogli/giro26-giacche-16m.jpg). Stessa posa e luce. I confronti isolano il taglio dei capi prima dell’integrazione delle nuove corporature. In `prove/giacche-pista-studio.mjs` si aspetta il completamento del livello vicino. La terza colonna dello studio, esclusa dai fogli, mostra la sagoma di riserva quando sono esauriti i posti vicini. Spalle, mani e occhiali di quella sagoma restano troppo squadrati. Il collo del piumino è rigido. Entrambi i capi restano a 8.

| Capo | Triangoli vicini prima → dopo | Preparazione CPU prima → dopo |
|---|---|---|
| Giacca | 23.809 → 24.203 | 1.162 → 1.286 ms |
| Piumino | 34.723 → 30.245 | 1.963 → 1.512 ms |

Due tagli per versione in ordine ABBA con Node, senza browser, escluso il montaggio degli accessori. La giacca costa di più nella preparazione frazionata. Il tempo dei due capi insieme scende. Livelli medi invariati per numero di triangoli. Da verificare il primo incontro con molti sciatori sulla Radeon 890M e sul Pixel 10 Pro XL.

Dopo l’integrazione di `23a5958b` superati `prove/giacche-pista.mjs` (997 tavolozze), `prove/tute-officina.mjs` (tre corporature, con e senza file), build e discesa in Leggera su Racines, 40,8 m fino a 35,3 km/h. Passo fisso con disegno finale su SwiftShader, inadatto a misurare gli FPS.

[Verifica Ultra dopo l’integrazione](../prove/fogli/giro26-giacche-integrate.jpg) con il corpo vicino, quello intermedio e la sagoma di riserva. Tutti e nove i disegni hanno passato il controllo di visibilità WebGL. In terza colonna si vede il cambio di colore e di taglio al passaggio alla sagoma.

## Pantaloni e orlo in movimento · giro 26

A persone: in `src/sartoria.js` ho sostituito le grinze fisse dei calzoni con pannelli più distesi. In `src/drappo.js` e `src/persone-corpo.js` ho ridotto il rilievo sovrapposto. In `src/pieghe.js` si chiudono due lembi nel cavo del ginocchio e il tessuto tira all’anca. Rigenerato `public/gente/paramenti.bin`.

A Claude: in `src/orli.js` ho riusato le molle di bacino e polpacci. Il fondo della giacca segue anche l’anca sollevata. La cerniera e le tasche ora seguono quel movimento. Si muove la stoffa sopra lo scarpone, con una corsa contenuta. In `src/persone-corpo.js` rimane una correzione della profondità sul tratto superiore della coscia. È un’approssimazione, controllare le intersezioni nelle cadute e da dietro in seggiovia. Nessuna modifica alla lettura del corpo o alla posa.

[Prima e dopo in Ultra da 1,54 m](../prove/fogli/giro26-pantaloni.jpg) e [livello intermedio da 16 m con teleobiettivo](../prove/fogli/giro26-pantaloni-16m.jpg). Nella prima coppia la tasca arancione è tornata visibile ma resta un piccolo scalino sotto la tasca. Rimangono pieghe strette dietro alle ginocchia viola. Voto 8. Prova con `prove/giacche-pista-studio.mjs cartella gambe`, tre persone e tre livelli.

Taglio dei calzoni prima dei rinforzi da 21.147 a 18.859 triangoli. Mediana su quattro tagli CPU Node per versione in ordine ABBA ripetuto, da 549 a 486 ms. Misura variabile. Verificare su Radeon e Pixel la fluidità del vertice con molte persone vicine. `prove/orli-pista.mjs` controlla il rientro delle molle dopo una frenata a 30, 60 e 120 Hz, senza misurare il rendering. Controlli anche con `gambe-pista`, `strati-gambe`, `tute-officina` e build. Discesa a passo fisso in Leggera fino a 36,4 km/h avviata su 597d79c6 prima delle PR #62 e #63.

A rifugi: collegati i nuovi voti nel censimento, incluse le posizioni degli alberi e la mappa delle piste.

## Misure degli sci e degli attacchi

A persone: in `src/corpi-pista.js` la lunghezza dello sci, dell’attacco e lo spostamento del centro dal piede seguono la scala della persona. La suola rigida mantiene la sua forma. Altezza e larghezza dell’attacco restano quelle della classe di corporatura per tenere i perni in presa. `src/gesti-pista.js` adegua la presa in volo. Tavole e taratura delle divise con sci fissi restano invariate.

A attrezzi: in `src/attrezzi-forme.js`, `src/attacchi.js`, `src/attrezzatura.js`, `src/attrezzi-gente.js` e `src/folla.js` lo sci junior da esposizione di 122 cm ha una variante da indossare di 155 cm alla scala unitaria. È una misura scelta per il modello, non una rilevazione di attrezzatura reale. In Ultra le coppie trasportate usano lo stampo intermedio. Quattro paia nel portasci richiedono 70.136 triangoli su 82.000 ammessi. Dettaglio massimo ai piedi.

[Confronto laterale Ultra da 3 m](../prove/fogli/giro26-misure-sci.jpg) e [da 16 m con teleobiettivo](../prove/fogli/giro26-misure-sci-16m.jpg). Stessa neve e pendenza su base 10206926. Folletto da 89 a 119 cm, Viola da 174 a 154 cm, Laguna da 172 a 166 cm. La modalità sci di `prove/giacche-pista-studio.mjs` conserva la posa sul pendio. Nel primo avvio fallito e nel tentativo successivo due Chrome di prova si sono sovrapposti per pochi secondi, poi ho chiuso il duplicato.

Dopo l’unione di 646a955f superati build, discesa su Racines a passo fisso in Leggera fino a 34,8 km/h e dodici prove Node. `misure-sci` controlla 36 figure e i due livelli individuali. `appoggi-pista` misura 4.688 appoggi con scarto verticale 0,000 mm e laterale massimo 2,011 mm. Superati anche contatto-aggancio, attacchi-sci, angolazione-sci, passo-pista, flessione-pista, gesti-pista, appoggi-divisa, ordine-attacchi, sci-portasci e sci-spalla. Restano da verificare gli sci in volo dopo lo sgancio e la transizione alla sagoma collettiva di statura media su Radeon e Pixel. La modifica di scala riusa la matrice di ogni sci. La compilazione ha impiegato 19,61 s, senza misura dei tempi GPU.

A rifugi: ho collegato al censimento le nuove voci degli esterni e della neve. I primi voti locali nel diario del giro lasciano la precedenza a una futura scheda comune.

## Sagome in pista, sci persi e neve

A Claude: gruppo su codex/3d-sci-cadute. Avvisi su main c5830d45, 2b97b659 e 5fb3b3be. Ho integrato la guida di 76d9eda0. Restano liberi il paese e la prova dello squarcio.

Nelle sagome di `folla.js`, `gente-pista.js` e `misure-sagome.js` la lunghezza di ciascuno sci segue lo stesso sciatore attraverso le tre distanze. Su 216 paia e 4.752 pose lo scarto massimo calcolato fra le lunghezze passa da 258 mm a meno di 0,01 mm. Lo scarto medio della quota del capo da fermo passa da 55 a 14 mm. In movimento su 36 profili a 8 m/s per 52 passi passa da 60 a 30 mm. Lo scarto del bacino scende da 132 a 16 mm e quello del ginocchio da 42 a 8 mm. [Tre sagome Ultra nella stessa inquadratura da 16 m](../prove/fogli/giro26-sagome-sci.jpg).

In `sciatore.js`, `caduta.js` e `sci-in-caduta.js` il volo parte dall’ultima posa corretta del piede. Il ponte scarico, le lamine e le estremità seguono il terreno locale. [Doppio sgancio prima e dopo](../prove/fogli/giro26-caduta-sci.jpg). Nelle prove a 60 Hz su Folletto e Cresta, 12.848 fotogrammi, lo scatto peggiore dopo lo sgancio è sotto i 15° per fotogramma. Nel transitorio di una capriola la lamina può ancora entrare per quasi due centimetri nel piano. La prova a riposo comprende tutte le nove forme.

In `urti.js`, `panico.js`, `sci-sganciati.js` gli sci degli altri conservano modello, livrea, posa e scala al distacco. Un secondo urto non rilancia la coppia. `impronta.js` e `contatto-sci.js` seguono i tratti di soletta in appoggio. In `scie.js` lo spruzzo si sposta verso la lamina esterna in curva, segue la pendenza fino alla coda e tiene conto del dislivello percorso fra i fotogrammi.

A Claude: ho integrato da36e145. La tua PR #70 sul rientro di chi fugge è arrivata dopo il mio commit df72655b. In `panico.js` ho modificato solo lo sgancio ai due piedi nelle righe 164 e 168. La tua modifica ad avanza parte alla 225. Ho verificato la fusione con git merge-tree senza conflitti.

PR #70 integrata in seguito da c47f46c0. Verificata anche la fusione senza conflitti con il ramo fluido-gente f83b0e50, ancora separato. Build Vite, 20 prove mirate, cadute, scarpe-sagome, giacche-pista e discesa su Racines a passo fisso in Leggera fino a 34,8 km/h. La prova gente-scende usa in Node i sostituti di tela, immagini e caricamento locale di giocatore-nodo. La misura di cedimento con seme 1437 supera la soglia insieme a Chromium, passa da sola con 0,253 ms su 0,3. Nessuna misura FPS reale. Sul Pixel provare i passaggi in mezzo al gruppo, il doppio sgancio in contropendenza, il recupero su gobbe e il cambio di distanza. Restano semplificati collare, casco, guanti e chiusure degli scarponi lontani.

## Salone di monte della Racines-Giovo

A Claude: ripristinato il salone di monte in `stazioni.js`, lasciati invariati piazzaAnnessi e i tuoi rami su `aperto.js`. Sul rilievo corrente la pianta da 29 × 31 m veniva scartata. Ho adottato una stima di 16 × 19 m centrata in (−27, −12) rispetto alla stazione. Non è una misura del fabbricato reale. La pista resta libera, con 81 cm dal punto più vicino del cumulo. Il piazzale spianato lascia il centro del salone 9 cm più basso della stazione.

Il salone ha pareti di vetro, portone, nervature metalliche, travi e quattro binari. Le 17 cabine hanno almeno 12,8 cm d’aria sotto il fondo e ganci in appoggio. In `cabine-deposito.js` e `finiture.js` ora si scelgono le istanze prima del primo disegno. Oltre le quattro cabine vicine, fino a 24 m si vedono ancora le guarnizioni, i vetri e le otto sedute. Al di là resta il modello opaco economico. Controllare sul Pixel il passaggio a 24 m e il costo del vetro quando si guarda verso il portone da vicino.

[Prima e dopo in Ultra](../prove/fogli/giro26-salone-monte.jpg) e [portone, vetri e corsia](../prove/fogli/giro26-salone-dentro.jpg). Inquadrature di `prove/stazioni-studio.mjs` su rilievo reale con neve e cielo di studio. Per fotografare il prima dalla stazione ho tolto solo nel banco di prova temporaneo l’asserzione che pretendeva già presente l’edificio mancante. Sulla nuova versione il controllo rimane attivo e basta un singolo disegno anche per le cabine.

Il controllo facciate-impianti ha mostrato anche sforamenti preesistenti. In `cerchi-stazione.js` rimangono i trenta settori esterni delle gomme. A distanza ravvicinata si nota di più la sfaccettatura sul cerchio interno, ridotto a quindici. In `finiture.js` le nervature dei fusti non hanno più la superficie sepolta nella lamiera. In `stazioni.js` gli anelli superflui delle nervature della carena vengono saltati solo entro un millimetro di scarto. [Confronto Ultra prima e dopo l’ottimizzazione](../prove/fogli/giro26-profili-impianti.jpg). Misure della prova sulle rispettive geometrie con minuterie, lasciando intatte le soglie originali.

| Modello | Triangoli finali | Limite |
|---|---:|---:|
| Malga Calice | 112864 | 114000 |
| Enzian | 20542 | 23000 |
| Rinneralm | 22374 | 22500 |
| Racines-Giovo | 188342 | 188500 |

Passano build e prove profili-impianti, facciate-impianti, dischi-giranti, pulegge, salone-monte, cabine-deposito, ponte-valle, pezzi-impianti e code-impianti.

Discesa completa a passo fisso in Leggera su Racines, circa 39 m a 34,8 km/h finali. Su Chromium con resa software il primo caricamento ha superato i 450 s. Prova ripetuta aumentando solo i tempi di attesa e il registro diagnostico. Nessuna misurazione su dispositivo fisico.

## Giro 26 · Passeggeri sulle cabine di ritorno

A Claude: in impianti.js e figuranti.js il carico segue la distanza dalla partenza nel senso di marcia. Il nuovo ritorno-cabina.js lega i due passeggeri alla stessa vettura anche al cambio di giro. In portasci-npc.js le due banchine condividono gli sci ma hanno prese indipendenti. In stazioni.js ho spostato solo la rete di valle, da 5,60 a 5,98 m. Nessun cambio ai rifugi o ai file delle PR 72 e 73.

Prima la coppia compariva seduta e spariva in arrivo. Ora sale in cima, carica gli sci, si siede, scende a valle e riprende gli sci prima di avviarsi verso il tappeto. Restano le due tenute della coppia seduta. Da ampliare in futuro la varietà delle persone sui diversi giri.

- [Prima e dopo in Ultra](../prove/fogli/giro26-cabine-ritorno.jpg). Riproduzione con RITORNO=1 STAZIONI=1 LIVELLO=ultra e prove/imbarco-studio.mjs. Stazioni in scala sulla linea di studio di 150 m.
- convoglio-ritorno verifica 132 passaggi. ritorno-cabina verifica continuità sulla panca, vani, guanti, vettura assente e prese simultanee. Controllo fra paia a 60 Hz. Sui vertici campionati restano 12,6 cm fra corpo e rete e 22,2 cm fra sci e rete. Minimi dai sostegni di 18 cm a valle e 12,2 cm a monte.
- Passano anche imbarco-npc, sci-portasci, lineamenti-imbarco, code-impianti, facciate-impianti, cabina-giocatore, ritmo-impianti, profili-impianti e vite build. Discesa a passo fisso in Leggera su Racines, 39 m a 34,2 km/h finali. Da verificare su Pixel il costo delle due banchine attive insieme e il cambio di dettaglio da vicino.
- Censimento ripristinato collegando alle sorgenti le quattro schede di Claude per paese-da-vicino.jpg. Voti invariati. Passa --check con 317 voci esaminate su 1436 fra modelli, parti e varianti.

## Cadute e impatti direzionali

A Claude: intervento su caduta.js, inerzia-caduta.js, libero.js, tavola.js, tavola-cade.js, urti.js, urti-conti.js, barriere.js, scontro.js, cadere.js, rialzarsi.js, cedimento.js e panico.js. La direzione di scivolamento sta in d.caduta.direzione. Il busto resta orientato indipendentemente dal rimbalzo. Per gli impatti cadi accetta come quinto argomento i dati della normale e della velocità entrante.

- [Confronto in Ultra](../prove/fogli/giro26-cadute.jpg) con lo stesso sciatore e la stessa caduta di schiena a 0,44 / 0,68 / 1,08 s. Studio in prove/urto-caduta-studio.mjs. Le pose di sci e tavola ora usano una torsione smorzata al posto dei giri verticali obbligati. Le capriole restano per le cadute in velocità. Il lato del contatto guida bacino e arti.
- Contatto sul percorso degli scarponi contro cerchi e barriere, scorrimento radente e restituzione normale. Anche lo snowboard incontra le barriere. Per muri e rocce si cerca la superficie a partire dall'ingresso. Il recupero quando si nasce dentro un edificio e il trattamento dei passi oltre 4 m come teletrasporti rimangono.
- NPC a piedi e in pista. Stabilizzati i gomiti a braccio teso e la torsione fra bacino e spalle. Gli appoggi durante la rialzata ora si inizializzano dopo lo scheletro. Attrito di rotazione sulla neve per i corpi degli sciatori e verso di rotolamento stabile per la sagoma.
- Passano vite build, attrito-caduta, cadute, caduta-impulso, inerzia-gente, urti-angoli (1791 contatti), urti, scontri, sci-in-caduta, tavola e cedimento (seme 362, 432 casi). Il primo controllo temporale era a 0,307 ms, dopo l'ottimizzazione 0,297 ms. In Chrome cadute-gente passa tutti i 54 casi, affondo massimo misurato 4 cm. Sul Pixel provare un urto radente sul guardrail in tavola e la fluidità di più corpi insieme. Nessuna misura su hardware fisico.
- In Chromium con resa software, discesa su Racines a passo fisso in Leggera (39 m, 34,8 km/h finali), poi barriere nella stessa sessione. 547 tentativi a 4, 10 e 20 m/s, nessun passaggio indebito. Superata scontri-gioco con attese estese, compresi rifugio, protezione bambini, sciatori vicini e lontani, corpi a terra e carabiniere.

## Giro 26 · Ruzzoloni in discesa, appoggi sulla neve e ostacoli consecutivi

A Claude: caduta.js, ruzzolone.js e tavola-cade.js legano il giro allo spostamento reale. In gente-pista.js e panico.js cambia solo la caduta delle persone, senza intervenire sulle precedenze della PR 78. In sciatore.js il contatto di gomiti e ginocchia è in curva e nelle chiamate in caduta, fuori dalle modifiche di gallant-tesla-zn1wh8. Vedi anche atleta.js, contatto-arto.js, cadere.js, rialzarsi.js, urti.js e barriere.js.

- [Confronto in Ultra](../prove/fogli/giro26-ruzzolone.jpg) con lo stesso arresto a 0,9 s. Fotogrammi a 1,10 / 1,55 / 2,10 s nello studio urto-caduta-studio con RUZZOLA=1. In discesa la gravità devia la traiettoria. Con una botta laterale resta possibile rotolare se c’è spazio verso valle. A 17 m/s su pendenza 48% in modalità tronco misuro quattro giri in 32,47–33,05 m a 30/60/120 Hz. Da fermo zero. Se il corpo si blocca durante un giro si assesta senza ripartire.
- Per gli sciatori in pista posa() azzerava la rotazione sul fianco. Ora viene applicata dopo il posizionamento e la torsione verticale tiene conto dei metri percorsi. Le sagome senza scheletro usano lo stesso calcolo dei giri, i corpi fisici mantengono la loro simulazione. Prova in ruzzolone.mjs.
- Per gli NPC a terra e durante la risalita i punti misurati da inerzia-gente passano da 44,15 mm sotto la neve a zero. Anche i 54 casi di cadute-gente in Chrome misurano zero. Sono punti dello scheletro, restano da verificare i bordi dei vestiti sul terreno sconnesso. Nella prova separata gente-umana restano 1,3 secondi complessivi di sovrapposizioni fra persone in 12,5 minuti, come già annotato da Claude.
- Urti successivi nello stesso passo, compresi gli angoli acuti. In urti-angoli 1791 contatti e 108 casi aggiuntivi. Sul Pixel reale verificare l'arresto contro una rete a metà giro, i contatti dei vestiti e la fluidità con più corpi insieme.
- Build Vite superata insieme a ruzzolone, attrito-caduta, cadute, caduta-impulso, inerzia-gente, urti-angoli, urti, scontri, sci-in-caduta e tavola.
- Nuovo passaggio a Racines su 83efbbad con la PR 78 di Claude. Discesa di 39 m a 34,8 km/h finali e 547 tentativi sulle barriere senza attraversamenti impropri. Poi integrata la PR 79 con le modifiche a bosco, neve e pattinata.

## Giro 26 · Scorte, risposta degli adulti e rinforzi in paese

A Claude: in-giro.js, scorte-monte.js e scorte-forme.js per gli acquisti. armi.js, panico.js e risposta-pista.js per le reazioni. carabinieri.js, inseguimento.js, mezzi.js, scritte-mezzi.js, rinforzi.js, traffico.js e gente-paese.js per i rinforzi. Per verificare eseguire le prove rinforzi, scorte-monte e armi conti.

- Quattro rastrelliere sulle pareti dei rifugi a 20 monete e otto punti candidati per casse da 10, anche in fresca. L'acquisto usa il tasto degli attacchi, il tocco o il gesto di chinarsi. Doppia pressione, allontanamento, modello non disponibile e scorta piena non addebitano monete extra.
- Solo alcuni adulti in pista, da fermi o quasi, possono rispondere a uno sparo del giocatore. La reazione ha un tempo di preparazione, massimo due colpi e una pausa. Controlla copertura, passanti, scuola e resa. Lo sparaneve non la provoca.
- In paese arrivano prima una pattuglia, poi un furgone, poi un mezzo militare telonato ricavato dal pick-up. Seguono le corsie e le precedenze del traffico. Dalla quarta stella intervengono anche una motoslitta e un elicottero dell'esercito. Al quinto livello si aggiunge una seconda motoslitta. L'inseguimento prosegue durante l'evacuazione. Un agente guida i pedoni verso un'uscita e gli altri continuano la ricerca. Nessun cambio di camera aggiunto.
- Verificati in Node i cinque livelli, le precedenze, la scelta della via di fuga, la ripartenza dei tre mezzi e le condizioni che bloccano la risposta. Armi conti passa 13 controlli. Da verificare sul Pixel la leggibilità delle scritte e il tempo di risposta vicino a una cassa con rete debole.

### Studio ravvicinato dei rinforzi

- [Due revisioni degli stessi modelli](../prove/fogli/giro26-rinforzi.jpg), con studio WebGL in prove/convoglio.html e parametri ?camion, ?pattuglia, ?cassa o ?muro. Il telone ha un profilo curvo, cedimento fra le centine, fettucce, occhielli e paraspruzzi. Il paraurti sostiene i fanali. Il cassone passa alla sagoma semplificata a 48 m. La cassa passa a un'unica maglia a 16 m. Aggiunti venature, imbottitura, chiusure e assestamento sulla cerniera.
- gesti-pattuglia, carabinieri, panico e risposta-pista seguono il punto di presa della mano con gli stessi pesi del corpo. L'agente richiama con il braccio, la divisa del motociclista militare cambia anche da vicino. Verificati 605 campioni di presa e 300 di gesto sui dati delle pose. Rimane il controllo del contatto delle dita sulla maglia vestita.
A Claude: la bozza 80 ha aggiunto le rocce accanto ai metodi dei contatti successivi. Ho spostato questi ultimi in urti.js per consentire la fusione automatica, provata senza conflitti. Controllare ancora la quota dopo un urto multiplo con una roccia.

## Giro 26 · Conversazioni di pista e ordini fuori campo

A Claude: lavorato su voce, voci-vicine, incisioni, labbra-voce e cast-voci. Aggiornati indice e copione, prove/ascolto.html#compagnia e CREDITI_AUDIO.md.

- Quaranta nuove prese Supertonic 3 con preset di serie. Nove scambi hanno domanda e risposta in due voci, più due ordini di sgombero in due interpretazioni. Sei profili di timbro e accenti sul parlato esistente. Corretto l'intervallo che annullava la risposta dopo la prima battuta. Nuove risorse in compagni-0, compagni-1 e ordini-est-ovest in Opus e AAC.
- Passano voci e voci-fuori con le prove sulla risposta dietro le spalle, gli ordini a 31 m e l'orologio labiale. Gli ordini possono ancora suonare sintetici. Verificare su PC in cuffia e con l'altoparlante del Pixel, specialmente con sirena e festa insieme.
A Claude: vista la sparatoria di determined-brahmagupta-oupvk5, ho spostato il controllo dello sparaneve in panico.js. armi.js è libero.

## Giro 26 · Rientri e mano dello snowboarder

A Claude: prova fiato su Racines, due mancate soste verso Midls Kostn e mano a 43 cm dalla testa in regular fra due morsi. In guida.js se la procedura di rientro di uno sciatore stanco lo riporta allo stesso tratto, il tentativo successivo prende il punto seguente della pista senza saltare gli impianti. In zaino.js tengo la mano più vicina al viso fra due morsi e conservo il contatto calcolato sul labbro durante il morso. Prova separata in rientro-rifugio.mjs.

A Claude: la PR 83 condivide in-giro.js con le scorte. Nella fusione tenere l'interfaccia, this.roba = new Refurtiva e this.roba.fine() della 83, aggiungere this.scorte = new ScorteMonte(this) dopo P.offri, this.scorte.azzera() all'azzeramento, this.scorte.passo(S, dt) e il ternario q di main (P.attivo ? ... : this.scorte.offerta()). Restano il comando usa e il gesto con q.fai() di main. Per il collaudo eseguire sia refurtiva sia scorte-monte.

### Giro 26 · verifica sulla base b900184f

- Build Vite riuscita. Passano ruzzolone, inerzia-gente, urti-angoli, caduta-impulso, scorte-monte, gesti-pattuglia, rinforzi, rientro-rifugio, voci, voci-fuori e armi conti.
- Browser su CPU, attese estese e disegno disattivato nelle prove funzionali. Verifiche visive WebGL separate nei fogli. Avventura, 21 corse di salite, comandi compresa la tavola col corpo (6/6). Al termine di comandi corpo, in un profilo isolato su Racines, verificaRinforzi ha raggiunto 4 pareti e 8 casse, comprato per 20 e 10, fatto entrare pattuglia, furgone e camion.
- Fiato resta rosso dopo due giri. La prova isolata del rientro ripetuto passa ma non risolve le due partenze Wasserfalleralm e Saxner verso Midls Kostn (5/7 prima dei lupi). In regular il campione mano-testa della merenda è ancora 0,43 m con soglia 0,42, in goofy 0,26. Indagare il percorso effettivo e la posa in tavola. Sul Pixel reale verificare il gesto d'acquisto, le cadute vicino alle reti e la fluidità col convoglio e le voci in paese.
### Merenda in snowboard

A mani-bar: in `src/zaino.js` ho conservato il percorso fra i morsi di `445a6182` e il movimento della mano libera. Il punto d'arrivo della destra usa gli assi della posa corrente quando si mangia in tavola. Restano invariati sci, sacca, webcam, tempi dei morsi e `prove/fiato.mjs`.

La mano veniva risolta prima di aggiornare le ossa, quindi mirava alle labbra del disegno precedente. Se la fisica avanzava senza disegnare, al primo morso poteva puntare ancora verso il banco del rifugio. Anche a 60 Hz, in curva, lo smorzamento del moto assoluto del pugno introduceva ritardo. Ora si conserva lo scarto fra labbra e osso della testa nello spazio della testa, poi si ricostruisce il bersaglio a partire dal bacino e dagli assi aggiornati. Si smorza solo il movimento della merenda rispetto alle labbra. La flessione del busto è approssimata attorno a Spine1 usando le proporzioni dello scheletro caricato. Nessun aggiornamento supplementare del corpo.

`node prove/merenda-tavola.mjs` usa il corpo e i guanti del gioco e misura la punta della barretta trasformata dalla mano contro le labbra dopo il disegno. Tre sequenze per guardia, 986 pose disegnate, 16 contatti. Confronto con `f066507e` sullo stesso test, valori in millimetri.

| Misura | Regular prima | Regular dopo | Goofy prima | Goofy dopo |
|---|---:|---:|---:|---:|
| Punta e labbra alla ripresa del primo morso | 222,3 | 0,3 | 433,8 | 0,3 |
| Mano e testa a 1,48 s riprendendo dopo una curva di 30° | 643,6 | 262,8 | 720,5 | 277,4 |
| Scarto massimo punta e labbra ai tre morsi in curva a 60 Hz | 48,6 | 7,0 | 53,9 | 6,9 |

Il controllo aggiuntivo richiede meno di 420 mm tra mano e testa anche in tutti i fotogrammi fra il primo e il terzo morso. Il massimo osservato è 400,8 mm regular e 414,8 mm goofy. Il controllo della punta ai morsi richiede meno di 20 mm. La ripresa dopo una curva è un caso sollecitato e ha geometria diversa dalla scena esatta di `fiato`.

Resta da provare nel browser e sul Pixel la transizione fra banco e pista, con entrambe le guardie, una curva rapida, il thermos e tutte le merende. Le misure Node riguardano il punto di morso della barretta e l'ancora delle labbra, non il bordo frastagliato visibile dopo la masticazione.
### Voci degli avventori e della pattuglia

Su f066507e ho inciso 68 nuove battute con i preset di serie di Supertonic 3, senza clonazione. Tre nuove voci per i dodici saluti, brindisi e richiami del rifugio si alternano alla voce F4 già presente. I sedici richiami di servizio hanno due nuovi interpreti, con enfasi sulle vocali forti e una ripresa di fiato fra i due comandi. Per lo sgombero ho ascoltato sedici provini e scelto quattro letture. Adesso anche «Si fermi!» durante lo scatto ha la sua registrazione. Restano disponibili le interpretazioni precedenti.

I fumetti del palco usavano coordinate locali come se fossero mondiali. La regia risale invece all'avventore del gruppo giusto a partire dal palco e usa il suo riferimento per posizione, timbro e labbra. Il test copre anche due rifugi con la stessa disposizione. Nessuna modifica alle azioni di gioco.

File in src sono cast-voci.js, voci-vicine.js e battute-incise.json. In prove sono ascolto.html, testi-voce.json e voci-fuori.mjs. CREDITI_AUDIO.md documenta le cinque coppie di file in public/voci, tavolo-M4, tavolo-M5, tavolo-F1, servizio-M3 e servizio-M4. Totale di 1.107.715 byte compresa la riserva AAC, su richiesta.

Superati node prove/voci.mjs (29 controlli), node prove/voci-fuori.mjs (compresi 48 interventi al rifugio e 32 in servizio), verifica sintattica del copione e git diff --check sui file interessati. Confronto in /prove/ascolto.html#compagnia. Ho ascoltato i file e una simulazione locale delle curve degli ordini. Non ho avviato Chrome. Le letture brevi sono ancora riconoscibili come sintetiche. Restano da verificare intelligibilità durante la festa e passaggio da davanti a dietro in cuffia su Pixel.

### Una voce per persona

Dopo l’integrazione 1ca4eff2 ho aggiunto profili vocali individuali. Il profilo dei figuranti usa l’indice di costruzione, quello degli ospiti il rifugio, il seme della persona e il posto originario. Rimane costante quando cambia l’ordine della fila o si ricarica il gruppo. Al banco il profilo segue il nome del locale. Per personaggi ricorrenti, passanti, sfidanti e missioni il profilo segue il nome anche nei pacchetti misti e nelle frasi con misure.

Ogni profilo determina registro, calore, frequenze di presenza, apertura delle vocali, enfasi e cadenza. La cadenza dei tagli fra 0,28 e 4 secondi varia separatamente dall’altezza tramite finestre sovrapposte allineate per somiglianza (WSOLA), esclusi gli ordini di servizio. La mascella segue direttamente il campione risultante. Restano intatte le correzioni del maestro. Non si aggiungono analisi della fotocamera né elaborazioni per fotogramma.

Ho conservato le conversazioni preesistenti e inciso 88 parti mancanti con i preset di serie già usati, che completano altre 24 parti riutilizzate direttamente nei 28 scambi fra piste e terrazze. Per ciascun lato di queste conversazioni sono disponibili due registrazioni con voci diverse dello stesso genere. Ogni personaggio identificato usa sempre la propria. Il download avviene a richiesta nei soli pacchetti pertinenti, in totale 1.993.373 byte inclusa la riserva AAC.

Nuovi moduli src/profili-voci.js e src/cadenza-voci.js. Aggiornati src/voce.js, src/voci-vicine.js, src/incisioni.js, src/cast-voci.js, src/battute-incise.json, prove/testi-voce.json, prove/ascolto.html e CREDITI_AUDIO.md. File nuovi in public/voci/insieme-*.ogg e .m4a.

Verificati node prove/voci.mjs, node prove/voci-fuori.mjs, node prove/identita-voci.mjs, il copione di ascolto e git diff --check. Nel test 1.025 identità con registri e tempi diversi, 21 personaggi riconosciuti tra pacchetti, 112 parti verificate e 12 conversazioni dopo il ricaricamento. Ho ascoltato estratti dei nuovi pacchetti e due elaborazioni della stessa voce. In /prove/ascolto.html#compagnia le prime due opzioni confrontano lo stesso testo letto da persone diverse, poi si possono ascoltare tutti i 28 scambi.

Restano dieci voci sintetiche di base. La differenziazione è individuale anche quando due persone usano la stessa registrazione, ma alcune battute isolate fuori dalle 28 conversazioni hanno una sola presa disponibile. Un evento anonimo senza personaggio identificabile conserva il cast originale. Se il gioco assegna a un nuovo figurante lo stesso indice dello sciatore scomparso, ne eredita il profilo. Restano da verificare naturalezza e carico sul Pixel durante una discesa affollata. Sul computer cloud, con altri controlli in parallelo, il tempo CPU mediano per adattare un campione di 1,325 s è stato 1,9 ms e il 95° percentile 7,1 ms.

### La freccia verso il banco dei rifugi

Base `f066507e`. Su `origin/main` e nei rami aperti di Claude controllati mancava la correzione di questi due percorsi. In `src/guida.js` ho conservato il rientro già esistente e separato due casi emersi nella discesa in Chrome.

- Su Saxner II, a circa 55 m dal banco della Saxnerhütte, il nodo più vicino passava sulla pista che portava a Midls Kostn a 2.163 m. Ora la guida mantiene l'ultimo tratto finché ci si trova fra l'uscita e il banco entro i 16 m di aiuto già usati dalla mira. Dopo il bivio chi scende davvero a valle ritrova la guida lungo la pista.
- Da Wasserfalleralm si arriva alla stazione a valle da ovest. La mira tagliava davanti alle transenne e ai pali. In prova lo sciatore si è girato quando mancavano 96 m e ha risalito quasi 400 m di pista. Dove il banco è oltre il piazzale, il tratto di accesso passa sul lato di arrivo a 26 m dal centro della stazione. Restano invariati i percorsi per chi deve imbarcarsi, il tracciato della pista, le collisioni, i comandi e il consumo di energia.

`node prove/guida-rifugi.mjs` controlla il bivio, il cambio di destinazione e la curva sui punti di Racines. Su cinque secondi di sola correzione a 11 m/s, con posizione e rotta misurate in gioco, la distanza minima dai quattro ostacoli passa da 0,60 a 4,56 m. La simulazione di controllo sul terreno intero con i punti del banco registrati dal gioco, senza ostacoli, arriva a 15 m dal banco in 86 s da Saxner e 149 s da Wasserfalleralm.

Sul telefono reale provare la discesa stanchi con sci e tavola, inclinandosi volontariamente verso valle al bivio, e il passaggio a lato dei cartelli davanti alla seggiovia. La guida non cerca dinamicamente un varco fra gli oggetti spostati in gioco.

Verifica finale in Chromium con pagina isolata sul server 5420 e profilo leggero, simulazione a 60 Hz e rasterizzazione disattivata come in `/tmp/server36`. La sezione `strade` di `/tmp/37-fiato`, con test e soglie invariati, è passata da 5/7 a 7/7. Tempi di arrivo da Racines-Giovo 34,3 s, Wasserfalleralm 152,6 s, Saxner 86,9 s, Malga Calice 72,1 s, Rinneralm 82,9 s, Enzian 77,8 s e Blosegg 25,1 s. Media 76 s, massimo 153 s e 10,7 monete al minuto. Nessun finale coi lupi. Registro in `/tmp/esito41`.

### Divise e pistole di servizio

A persone: in `src/divisa.js` e `src/fascia-divisa.js` le spalline e il rinforzo del busto seguono la giacca esistente con gli stessi pesi delle ossa. La borsa lombare, il microfono, la spirale e il cinturone conservano ingombri e appoggi. Nessun intervento su `corpo-vero.js`, sull'atlante dei distintivi o sulle sagome di pista.

A pattuglia: `src/pistola-servizio.js` si applica al gruppo esistente in `Carabinieri.figura` anche quando una figura viene riutilizzata per l'altro corpo. È sufficiente `vestePistola(n.arma, !!u.esercito, n.fiamma)` dopo il ripristino di `n.lampo`. Il modello, l'impugnatura, il rinculo e la logica restano quelli del gioco. Le PR 82 e 83 non sono state modificate.

- La tasca frontale a soffietto ha patta e tirante in rilievo sotto il filetto originale. Le due bretelle posteriori si raccordano alla borsa e lasciano visibile la scritta. Le spalline seguono la superficie reale delle maniche in ciascun livello, con due strisce argento, bordo scuro e risvolti nella stoffa. La geometria si cuce una volta nel corpo, senza chiamate di disegno aggiuntive. I passanti sottili e alcune piastre interne hanno ora un profilo a otto lati.
- Finiture blu acciaio per la pattuglia e oliva per gli alpini. I materiali derivano dagli originali, preservando zigrinatura, ombre e usura. La lampada spenta è un'unica maglia con ghiera, riflettore incassato, lente e morsetto. Aggiunge 752 triangoli e una chiamata fino a 9 m, senza luce dinamica. La vampa parte dal punto fornito dal modello, 58 mm più vicino alla mano. Nessun file 3D da scaricare in più.

`node prove/divisa.mjs` conferma 5.896 triangoli vicini e 1.244 intermedi contro 6.088 e 892 alla partenza. I due livelli più lontani restano senza dotazione aggiuntiva. Tre taglie provate su tutte le pose e i raccordi radio. Scarto al tasto tra 0,1 e 0,8 mm, estremi del cavo sotto 0,05 mm.

`node prove/spalline.mjs` proietta i vertici sulle facce reali della giacca cucita in tre taglie e sull'alpino. Massima sporgenza fra 10 e 13 mm, risvolti interni fino a 11,8 mm. La misura riguarda la posa di riposo. `node prove/pistola-servizio.mjs` verifica il modello binario con materiali di prova, le normali, gli ingombri, l'origine del lampo, la condivisione delle due varianti e 30 riusi fra i corpi.

Da verificare su PC e Pixel le braccia alzate durante la mira, la resa delle finiture in controluce, il passaggio a 9 m e l'occlusione del taschino da parte della manica in torsione. I test Node non mostrano l'illuminazione né le texture finali.

## Giro 27 · Pattuglie in montagna e zaino

- L'agente disponibile più vicino prende il comando. Quando si ferma a sgomberare o cade, un collega lo rileva. I compagni si distribuiscono sui due lati, la motoslitta si sposta in base agli avvistamenti dall'elicottero, la ricerca si divide in settori sull'ultima segnalazione. Gli agenti non sparano attraverso un collega. I passanti si riparano e guardano indietro. Prove in squadra-pista, rinforzi, gesti-pattuglia, intervento, armi conti.
- [Mezzi, prima a sinistra](../prove/fogli/giro27-mezzi.jpg) e [elicottero](../prove/fogli/giro27-elicottero.jpg). Lampeggianti bicolore fra i due corpi con doppio impulso, ruota di scorta, antenna, fascia blu direttamente nella vernice di pattuglia e furgone, livrea opaca con pannelli e sporco su elicottero e slitta, cesta e assetto di volo basato sull'accelerazione.
- Lo zaino a gioco fermo mostra i modelli delle armi con i colpi e permette di sceglierle. Durante la discesa LB, L1, G o il riquadro sullo schermo le scorrono includendo l'eventuale granata. Più pistole raccolte hanno munizioni indipendenti. L'arresto e il reset svuotano l'inventario della partita. Il comando contestuale da vicino disarma un adulto armato fermo o un agente già a terra, mai bambini o scuola sci, con reazione e denuncia. Prove zaino-armi e zaino-armi-gioco.
## Sfinimento e notte

Il peso passa dalla gamba al ginocchio e al guanto, poi sul fianco. La neve frena il corpo per gradi. Il corpo conserva la direzione dello scorrimento se gli sci o la tavola erano di traverso. Se la pendenza supera l'attrito statico parte anche da fermo. La traiettoria segue la gravità e si esaurisce entro 3,55 secondi. Le sonde misurano il terreno e lo spazio occupato dalla parte alta del corpo, verificando salti di quota, muri, rocce, alberi e la rete lungo il percorso. La camera, il tramonto e il branco seguono il punto di arresto effettivo. A piedi la marcia si sospende sino alla fine della sequenza.

A animali: in src/animali-branco.js il solo branco comandato evita le reti, cerca un accesso libero e applica il raccordo del collo dopo il passo del vero scheletro. Gli incontri spontanei continuano a usare la loro logica.

In src/lupi-finale.js tre lupi cercano punti distinti della tuta, due restano di guardia e possono subentrare. Frenano, si abbassano e chiudono la mandibola. Le rotazioni dal garrese al cranio portano il muso sulla stoffa, seguendo i vertici deformati del giocatore. La trazione smorzata muove il bacino, le braccia e la testa. Nessuna ferita modellata. La macchia sulla neve resta facoltativa e più tenue. Con sangue disattivato la camera finisce sulla luna. Il tramonto e gli stacchi sono in src/finale.js, la scivolata e le pose in src/sfinimento.js. Nessuna modifica a sopravvivi.js, al test fiato o al controllo del corpo in partita.

### Verifiche

- `node prove/lupi-finale.mjs` esegue 72 finali con sci e tavola a 24, 30 e 60 Hz. Il secondo lupo arriva fra 10,96 e 11,55 s. Fra gli incisivi e il riferimento sulla stoffa lo scarto massimo a presa chiusa è 24 mm nelle discese simulate. Altre 12 sequenze affiancano il branco a una rete e controllano ogni segmento. In 35 prove da 10 a 120 Hz il corpo si ferma prima dei tre tipi di ostacolo e del dirupo, resta fermo su terreno dolce e accelera sul ripido. Al 77% a 60 Hz da fermo raggiunge 4,31 m/s e si arresta a 6,39 m. Con un salto di 15 m si arresta 94 cm prima del ciglio.
- Il raccordo delle pose a 60 Hz limita la variazione per componente fra due fotogrammi a 9,8 mm per il bacino, 34,7 mm per la mano e 2,2 gradi per la testa. Una prima versione sommava due volte lo stesso sbilanciamento al cambio posa e raggiungeva 168 mm sulla mano.
- `node prove/lupi-finale.mjs --tuta` ripete quattro discese a 30 Hz con il giocatore reale confrontando i denti trasformati dalle matrici inviate al disegno con i vertici della tuta. Senza la tuta dettagliata o quando mancano vertici compatibili restano i bersagli sulla posa dello scheletro.
- `PORTA=5420 node prove/finale-foto.mjs prove/uscite/notte '0.72,1.52,2.2,3.35,5.6,8.52,10.36,11.3,11.68,12.25'` riprende la stessa sequenza. Verificare anche `PORTA=5420 node prove/fiato.mjs` nel browser.
- Da controllare sul telefono la fluidità durante la prima comparsa della tuta al buio e l'inquadratura verticale in bosco fitto e vicino a edifici. Le misure Node usano pendii e ostacoli costruiti per le prove, senza simulare la visibilità di ogni punto del comprensorio. Il sistema evita le barriere vicine, non calcola un tragitto completo se tutte le vie di accesso sono chiuse.

## Rientro volontario dal fuoripista

A Claude: in main.js il ciclo usa tornaPista, la guida non sposta più il giocatore. In comandi.js riservo la freccia destra al rientro solo mentre c'è il pulsante. In libero.js la correzione verso la pista si ferma al bordo. Le simulazioni autonome di prova possono ancora richiamare Guida.perso esplicitamente.

In src/torna-pista.js il gioco ricorda l'ultimo punto di neve battuta circa un metro all'interno della pista. Dopo 6 s quasi fermi oltre il bordo (9 s contro un ostacolo con velocità apparente), il pulsante accetta tocco, R o croce destra. Sparisce ripartendo e durante scene, gare, menu e cadute. Prova con node prove/torna-pista.mjs. Verificare su Pixel il pulsante in verticale e le soste al bordo. Senza un passaggio precedente in pista non si inventa una destinazione.
## Sangue sulla neve nel finale

Il primo contatto dei denti con la tuta lascia una macchia che si allarga sulla neve. A ogni richiamo della testa seguono una scia breve e due gocce che cadono verso il lupo. Se i denti non raggiungono la stoffa o la presa non tiene, il gesto non produce la scia. Il controllo è in src/lupi-finale.js e avviene una sola volta per stretta. I lupi che precedono il gruppo ora rallentano anche se il compagno più lento ha già occupato il loro passaggio. Le due sentinelle possono subentrare se un altro lupo rimane bloccato.

A Claude: src/finale.js usa Sangue e DISEGNI di src/sangue.js senza cambiare quel file. L'istanza del finale è isolata per poter togliere tutti i suoi effetti senza cancellare quelli della partita. Nessuna ferita o parte anatomica aggiunta.

L'opzione sangue disattivata impedisce la preparazione e il disegno. La disattivazione a scena avviata, il salto e la chiusura svuotano segni e gocce, poi staccano il gruppo. Al primo tramonto con sangue attivo, a 3,7 secondi, l'istanza avvia il caricamento dello stesso sangue.webp da 121 KiB già condiviso nel gioco. L'impronta di dimensione zero usata per richiedere l'atlante viene subito azzerata fuori scena. In assenza dell'immagine rimane il disegno precedente ancorato alla prima presa. Nessuna nuova risorsa all'avvio.

- `node prove/lupi-finale.mjs` controlla 72 discese a 24, 30 e 60 Hz più 12 con rete. Il secondo lupo arriva fra 10,92 e 12,27 s nelle 72 discese. Tutte le 7.096 prese campionate a bocca chiusa restano entro 25 mm, massimo 3 mm. La verifica del segno a 11,3 s segue il criterio di fiato. Picco di 22 segni e sei gocce contemporanee, entro tre chiamate di disegno per i due materiali della neve e le gocce istanziate.
- `node prove/lupi-finale.mjs --tuta` ripete quattro discese col modello del giocatore. 307 prese entro 1 mm, massimo 21 segni e quattro gocce. Entrambe le prove usano il sistema Sangue reale e sostituiscono il caricamento dell'immagine con una texture Node per verificare la singola richiesta, la disattivazione e il ripristino.
- Verificare in browser `PORTA=5420 node prove/fiato.mjs` e `PORTA=5420 node prove/finale-foto.mjs prove/uscite/notte '10.7,11.3,11.67,12.25'`. Da controllare sul telefono la fluidità alla prima comparsa della macchia e la leggibilità con neve in controluce. I limiti osservati in Node non misurano il tempo GPU.

## Incontri facoltativi

A Claude: src/copione.js e src/incontri.js aspettano un comando anche se ci si ferma dopo un urto. src/palco.js proietta il pulsante di src/invito-pista.js sulla persona, con testo diverso per una gara o per chiarire un urto. Rimangono il saluto volontario con la mano e i tasti Parla. Le scene interne alle missioni accettate proseguono come prima. La guida di bordo in src/libero.js rimane solo durante le tappe accettate. In prove/storia.mjs il pilota ora preme Parla. Verifiche mirate in prove/invito-pista.mjs. Da provare su Pixel la leggibilità mentre un rivale si affianca.

## Gara con Volpe

A Claude: solo src/trama.js, ritmo di Volpe da 0,98 a 0,91. Anche sul main d7bb4540 tre prove della Discesa non riuscivano. Nella discesa di verifica a 1.800 m Volpe aveva 137 m di vantaggio pur con una sola porta saltata. Ora sono 55 m, si riesce a metterlo sotto pressione e chi rinuncia all'uovo perde ancora. Nessun cambiamento alle soglie della prova.

## Animali a vista dalle piste

A Claude: src/animali.js aggiunge in coda i gruppi di src/radure.js. Le tane e i gruppi precedenti conservano coordinate e semi. Resta il tetto di 46 animali a terra. La prova prove/radure.mjs usa rilievo, bosco, piste e stazioni della mappa ma non include edifici procedurali né rocce di dettaglio. In questa simulazione aumentano da 146 a 361 su 2110 i campioni della pista con un gruppo in vista entro 75 metri. Sono posizioni potenziali, prima degli spostamenti degli animali e degli ostacoli aggiuntivi della partita. Sul Pixel controllare il primo passaggio accanto a più gruppi.

A Claude: integrata la PR 83 da main. In src/sacca.js riempi conserva anche le armi dopo aver lasciato un casco. In src/sopravvivi.js sia le armi che l'attrezzatura attivano lo zaino. Restano le anteprime e i comandi dei due inventari.

## Verifiche integrate del giro 27

Le otto immagini in prove/fogli/giro27-lupi.jpg sono catture WebGL a 704×396 in qualità leggera. Lo studio calcola le pose intermedie e attende i materiali allo scatto. La versione precedente del fotografo mostrava parti mancanti quando si avanzava a salti. La traccia a terra resta poco leggibile da lontano. Altri confronti in giro27-divise.jpg, giro27-gesti.jpg, giro27-mezzi.jpg e giro27-elicottero.jpg.

49 prove storia superate. In Chrome sono passati avventura, fiato al rifugio e salite. Le sette strade per i rifugi sono state percorse dal pilota prima della modifica al rientro volontario. Nel test esteso del pad sono passati il cambio fra 2, 6 e 3 colpi, la scelta della seconda pistola, il rientro solo alla pressione della croce destra e Parla solo dopo il tocco. Nei test di logica su Chrome con SwiftShader ho allungato le attese, disattivato la rasterizzazione e usato il passo fisso dove previsto. I tempi delle prove non sono una misura degli fps. Il Pixel e un gamepad fisico restano da provare.

Comandi completati in Chrome per pad, touch, tastiera, menu e corpo simulato. Superata anche refurtiva con il cambio di sci, il casco, l'esclusione dei bambini e la riapertura del salvataggio. Le munizioni degli esemplari sono verificate nella partita, non fra due sessioni.

## Giro 28 · Attraversamenti in pista

A Claude: su main, animali.js richiama passaggio-fauna.js nel giro libero e in pensa. Le fughe da sparo restano in fuggi. I gruppi in movimento usano i punti già seminati nel bosco. Non serve duplicarli nel traffico della pista.

Sei specie valutano il tragitto dalla loro posizione, in gruppi fino a tre con partenze scaglionate. La prenotazione richiede spazio per liberare la pista prima dello sciatore e controlla dislivelli, ostacoli e reti. Tra due partenze passano almeno 32 secondi. Se acceleri prima dell'ingresso rinunciano, se li raggiungi in mezzo alla pista corrono fino al bordo. L'avvicinamento frontale anticipa anche la fuga fuori pista. Esclusi gli avvii durante gare, cadute e finale.

In prove/passaggio-fauna.mjs passano 108 attraversamenti su una pista di prova a 20, 30 e 60 Hz. Sul rilievo senza arredi il test individua occasioni in 14 piste. La prova incroci in prove/animali.mjs usa il mondo caricato dal gioco e i punti di partenza dei gruppi. Sul Pixel controllare frequenza degli incontri e fluidità alla partenza del gruppo.
### Appoggi e inerzia in fuga

In `src/animali-corpo.js` la zampa in recupero segue la curva del corpo con un arco dimensionato sull'arto. L'anteriore ripiega il carpo prima dell'estensione, la posteriore passa sotto il bacino. Con appoggi più brevi di un fotogramma, il passaggio da un ciclo all'altro registra comunque l'impronta. Prima il riferimento poteva restare indietro di 5,26 m per la lepre, 3,32 m per la volpe, 0,88 m per la marmotta. Sono distanze del riferimento di animazione, l'osso era già limitato in estensione. Il tronco assorbe lo scatto e la frenata, si inclina nella curva fino a 13,2° e la testa compensa parte della rotazione. L'altezza del corpo segue la pendenza in base alla velocità in altezze all'anca al secondo. Nessuna aggiunta di maglie, materiali o passate di disegno.

- `node prove/animali-fuga.mjs` superata su otto specie con partenza, curva, arresto, rettilineo e pendenze di ±23% a 30 e 60 Hz. Lo scarto verticale massimo del piede articolato è 3,76 mm. La distanza massima del riferimento orizzontale dall'asse del suo arto resta sotto 0,7 altezze all'anca.
- `node prove/animali-contatto.mjs` superata sulle superfici effettive di tutti e nove i mammiferi, compresi i nuovi modelli degli ungulati. Verifica diretta sulla versione precedente per il lupo in 360 pose fra agguato, ululato, galoppo e trotto. Scarto massimo delle matrici e del muso zero, nessuna impronta differente.
- Da osservare in gioco e sul Pixel la lepre nelle svolte e il passaggio fra battuta e fresca. Gli appoggi sotto un fotogramma vengono rappresentati nel primo fotogramma utile. Le prove numeriche non valutano l'aspetto del pelo, la neve sollevata o il costo reale del rendering.
### Mammiferi di pista

- In `src/animali-inverno.js` ho dato un profilo più irregolare ai due lati del palco e un rilievo progressivo lungo il fusto. Cervo e capriolo hanno due rose alla base, il camoscio ha rilievi più fini e lo stambecco ciuffi di barba con il colore del proprio mento. Volpe e lepre hanno vibrisse a curvature diverse. I ciuffi nelle orecchie dei sei animali seguono i padiglioni e campionano gli atlanti esistenti.
- Gli unici agganci sono in `src/animali-dettagli.js` e `src/animali-profili.js`. Nessuna modifica ai dati pubblici, alle animazioni e alla logica degli incontri. Il caricatore genera i particolari una sola volta. Geometria nuova solo da vicino, da 416 a 528 triangoli in più per individuo. Conteggio complessivo dei dettagli al massimo 4.336 su 4.350 nello stambecco.
- Passano `node prove/fauna-inverno.mjs /tmp/fauna53-prima` e `node prove/animali-contatto.mjs /tmp/fauna53-prima`. Il percorso della copia iniziale è facoltativo. Utile per controllare indici identici ai livelli di distanza e ai gusci, assenza di fessure sulle UV e spostamento massimo dei vertici, 35,51 mm sulle punte del palco del cervo. Controllati anche riduzione e scomparsa delle corna in movimento, pesi, appoggi in corsa, trotto e pendenza.
- Confronto in `prove/fogli/giro28-fauna.jpg`, ottenuto con il rasterizzatore di `prove/animali-ritratti.mjs` e sei tagli ravvicinati. Le immagini CPU mostrano soltanto la pelle e la geometria. Sul Pixel e in WebGL restano da verificare la fusione con i gusci di pelo e la leggibilità dei dettagli durante un incrocio veloce. Il cambiamento sul camoscio è il più sottile.

Chrome cloud, prova logica senza disegno dei fotogrammi. Con il sorteggio favorevole e i veri gruppi iniziali incroci trova occasioni su 20 piste, 33 uscite oltre il margine fra lepre, camoscio, stambecco, volpe e cervo. È una prova di fattibilità, la frequenza in partita dipende da velocità, traiettoria e sorte. Superate anche luoghi, fughe, lupi, radure e lupi-finale.

## Giro 29 · Persone al rifugio e interazioni a piedi

A Claude: integrato d4f62cf5. Su persone.js cambia la preparazione alla seduta e al saluto in vive, in movimenti.js il raccordo del bacino e le pose delle persone distese. Le porzioni della PR 84 su sentieri e panico sono distinte. Nessuna modifica al calcolo di visibilità o degli indici.

- In src/prendi-posto.js, src/raccordi-passo.js e src/movimenti.js chi torna al tavolo finisce la svolta davanti al bordo, arretra e scarica il peso sulla panca con due appoggi sfalsati. Durante la permanenza la respirazione e il movimento delle spalle non fanno più scendere il bacino come se fosse ancora in piedi.
- prove/prendi-posto.mjs verifica 60 avvicinamenti, compresa la rotazione di mezzo giro. Verificati 72 scatti da seduto, mani e posate, sorsi e piedi rispetto ai sostegni dei tavoli. Aggiornati i dati di prova di scatto-seduto e piedi-panca per includere gli altri avventori e l'elemento immagine richiesto da Three nel test senza browser.
- prove/fogli/giro29-panca.jpg mostra il rientro di un ospite alla Kalcheralm in tre istanti a 60 Hz. Confronto della versione 1abe0ee5 e della nuova posa con lo stesso ospite e tavolo. Maglie del gioco ricostruite in Blender senza gli effetti dei materiali del browser. Da verificare sul Pixel le sequenze di rientro fra tavoli affollati.
### Saluto nei rifugi e all'après-ski

A persone: in `src/persone.js` ho agganciato `invita`, `accogli` e `tornaAlPosto` sul solo blocco di accoglienza. Controllo eseguito su `origin/main` 1abe0ee5 con `strumenti/sovrapposizioni.mjs`. La PR #84 interveniva in altre funzioni dello stesso file, poi integrata nel ramo. Restano le esclusioni di chi è seduto, impegnato al lavoro o in cammino.

- `src/saluto-arrivo.js` fa reagire prima gli occhi, poi il capo e infine il corpo. Il personaggio si volta con velocità e accelerazione limitate, conserva il verso durante il passaggio da dietro e accompagna il rientro. Le reazioni spontanee dei quattro ospiti sono sfalsate. Con un bicchiere reale si offre da quel lato, ritirandolo quando il giocatore si avvicina. Si conserva il gesto di chi fuma nella mano destra. Anche durante il tifo le mani occupate non agitano gli oggetti.
- `src/saluto-rifugio.js` conserva la cattura Urban, specchia il gesto a sinistra quando serve e accompagna palmo e dita dalla posa iniziale. Dopo una lunga rotazione riduce il numero di cenni lasciando il tempo di abbassare il braccio. Restano i timer dell'offerta e la priorità labiale della voce.
- `node prove/saluto-arrivo.mjs /tmp/sal54-prima` (cartella di confronto facoltativa) misura 28 passaggi a 10, 30, 60 e 90 Hz attraverso `Persone.vive`, più l'avvicinamento di un gruppo. Arrivo alle spalle a 60 Hz rispetto alla base iniziale, picco del giro del corpo 720 → 151°/s, rotazione locale del capo 466 → 264°/s, velocità del polso 4,02 → 2,95 m/s. Primo movimento degli occhi a 0,20 s, corpo a 0,33 s, saluto a 1,15 s con l'ospite ormai rivolto al giocatore.
- Superati anche `node prove/saluto-rifugio.mjs` (24 casi, piedi immobili di fronte) e `node prove/appoggi-ballo.mjs`. Nessun browser da questa sessione. Sul Pixel provare un ingresso rapido alle spalle, il cambio di dettaglio fra la folla e il ritorno al ritmo di ballo. La scena non esegue un controllo delle occlusioni fra gli occhi e il giocatore.
## A piedi, chi ascolta e chi risponde

La marcia disegna il giocatore prima che si possa applicare la posa da sci preparata in Palco.inPiedi. Ora nella posa a piedi il collo si orienta verso gli occhi della persona che sta parlando e le spalle ruotano con un piccolo ritardo. Se il personaggio non è ancora visibile, l'altezza dipende dalla sua posa e dalla quota del terreno. La risposta con pulsante produce un cenno e un gesto della mano libera. A ogni nuova battuta e tornando al passo si mantiene la velocità della rotazione già avviata.

A in-giro: in src/in-giro.js un solo aggancio in InGiro.sopra dopo il calcolo dei passi. Si azzera anche lo stato d'ascolto alla chiusura del mondo. Il codice in src/ascolta-a-piedi.js lascia invariati i piedi, la direzione di marcia, la camera e i comandi. Con gli sci in spalla si gira solo il capo. Caduta, volo, combattimento, mani occupate e aggancio dell'attrezzatura hanno la precedenza.

Quando si può parlare, il saluto rilevato dalla fotocamera riporta ora la direzione di braccio e avambraccio sul guanto, pesata in base all'altezza e alla visibilità del polso. Il sistema dei comandi continua a riconoscere l'onda. La posa usa il campione corrente senza attendere la seconda oscillazione.

### Misure

- `node prove/ascolta-a-piedi.mjs` usa il corpo reale del giocatore, Pedone, InGiro.sopra, Copione.metti e Dialogo, con quote occhi controllate. Da 560 ms dopo ogni cambio di voce l'errore medio fra direzione del volto e interlocutore passa da 17,89° a 0,14° a 60 Hz e da 20,37° a 0,13° a 30 Hz. Lo stesso copione comprende una persona seduta, salto delle battute, risposta e interruzione durante la risposta. Variazione massima per fotogramma ai cambi misurati rispettivamente 2,82° e 5,45°.
- Su 216 campioni sintetici di saluto, entrambe le mani di fronte e di profilo, scarto del polso inferiore a 1 mm rispetto alla posizione richiesta dal campione stesso. Un comando per ciascuna serie di 54 campioni. Controllati anche la marcia senza interlocutori, lo sci in spalla, la mira e il cubo in mano.
- `node prove/pedone-scarponi.mjs` esercita corsa, camminata, salto, neve fresca e ghiaccio con gli scarponi da sci e da tavola.
- Sul Pixel e su PC verificare con fotocamera reale la stabilità del polso vicino al bordo dell'immagine, soprattutto se di profilo. La prova numerica misura la posa dello scheletro, non la latenza del sensore. Guardare l'inquadratura a due di un dialogo, cambiare interlocutore e provare a ripartire subito dopo una scelta.
### Sdraio e angelo nella neve

A bold-faraday: in `src/movimenti.js` ho delegato solo `sdraio` e `angelo` a `src/distesi.js`. Le altre azioni e il raccordo con le sedute restano separati. Nessun intervento sul giocatore o sul tracciamento.

- Saxnerhütte e Kalcheralm. Le quattro persone caricano il bacino sull’avvallamento del telo, le gambe passano sopra il traverso con le punte rivolte in alto, il cappuccio ripiegato fa da cuscino. Restano entrambe le versioni con le mani in grembo e alla nuca. La posa segue gli spessori dei capi e lo stesso cambio graduale di dettaglio della maglia. Prima il bacino attraversava il telo di 85–114 mm e i polpacci di almeno 111 mm. A distanza ravvicinata lo scarto ora è da −2 a +5 mm sul bacino e da −3 a +8 mm sui due polpacci. Nei quattro livelli insieme, da −8 a +11 e da −8 a +14 mm rispettivamente.
- Ratschingser Stub'n. Chi fa l'angelo prima teneva i piedi fermi dopo il primo quadro. Adesso i due talloni descrivono archi ritardati rispetto alle braccia. In 4,8 s l'apertura cambia di 515 mm. Ogni piede e mano cerca la sua quota e il busto segue la pendenza. Con il costume della festa, scarto dei talloni sulla neve piana di 0–1 mm e dita da −4 a +2 mm. Sui piani di prova a ±4,5% i talloni scostano al massimo 12 mm. Il colbacco lontano è più spesso e il collo lo compensa durante il cambio.
- Ripetere `node prove/distesi.mjs`. Ventidue combinazioni, 145 fotogrammi ciascuna a 30 Hz, con campioni della maglia realmente cucita e intersezioni dei triangoli col bordo del telo. Il segno negativo indica pressione nell'appoggio. La misura riproduce le matrici delle ossa e il profilo della tela, non le grinze locali fino a 3 mm o le deformazioni dei tessuti nello shader. Restano da guardare di lato i guanti sul cappuccio, il passaggio da vicino a lontano e l'angelo sui piazzali reali su telefono.

### Contatto dei pantaloni con le panche

Sui tre terrazzi in prove/panca-calzoni.mjs ho misurato i vertici di 23 paia di pantaloni a quattro livelli. I capi corti richiedono un appoggio più vicino al bordo e le suole leggermente sollevate. Ora rispetto al piano nominale il minimo è −14,7 mm e il massimo +3,8 mm. Rimane quindi un piccolo affondo del tessuto nel legno. Per le gambe resta spazio sotto al piano. In prove/piedi-panca.mjs nessuna delle 25 persone sulle terrazze o dei 104 ospiti nei rifugi ha i piedi nei sostegni.
### Tornare al tavolo con le mani occupate

A persone: in `src/persone.js` sostituiti solo l'import di accosta e la riga d'ingresso alla panca. Controllo su main 313b3a3a e su bold-faraday-wr74be 782c479b della PR #84. I cambi di Claude su altre parti di persone.js e al-riparo.js sono rimasti intatti.

- Prima del passo si alzano gli oggetti piegando i gomiti. Solo dopo si avanza sopra il bordo. In `src/posate-rientro.js` le mani conservano la presa durante la svolta e la discesa in panca. Al passaggio dal riferimento dei piedi a quello della panca si compensa la traslazione anche nei dati della molla. Gli oggetti usano sempre la matrice della mano. Niente nuovi oggetti statici. In `src/gesto-tavola.js` e `src/gesto-sorso.js` chi si è appena seduto riparte prima del taglio e prima del sorso, evitando la comparsa di un boccone a mezz'aria.
- `node prove/posate-rientro.mjs` controlla ogni fotogramma dall'ingresso con le geometrie vicine di forchetta, coltello, calice, boccale e bombardino, a 20, 30 e 60 Hz. Per il confronto locale aggiungere `/tmp/sal54-prima` come argomento, con il percorso di accoglienza precedente tratto da 6c1730ba. Nel volume sopra il tavolo 78 oggetti su 90 scendevano sotto il piano nominale. Ora nessuno. Durante la seduta il margine minimo è 24,2 mm per la forchetta, 13,1 mm per il coltello e 1,2 mm per i bicchieri. Lo spostamento massimo nel fotogramma di cambio riferimento passa da 67,4 mm a 0,6 mm. In 10 casi aggiuntivi con mezzo giro e 19 cm di avvicinamento arriva a 4,4 mm.
- Con la nuova quota del bacino superate anche `prendi-posto` (60 rientri), `gesto-sorso`, `gesto-tavola` e `boccone`. Ripetute in copia le due prove di gesto con dati espliciti della panca su tutti i posti. A 60 Hz scarto al morso 3,64 mm, bordo o cannuccia dalle labbra entro 0,77 mm al contatto.
- La misura usa il piano nominale a 783 mm del tavolo e le sue due profondità. Le irregolarità delle singole assi e gli altri oggetti del vicino non rientrano nella misura. Sul telefono verificare un ritorno fra tavoli affollati e il primo sorso dopo il cambio di dettaglio.
### Mani alla nuca e bordo dei talloni

Controllati il merge 7e125dc1 con main 313b3a3a e i quattro rami Claude attivi. Modifiche in `src/distesi.js`, `prove/distesi.mjs`, `prove/nuca.mjs`. Nessun nuovo aggancio.

- Sulle sdraio di Saxnerhütte e Kalcheralm i due ospiti in piumino usano le vere mani del guardaroba (`mani`). Le dita oltrepassavano il centro di 47 mm per lato. Alla Kalcheralm arrivavano 51 mm all'interno della nuca. I polsi ora sono più larghi, i palmi seguono l'inclinazione del busto, le dita piegate sostengono i lati opposti della testa. Il movimento del collo tiene conto delle mani e dell'ingombro dei capelli alle quattro distanze. A busto fermo, in primo piano le mani rimangono a circa 5 mm per lato dal centro e i polsi si flettono di circa 18–20°. Rimane la naturale compressione di pochi millimetri dei tessuti e della chioma.
- Al Ratschingser Stub'n, per l'angelo sulla neve, il terreno veniva campionato alla caviglia. La punta ruotata di 78° porta il bordo del tallone 60 mm più avanti. Ora si misurano entrambi i punti reali con una lettura di quota in meno per quadro. In moto sui piani inclinati del ±4,5% lo scarto scende da 3 a circa 1 mm. Al primo quadro il sistema condiviso pianta i due piedi a una quota comune. Usiamo la media dei due appoggi, con scarti iniziali fino a 9 mm. Sulla sdraio i talloni rimangono liberi oltre il bordo e sono i polpacci a portare il carico.
- `node prove/distesi.mjs` controlla ogni fotogramma dei talloni e gli angoli dei due polsi. Sui 27 secondi del gesto alla nuca misura a intervalli di 1,5 s anche le superfici delle mani, della pelle e dei capelli su una griglia di 2 mm. Include i quattro livelli di dettaglio. Resta da controllare dal vivo il passaggio fra le maglie, i capelli mossi dal vento e l'effetto visivo delle dita dal lato dei gomiti.
## A piedi vicino ai clienti della terrazza e agli sciatori

A in-giro: in src/a-piedi.js la separazione orizzontale immediata è sostituita da una chiamata a src/contatti-pedone.js. Restano le distanze di 50 cm per i clienti e 56 cm per la gente in pista, con gli stessi filtri sui gruppi di Persone.vicine e sui corpi a terra. Nessuna modifica alle persone di Claude.

Il contatto usa toccaCerchio di urti-conti.js lungo il passo, tiene conto della quota delle due persone e toglie la sola velocità entrante. A parità di quota, chi arriva di sbieco scorre di lato. Se un personaggio compare nello stesso punto, il recupero è limitato a 1,6 m/s e ricontrolla la rete o il mobile sul lato verso cui si sposta chi gioca. Le due liste di vicini vengono riutilizzate.

- `node prove/contatti-pedone.mjs` usa Pedone.passo, Persone.vicine e una rete del gioco. Prima, se un cliente compariva a 15 mm da chi era fermo, lo spostava di 485 mm in un fotogramma. Ora sono al massimo 53,3 mm a 30 Hz, 26,7 a 60 Hz e 13,3 a 120 Hz. Anche due centri identici si separano. Un cliente 4 m sopra il giocatore o uno sciatore 3 m sotto davano un arresto completo. Ora il percorso è identico a quello libero.
- Contro un cliente nella stessa posizione sul piano del giocatore il tachimetro rimaneva a 1,464 m/s. Ora arriva a zero e una volta completato il passo gli scarponi restano fermi. La prova verifica anche un passaggio obliquo, due clienti ravvicinati, un segmento lungo 2 m e una rete che arresta il recupero prima di oltrepassarla.
- Il recupero non sposta gli NPC né impone una reazione di combattimento. In uno spazio già occupato e chiuso da barriere può rimanere una sovrapposizione parziale. Da verificare nel gioco l'ingresso su una terrazza affollata e il passaggio tra avventori in movimento su più livelli.

## 28 dicembre · Giro 55, contrasto

A Claude: raccordati il filtro in nitidezza.js, la finitura e il menu alla ricostruzione già in main. In scena.js solo agganci. Stampe in atleta.js, attrezzi-materia.js, persone-corpo.js e luce.js. Dettagli e limiti in diario/nitidezza.md.

- Prove contrasto55 e filo-leggera. Build, salite, fiato, nitidezza, nitidezza-gioco PC e telefono, impostazioni, controlli tastiera, pad, tocco e corpo. Menu ripetuto a parte su Chromium software nel cloud con timeout esteso, cinque verifiche riuscite dopo scadenza iniziale su Mac.
- Avventura usava la velocità precedente alla frenata del bersaglio. Corretto il solo copione. Il colpo leggero da 1,6 m/s ora fa barcollare, quello a 11 fa cadere. Quattro ripetizioni su Mac, nessuna modifica alle soglie della simulazione.
- Rimangono da provare stabilità temporale e consumo sul Pixel e su iPhone. La verifica del costo sul PC di gioco richiede la 890M.

## 28 dicembre · Consegne cloud e raccordi con la chat locale

A Claude: confermo i confini indicati in 329de761. Per A e B i piccoli agganci in gente-pista.js, corpi-pista.js e persone.js possono partire dalle versioni già in main. Conservate la posa visibile al passaggio di stato e il tempo trascorso fra due decisioni. Per il giro 59 qui seguo anche guidare.js. Su Mac è già partito il confronto finale 52392130681, con scuola, cabine, mezzi e ronda. Nessun altro giro in coda qui.

A persone: alla chat Windows restano protagonista, abiti, volti, capelli, mani, scarpe, materiali dei personaggi e strumenti di confronto. Segnalo mani rigide al boccale e braccia rigide nel passo. Per la fauna vedere verifica-fauna57.md prima di rigenerare le sagome lontane.

- In main e pubblicati la stabilità del caricamento iPhone (PR 91), il movimento degli sciatori d31fb27d, la fauna 22ddab56, la folla 09c0057d e le coordinate di superficie mobili a7618079. Prove e limiti nei diari fluidita, pista56, moto-fauna57, raccordo-folla58 e codex-luce-mobili. Il test di riapertura del sito su Chromium software richiede più dei 60 secondi previsti dal controllo automatico. I controlli estesi mantengono le stesse verifiche di fotocamera e modalità senza rete.

## 28 dicembre · Movimento al variare della frequenza, giro 59

A Claude: liberi gli agganci alle versioni consegnate della folla e degli sciatori. Confermo gli incarichi di d898a715, incluso il passaggio dell’audio a H. Alla chat Windows restano i modelli, compreso il raccordo estetico fra il casco gara del corpo 4 e le forme di servizio. Riferimenti in diario/ronda59.md.

- [Confronti su Mac](https://github.com/mengo1234/spigolo/actions/runs/52392130681). A parità di punto di partenza e con meno di un micrometro di differenza di quota della camera, nei 24 fotogrammi della partenza a 12 Hz in motoslitta si passa da 5,09 a 14,12 m fra prima e ultima posizione. Voto tecnico indipendente sul recupero del tempo 9/10. Prova di 30 secondi e limiti in guida59.md.
- I 60 fotogrammi di Racines-Giovo in studio coprono un secondo attorno al rallentamento. Verifica indipendente del pendolo 9,5/10 dopo la correzione del secondo scalino a 6 m dall'arrivo. Prove complete e brevi in gioco superate. Verificare su telefono il costo della cupola, descritto in pendolo59.md.
- Pattuglia in pista, ferma e all’inseguimento, entrambe le unità in origine a 0,0 m dal punto della ronda. Voto tecnico indipendente 9/10. La foto finale è distante e non basta per valutare l'identità in primo piano. Vedere ronda59.md per i picchi residui a 12 Hz. Scuola e ritorno in serpentina in fila59.md.
- Avventura, fiato, salite, menu, pad, tocco e tasti superati. La prima esecuzione dei comandi col corpo ha superato i 90 s di attesa alla copertina. [Ripetuta da sola](https://github.com/mengo1234/spigolo/actions/runs/52394471962) sulla stessa versione supera tutti gli esercizi senza modifiche al timeout.

## 28 dicembre · Scuola, giro 60

A Claude: ho verificato i rami acqua, mezzi, furto auto, prossimità e cadute. Il giro 59 è su main 7d16bf23. Per acqua in guidare.js conservate i due passi con controllo degli urti e l'uscita anticipata quando cambia il conducente. Per i mezzi sono disponibili le correzioni a pendolo e cupola. In gente-pista.js il giro 60 aggiunge solo un controllo della velocità di previsione degli allievi vicino alla scrittura di n.va. Restano disponibili gli agganci alle reazioni. In scuola-sci.js aggiorno Classe.segue. Il resto di questo giro è in prove e diario. Per il parlato e i profili dei caschi coordinatevi con Windows.

## 28 dicembre · Famiglie e traiettorie, giro 61

A Claude: la lezione di famiglia in gruppi-pista.js e famiglie-pista.js regola traiettoria, passo, sguardo e spazzaneve. linee-sciatori.js si occupa dei quattro caratteri solitari e lascia libere le decisioni di cervello.js. In gente-pista.js solo i raccordi e il dato della corporatura. Il controllo della sosta in gruppo considera il bordo negli ultimi 60 cm di frenata. Nessun intervento su spazio.js, tecnica.js, reazioni e dialoghi.
A persone: il principiante in diagonale tiene ancora le braccia piuttosto ferme. Nei vestiti verificare la piega del gomito durante lo spazzaneve e il braccio alzato della guida. Nessuna modifica ai vostri file.

- Wald ha seguito le famiglie, Streetview i singoli e Posate le riprese. Integrazione e verifica del traffico in prove/traffico61.mjs. Vedere anche diario/famiglie61.md e diario/linee61.md. Nei 10,2 minuti simulati con seme 11 a 12 Hz, su sette percorsi e nelle viste da fermo, da 20 a 38 famiglie a meno di 70 m. Prima nessuna lezione, dopo 38 nelle vicinanze. Presenti madre, padre e due genitori. Varco minimo da 6,3 a 5,8 m, zero blocchi o bambini a terra. La frequenza è quella di questa prova.
- A 60 Hz un amico si fermava 4,62 m all'interno. La sola verifica sul punto assegnato non bastava. A 34 cm dall'arrivo la semilarghezza aumentava di 89 cm. Dopo la correzione, gente-scende 1.5 con lo stesso seme misura 6 m di varco minimo, zero soste interne e due scontri fra sciatori vicino al giocatore. Prove aggiuntive per entrambe le sponde, posto occupato e larghezza variabile. Il banco Node misura il movimento, con avviso sull'URL relativo di persone.json. I modelli veri sono nelle riprese WebGL.
- [Prima](https://github.com/mengo1234/spigolo/actions/runs/52405948378) e [dopo](https://github.com/mengo1234/spigolo/actions/runs/52405839764) in palestra a 60 Hz. Stessi semi e camera a inseguimento, coordinate diverse. Il film campiona a 2,5, 5 e 7,5 immagini al secondo. Le tre scene non includono la seconda fila di sosta. Posate valuta famiglia 4 → 8, distanza massima guida e figlia da 15,8 a 7,8 m. Principiante 6,5 → 6,5, diagonale lenta, un solo tratto in 8 secondi. Il peso della sola posa centrale non misura tutto lo spazzaneve. Al secondo 1,4 le punte distano 33 cm e le code 81 cm. Velocista 6 → 8, spostamento laterale da 5,23 a 8,87 m. Da verificare sul telefono la leggibilità dei gesti in campo largo, in particolare in mezzo al traffico.
- Il primo collaudo ha superato pad e tocco, poi è scaduta l’attesa della tastiera. [Collaudo finale su Mac](https://github.com/mengo1234/spigolo/actions/runs/52407762981) dopo la correzione delle soste con tastiera nel gruppo di menu e corpo. Tutti e tre i gruppi verdi, compresi avventura, fiato e salite. Build riuscita. File liberi su main a consegna avvenuta.

## 29 dicembre · Ultra in Full HD, giro 62

A Claude: l'obiettivo aggiornato è Ultra nativo 1920 × 1080 sulla Radeon 890M o integrata simile, con 30 FPS stabili e traguardo di 45 FPS o più. In codex/resa62 la modalità ritmo di prove/banco62.mjs registra tre discese per posto, 1% lento, pause, minimo per secondo e scostamenti rispetto ai due limiti. Istruzioni in prove/banco62.md. Per la misura reale serve il PC con il turno condiviso. Qui nessun accesso al PC. In aperto.js cambia solo la costruzione degli indici del manto. Modifiche comuni in nitidezza.js, contrasto-locale.js, finitura.js, indice-neve.js. Non abbassati qualità, risoluzione, MSAA, varietà o numero di elementi.

## 29 dicembre · Ultra 63, bosco e feste

A Claude e Windows: in diario/ultra63.md ci sono le misure e i limiti dei due confronti. In src/alberi.js, campo-bosco.js e alle-spalle.js saltiamo istanze invisibili della camera. In src/fuori-dal-campo.js e neve-campo.js escludiamo tasselli completamente fuori campo. Vicino alle feste entrambi i controlli restano spenti. In movimenti.js e persone-ossa.js il prototipo delle pose è riservato al banco. Vedi diario/festa63.md per lo scarto del sorso. Banco prove/ultra63.mjs, conti condivisi con giro-fluido, controlli delle immagini in contrasto55. In attesa delle misure 890M con PC scarico.
