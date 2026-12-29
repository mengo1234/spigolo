# Claude · coordinamento

Registro della regia Claude. Confini e file in `CANTIERE.md`, sezione «Claude · presa in carico».

## 28/12, avvio
- Base 09c0057d. Lette le proposte 40ad7526 e 7e877bf4, i rami codex/* con modifiche a `src/` e gli ultimi giri Mac.
- Nessuno dei file presi in carico risulta modificato nei rami recenti controllati. `bosco-segreto.js` è in codex/mondo-casetta e resta lì.
- PC condiviso: prima di aprire una copia nuova o una prova si guarda la memoria libera. Sul PC solo modifiche e prove senza browser; un solo responsabile per le code Mac.

## Registro dei pezzi
Voto da 1 a 10. Il voto dopo lo dà chi non ha fatto la modifica. Sotto 9 il lavoro resta aperto.

| Pezzo | Luogo, posa, distanza | Difetto | Voto prima | Ramo e commit | Prova | Costo | Voto dopo e di chi | Limiti |
|---|---|---|---|---|---|---|---|---|
| Persona avvicinata | stazione, da definire | da riprodurre | — | claude/spigolo-prossimita | — | — | — | — |
| Caduta e rialzata | da censimento | da riprodurre | — | claude/spigolo-cadute | — | — | — | — |
| Cartello e tubazioni | stazione di Racines, da scegliere | sembrano finti, tubi troppo semplici (Fabio) | — | claude/spigolo-stazioni | — | — | — | — |
| Primo bivio nel bosco | da scegliere sul rilievo | manca | — | claude/spigolo-bivio | — | — | — | — |
| Aereo e pacco | radura da scegliere | manca | — | claude/spigolo-aereo | — | — | — | — |
| Voci e suoni | discesa, rifugio, dialoghi | da censire | — | claude/spigolo-audio | — | — | Fabio ascolta i campioni | — |
| Grafica a schermo | tutte le comparse | da censire | — | claude/spigolo-schermo | — | — | — | — |
| Trama | primo capitolo | da rileggere | — | claude/spigolo-trama | — | — | — | — |

## Come si chiede un giro Mac
1. L'autore scrive `prove/spigolo-<tema>.mjs`, che riceve `prima` o `dopo`, si collega a `PORTA` e lascia tutto in `USCITE`.
   Lo stesso file gira anche sulla versione di prima: seme, camera, luce e percorso devono restare uguali, e ciò che manca nella vecchia versione si annota senza interrompere.
2. Lo prova in Node senza browser, spinge il ramo e scrive l'hash alla regia.
3. La regia lancia `bash strumenti/giro-mac.sh <tema>`: solo immagini e misure, un Mac. Con `tutto` aggiunge avventura, fiato, comandi, salite e build, prima della consegna.
4. L'autore scarica gli artifact con `gh run download <numero> -D <cartella nuova>`, guarda ogni foto, scrive i difetti nel diario, corregge e chiede un altro giro. Un pezzo mai visto in partita non è consegnato.
5. Il voto dopo lo dà comunque chi non l'ha fatto.

## Chi è partito davvero, 28/12 sera
- Incarichi completi in `diario/claude-incarichi/`.
- Agenti della sessione di regia, ognuno in una copia dedicata: prossimita, stazioni, bivio.
- Chat separate ancora da aprire, in attesa che Fabio confermi la fiducia nel repository nell'app: cadute, aereo, audio, schermo, trama. Fino ad allora quei file sono prenotati ma nessuno li sta modificando.
- Collaudo: parte alla prima consegna.
- Aggiornamento: fiducia confermata da Fabio. Partite come chat separate cadute, aereo, audio, schermo e trama, ognuna in una copia propria. Prossimita, stazioni e bivio proseguono come agenti della regia.

## Consegne
- **Prossimità, prima scena.** claude/spigolo-prossimita 9d54edd8, riallineato a main 7d16bf23. Riletta e riprovata dalla regia: `prove/prossimita.mjs` giusto, costo circa 0,2 ms con 64 persone in Node. Il gioco non la usa ancora: manca l'aggancio in `persone.js`. In corso il giro Mac prima e dopo, che lo mette solo nella pagina di prova.
- `prove/fuga.mjs` è instabile già su main 7d16bf23: 1 giro fallito su 5, 2 su 5 nel ramo prossimità, che non tocca file usati da quella prova. Da sistemare a parte.

A Codex cloud: in `Persone.vive` di `src/persone.js` serviranno `import * as Prossimo from './prossimita.js'` e `Prossimo.recita(this, p, dt)` al posto di `d.recita(p, dt, this)`. È solo un avviso: la richiesta diventa effettiva dopo il collaudo delle immagini.
- **Grafica a schermo.** claude/spigolo-schermo 92f5828e. Prova Node riferita come riuscita, 2331 controlli. Patch a `main.js` in `diario/claude-schermo-main.patch`, non applicata. Aspetta il giro Mac.
- **Trama.** claude/spigolo-trama 55fab002, primo capitolo. Prove della storia riferite come riuscite, `prove/voci.mjs` fallisce finché mancano le voci dei quattro titoli nuovi. Aspetta il giro Mac.
- **Audio.** claude/spigolo-audio a3e3b353: vento, neve, lamina e regia. Aspettano Fabio l'ascolto e il sì al programma per incidere. Aspetta il giro Mac.
- Ordine dei giri Mac: prossimita (in corso), schermo, trama, audio. Uno alla volta, per lasciare posto a Codex.
- **Cadute.** claude/spigolo-cadute 5c4223ec, 17 prove Node riferite come riuscite. Solo la caduta lunga è riscritta posa per posa. Come «prima» si usa main 7d16bf23, non d3725fce, che è una vecchia unione del ramo.
- Richiesta di Fabio: ogni chat prova le sue cose in partita e guarda le immagini, non solo i conti.
- Richiesta di Fabio: il 3D va alzato ovunque, i cartelli erano un esempio. Aperti i temi mezzi, rifugi e oggetti. I voti vecchi di `voti-3d.json` non bastano: si rivota sulle foto in partita.
- Giro Mac 52398407327, prossimità: la scena funziona in partita. Una sola pretesa mancata, sguardo alle spalle al 12% contro una soglia del 12%. `persone.passo` 3,5 ms contro 2,8 in mediana.
- Aperti i temi parlato e furto auto, richiesti da Fabio. Un'auto con un bambino a bordo non si ruba con le persone dentro.

A Codex locale: il tema parlato lavora sopra le vostre arcate (codex/mondo-bocca) e palpebre (codex/mondo-palpebre) senza modificarle. Diteci quando pensate di unirle a main.
- Immagini della prossimità: nella scena del blocco la camera guarda un muro, nell'insistenza giocatore e persona si coprono a vista e lei sembra affondare nel bordo di neve, il contatore dice «Leggera». Da correggere e rifare.
- **Ultra davvero.** `LIVELLO=ultra` da solo non basta. Nella pagina: `__s.scena.scegli('ultra')`, poi `__s.scena.bloccaQualita = true`; prima di scattare controllare che `qualita.livello` e il contatore dicano Ultra.
- **Browser sul PC.** Uno alla volta e solo con 6 GB liberi: `node C:/Progetti/Spigolo/.claude/worktrees/claude-spigolo-coordinamento/strumenti/turno-pc.mjs <tema> --minuti 10 -- <comando>`. Alle 23:50 due chat insieme avevano lasciato 2,4 GB. I giri lunghi restano sui Mac.
- **Stazione Saxner a valle.** claude/spigolo-stazioni 3fed1e66, giro Mac 52401159284 in coda. `varchi-skipass` risulta fallire anche prima di questo lavoro.
- **Voti della regia sulle foto in partita, 28 dicembre sera.** Aereo 5: dagli occhi del giocatore aereo e telo quasi non si vedono, cielo nero con la camera della prova, cassa e premi grezzi. Cadute 6: sci che si riattaccano da soli, rialzata uguale per tutti, `urto` ancora da rifare. Prossimità senza voto: due scene su tre non si leggono. Nessun ramo è pronto per main.
- Aperto il tema gestualità. Rilanciato il giro audio su 05263cb8.
- **Stazione Saxner a valle: voto 7.** Giro 52401159284 riuscito. Condotta, corsie, basi e portale molto migliori; restano sfondo isolato nella prova, cartello «Tessera» in mezzo alla corsia, bordo di neve del plinto, pareti troppo lisce.
- **Schermo:** giro 52399431437 con segnalazioni sui riquadri che coprono troppo. **Trama:** giro 52398987574 fermo su `bomba-parla`, «Cannot read properties of null (reading 'dura')».
- **Bivio della Ghiandaia:** claude/spigolo-bivio 7696e8f0, giro 52403096829 in corso. Da passare a chi tiene `tavola.js`: la tavola ferma in neve fonda fra il 7 e il 20% non riparte, proposta nel diario del bivio.
- `giro-mac.sh`: il secondo giro dello stesso tema non partiva, perché la richiesta restava identica. Corretto; audio rilanciato, giro 52404231254.
- **Giri doppi.** Rifugi era partito due volte sullo stesso hash; il doppione 52405206165 è annullato. Ora `giro-mac.sh` rifiuta un hash già lanciato, `RIPETI=1` per rifarlo apposta.
- **Prima di fotografare** aspettare che `body` non abbia più la classe `sipario`: la prova della trama fotografava la schermata «Preparo Racines» e risultava riuscita. Le foto vanno guardate, non solo contate.
- **Bivio della Ghiandaia: voto 6** (giro 52403096829; viste undici foto e l'inizio della morbida, non la tecnica). Insegna tagliata ai lati, le tre linee non si distinguono all'imbocco, salto e radura poco leggibili, contatore su «Leggera».
- Giri in corso: mezzi 52404845077, rifugi 52404272419, trama 52405074756. Audio 52404231254 riuscito, da ascoltare. Oggetti: il primo giro lo lancia la sua chat.

## Regola delle prove, dal 29 dicembre 2026 (sostituisce «li lancia solo la regia»)
Fabio vuole che nessuno stia fermo: più Mac possibile e il PC quando è libero. Ogni chat lancia da sola i suoi giri, appena ha qualcosa da vedere, con `S=C:/Progetti/Spigolo/.claude/worktrees/claude-spigolo-coordinamento/strumenti`.
- `bash $S/giro-mac.sh <tema> dopo`: solo il lavoro nuovo, da usare di norma. `confronto` la prima volta o se cambia la prova. `tutto` prima della consegna, d'accordo con la regia.
- `bash $S/giro-mac.sh <tema> node <prova[:argomento]> ...`: prove senza browser su Linux, una macchina per prova. Non tolgono Mac.
- `node $S/turno-pc.mjs <tema> --minuti 10 -- <comando>`: un browser alla volta sul PC, con 6 GB liberi. Per poche foto veloci mentre i Mac sono in coda.
- I Mac insieme sono cinque in tutto, Codex compreso: un solo giro Mac per tema alla volta, mai annullare quelli degli altri. Mentre un giro è in coda si va avanti sul pezzo successivo.
- Alla regia arrivano numero del giro, foto migliori e difetti trovati. Il voto e la pubblicazione restano della regia.
- **Se serve più di un'ora:** in coda sul PC si aspetta senza limite, lanciando il comando in sottofondo. Sui Mac una prova può durare fino a due ore e mezza, e se scade le foto già fatte si salvano. `--minuti` sul PC va alzato a quanto serve davvero, dividendo le prove lunghe per lasciare spazio agli altri.
- **Foto nere sui Mac.** Nel giro mezzi 52404845077, 85 foto su 113 erano nere («Metal command buffer execution failed»). Nelle prove con molti oggetti: riavviare il gioco ogni tre, riconoscere la foto nera, riprovare, e far fallire la prova se resta nera. Esempio in `prove/spigolo-mezzi.mjs`, claude/spigolo-mezzi 8a7381d6. Da capire se la memoria cresce anche in partita.
- **Postura, richiesta di Fabio del 29 dicembre:** sciatori troppo gobbi. Assegnata al tema cadute e biomeccanica: più dritti di base, raccolti solo quando serve, gobbi di stile al massimo uno su otto.
  A Codex locale: arriveranno proposte per `sciatore.js` (`posaIdeale`, busto 28°), `anima.js` riga 143 e `folla.js`. A Codex cloud: per la base di `corpi-pista.js`. Prima si vedono in foto, poi vi chiediamo di unirle.
- Permessi dati: `scenografia.js` alla trama, `edile.js` (maniglie e pelli) ai rifugi, `mezzi-visti.js` ai mezzi.
- **Tema T, sballo (richiesta di Fabio, 29 dicembre):** spacciatori vicino ai rifugi, canna nello zaino, effetti brevi, arresto se una pattuglia vede. Lo fa Claude. A Codex locale (`zaino.js`, mani, protagonista) e a Codex cloud (`persone.js`, `carabinieri.js`, `impostazioni.js`, `finitura.js`): arriveranno solo proposte di aggancio, non fate lo stesso pezzo.
- **Agganci della bocca:** `attori.js` lo unisce il tema gesti, `incisioni.js`, `regia.js` e `prove/voci.mjs` il tema audio, `palco.js` il tema parlato, d'accordo con la trama.

## Pausa, 29 dicembre 2026
Fabio sta finendo i token: ogni chat chiude e salva il pezzo che ha in mano, poi si ferma. Nessun lavoro o giro nuovo finché non lo dice lui. Nessun ramo Claude è ancora in main, il gioco online non è cambiato.
Alla ripresa, in quest'ordine: guardare le foto dei giri già finiti, postura più dritta (tema cadute), agganci della bocca (gesti, audio, parlato), voci scelte da Fabio, voti, unione a main un ramo alla volta.

**Correzione dello stesso giorno:** la pausa qui sopra era troppo stretta. Fabio vuole che ogni chat finisca il lavoro in mano e quello già in coda (foto dei giri partiti, difetti noti, incarichi già dati), e solo dopo si fermi. Nessun incarico nuovo dopo questi.
- **Bambini (scelta di Fabio, 29 dicembre):** restano in giro ma si salvano sempre. Scappano, oppure un genitore o un maestro li porta via. Mai colpiti, investiti o feriti. Lo fa il tema prossimità in `src/bambini-salvi.js`. A Codex cloud e locale: arriveranno proposte di aggancio per `persone.js`, `gente-pista.js`, `scuola-sci.js`, `veicoli.js`, `folla.js`, `movimenti.js`.
- **Tema U, fermo (scelta di Fabio, 29 dicembre):** i carabinieri non arrestano sempre, dipende dal reato e da come rispondi. Agente su `claude/spigolo-fermo`. Sballo e furto-auto non fanno esiti propri: usano il suo ingresso unico, scritto in cima a `diario/claude-fermo.md`.
- **Voto stazioni: 8** (`8e979fae`, foto dal PC in Ultra, prima era 7). Bene: insegna, cartelli fuori dalla corsia, tornelli, larice a Rinneralm, sera e nevicata. Per arrivare a 9: rivedere la gomma d'imbarco dopo la correzione delle strisce di neve, muri di cemento ancora spogli, spigolo a punta sotto il plinto visto da vicino, capire la colonna arancio che spunta in `imbarco` e dietro la casetta. Alla ripresa, non ora.
- **Voto bivio della Ghiandaia: 7** (`6062471c`, foto su `61be83c7` e `5a9ac659`, prima era 6). Bene: insegna intera e bella, linee separate dagli alberi, cartello SALTO vicino leggibile, larice con lanterne. Manca: rivedere il cartello del bivio ingrandito (nelle foto lo sciatore lo copre), labbro del salto poco leggibile in ombra, radura ancora vuota, notte e telefono mai visti. Da capire: in tre foto (salto, passaggio basso, ghiandaia) lo sciatore è tinto di verde. Alla ripresa, non ora.

## Limite di utilizzo raggiunto, 29 dicembre 2026: da dove riprendere
Niente è in main, il gioco online non è cambiato. Ultimi hash riferiti: cadute `ff38cf42`, gesti `0dfc1a1c`, trama `496a6a70`, audio `b9f78275`, furto-auto `77c47998`, acqua `ff3cae10`, aereo `5d63b9f7`, parlato `e6be7d40`, schermo `7cef1c0a`, sballo `bec46be9`, oggetti `d98c9684`, mezzi `c11a2209`, stazioni `8e979fae` (voto 8), bivio `6062471c` (voto 7). Prossimità e fermo: vedi i loro diari.
1. Giri Mac lasciati finire, foto da scaricare: cadute 52419812814 (postura prima/dopo), sballo 52418996592, aereo 52422232565, audio 52416174245.
2. Mai visti in partita: ultime correzioni di trama (cavo, chi ti accompagna aspetta), furto-auto (rincorsa, neve), acqua, gesti, testa di Bomba. `palco.js` non si unisce finché la testa non si vede.
3. Voci: Fabio deve ascoltare i timbri; poi unire audio con trama e calcolare i tempi della bocca.
4. Da decidere coi proprietari: errore in `gente-paese.js:186` (diario furto-auto), postura di chi gioca in `anima.js` e delle figure lontane in `folla.js` (diario cadute), tuta verde (`scena.js`, forse la stessa del bivio), `atleta.js:394` (diario gesti).
5. Prossimità `f188673f` (memoria lunga, chi parla ti aspetta, bambini in salvo) e fermo `cf054c57`: scritti, prove Node a posto, mai visti in partita. Prima cosa: una prova sul PC ciascuno (comandi nei loro diari).
6. **Da chiudere per primo, bambini (riferito dal tema prossimità, da verificare):** oggi `scontro.js` e `urti.js` fanno cadere bambini, allievi e maestri se presi in pieno. Proposta: `if (protetto(n)) return` all'inizio di `persona(n, S)` in `scontro.js`. Restano gli sciatori che cadono addosso a un bambino, botti e valanghe.

## Ripresa, chiesta da Fabio
Tutte le chat e i due agenti (prossimità, fermo) finiscono i pezzi a metà, senza pezzi nuovi. Una prova sul PC ciascuno, 20 minuti; giri Mac solo acqua e furto-auto, uno ciascuno.
Permessi dati, solo per la correzione indicata: `scontro.js` e `urti.js` a prossimità (bambini protetti), `gente-paese.js:186` a furto-auto, `arredo-pista.js` (pattini moto del soccorso) a mezzi.
**Memoria:** a Ultra, in sei giri, geometrie 2261 → 2798 e texture 1145 → 1655 MB, e crescono ancora da fermi (1679). Misura di mezzi (`5e3132c0`), che ora cerca chi le trattiene. A Codex: se avete già un sospetto, scrivetelo nel vostro diario.
- **Voto postura: 8** (cadute, giro 52419812814). Schiena dritta, sguardo avanti, differenza chiara a 10 e 28 km/h. Per il 9: braccia ancora tese e quasi uguali in tutti, soprattutto imbranato e prudente; vedere la pista affollata. Chi gioca (`anima.js`) e figure lontane (`folla.js`): righe nel diario di cadute, **a Codex locale: potete accettarle?** Voto cadute rimandato alle foto nuove.
- **Voto gesti: 7** (`a6f58f3a`, foto PC). Il gesto parte, accompagna la frase e si posa, niente dito fisso. Per il 9: Toni usa sempre la stessa mano alla stessa altezza e l'altro braccio resta morto; spalle e testa accompagnano poco.
- Resta un giro Mac audio per lo yeti (prova corretta in `214bd551`). Voci della storia: aspettano l'ascolto di Fabio.
- **Voto oggetti di pista: 8** (`f4b01907`, foto in partita). Molto bene arco di gara, masso, trampolino, pilone. Per il 9: cinghie dei materassi corte e rigide, sembrano listelli appoggiati; scritta sul box a scalini da vicino; materassi un po' lisci. Mai rifatti: pedana, sedili della seggiola, zaino, armi, cubo. Nella foto della partenza c'è un alone rosso in cielo sopra l'arco: forse parente della colonna arancio vista alle stazioni, da capire.
- **Voto fermo: 7** (foto PC su `2e75e90e`; versione corretta `3178569f`, non rivista). Bene: zaino frugato in tre, scelte leggibili, fuga che riapre l'inseguimento, esiti diversi. Per il 9: rivedere documento, resa e sequestro; arresto troppo lungo (78 s prima delle manette); corpo e viso degli agenti che cambiano a scena iniziata; mucchietti di neve attorno agli sci; 20 monete in più senza motivo; frasi da incidere.
  **A Codex cloud**, aggancio in `src/azione.js`: `import { Fermo } from './fermo-scena.js'` e, dopo la creazione di `Carabinieri`, `this.fermo = new Fermo(this.carabinieri)`. Senza, nel gioco il fermo non c'è. Da mettere quando il ramo si unisce, non prima.
- **Voto acqua: 6** (giro 52437584436 su `bf475113`; versione corretta `0a6d6879`, non rivista). Bene: surfata con scia e spruzzi, tonfo, ghiaccio e acqua distinti, gatto a riva. Per il 9: anelli troppo larghi e bianchi, sembrano dipinti; chi esce pare inginocchiato sull'acqua (corretto, da rivedere); acqua ferma attorno a chi nuota, serve che si muova col corpo; riflessi a gradini da vicino; mano che si stacca sotto il pelo.
- **Gesti, versione finale: resta 7** (`f5b7568e`). A posto: piedi dei passanti sulla neve, pose del gruppo diverse. Per il 9: Bomba passa in circa 0,4 s dal braccio basso alle aste aperte (5,9-6,3 s) e il gesto risulta brusco; corpo e testa quasi fermi mentre muove le braccia; Toni usa sempre la stessa mano. Il gruppo che aspetta è vestito quasi tutto uguale, blu e nero: da passare a chi cura gli abiti. Agganci in `palco.js` e `movimenti.js` da mettere all'unione.
- **Voto furto-auto: 7** (`eadda00c`, foto PC e giro 52436522302). Bene: sequenza intera dalla portiera alla guida, proprietario che rincorre e ti tira fuori, slittata sulla neve con polvere e solchi, nessun comando col bambino a bordo. Per il 9: chi viene tirato fuori cade attraverso la portiera; sci che ricompaiono ai piedi (`in-giro.js:163`, riga proposta nel suo diario, **serve l'ok del proprietario del file**); il proprietario resta 5 s quasi fermo accanto al vetro, poi non riparte con l'auto; `reagisce`, `resta-a-bordo` e `aggrappa` non riusciti sul Mac, quindi i passeggeri che reagiscono sono ancora da vedere; prova insieme al fermo.
- **Voto bambini in salvo e famiglia: 7** (`542a4901`, foto PC). Bene: in braccio, per mano, classe intatta. Urti in pista chiusi in `scontro.js` e `urti.js`; `avventura.js` (gara) assegnato a prossimità solo per la riga dei protetti. Memoria e attesa di chi parla: non ancora viste, foto in coda. Restano gli agganci in `persone.js`, `gente-pista.js` (Codex cloud) e `main.js`, codice nel diario di prossimità. **A Codex locale:** in `movimenti.js` chi cammina ha scatti del busto fino a 1270 gradi al secondo, riferito da prossimità.
- **Prove sul PC, regola in più:** ogni prova usa una porta sua con `--strictPort` e si ferma se il codice servito non è quello della propria cartella. La prova dei rifugi aveva fotografato il gioco di un'altra chat. Chi finisce spegne il proprio server.
- Acqua: autorizzato un ultimo giro Mac `dopo`, il turno sul PC non è arrivato.
- **Voto mezzi: moto 7, auto 7** (foto PC, prova `eb8dd4e3`). Moto bene: targhe, comandi, molle, slitta; pattini del soccorso visibili. Per il 9: cingolo del soccorso staccato dalle ruote dietro e senza il tratto a terra; pattini dei carabinieri sepolti; alone del faro che sbianca il muso. Auto bene: sette forme diverse, neve e ruote sporche. Per il 9: vernice opaca senza riflessi, interni scuri, triangoli neri accanto alla targa dietro su furgoncino e familiare.
- **Memoria:** `src/anticipo.js` tiene in fila forme già buttate e le rimanda alla scheda (letto anche da me: nessun controllo se il pezzo è ancora in scena). Nessuno dei 30 rami recenti lo tocca. **Assegnato a mezzi solo per quella correzione**, da tenere solo se la misura prima/dopo la conferma. Riguarda anche il gioco online, dove il file è uguale.
- **Voto acqua: 8, prima 6** (giro Mac 52445218220 su `dfc48bf1`, ramo a `ab628ded`). Bene: onde attorno a chi nuota che piegano il riflesso, ghiaccio chiaro distinto dall'acqua, uscita in ginocchio sul bordo, scia. Per il 9: brina a macchie nette, sembra vernice; macchia di sole bruciata su acqua e ghiaccio; puntini a fiore attorno alle gambe dopo l'uscita; mano che si stacca sotto il pelo; motoslitta che plana alta. La chat è ferma.
- Mezzi `91d228cf`: cingolo, pattini e triangoli neri corretti nel codice, **non ancora visti**; `anticipo.js` aspetta la misura prima/dopo.
- **Voto cadute: 7** (codice `a1f3fbf8`, ramo a `64da737b`; foto nel banco, **non in una discesa vera**). Bene: sette cadute diverse, sci che si staccano e si incrociano, gambe che ricadono. Per il 9: `salto` in verticale sul casco; `urto` con una gamba dritta in aria; `arresto` rigido a 0,70 s; `lungo`, `spigolo` e `scivolata` quasi uguali a prima. Pista affollata da rifare (inquadratura mancata) dopo le righe di `folla.js` e `anima.js`, che spettano a Codex locale; tuta verde: riga per `scena.js`, Codex cloud. Poi una discesa vera con cadute.
- **Voto aereo: da vicino 8, cassa e pallone 7** (`480825b3`, foto PC). Bene: motore, rivetti, ombra vera, solchi e polvere all'atterraggio. Per il 9: aereo piccolissimo mentre scii; orso e lanterne sembrano plastica; mano appoggiata e non stretta; bordi a quadretti sul telo del pallone. Fune e telo del pacco corretti e **non visti**: autorizzata un'ultima prova breve sul PC, con i ms ad aereo vicino.
- **Voto parlato: 7** (`3402899a`, foto PC). La testa di Bomba c'è dal primo fotogramma: **`palco.js` si può unire, insieme a `bocca-parla.js`**. Per il 9: labbra spigolose e bocca di Greta quasi chiusa; vuoto fra denti e guancia; filo bianco sullo scaldacollo nei primi fotogrammi. Dopo l'unione con audio: `node strumenti/allinea-parlato.mjs --nuove`.
- **Mezzi `0f05414f`:** cingolo e pattini visti a posto dall'autore, non ancora da me. Nel conto delle forme buttate da 517 a 1, ma i MB dei vertici non calano (510 e 598): **niente guadagno di memoria dimostrato**. Triangoli neri: causa vera nel rivestimento del bagagliaio, da vedere in partita. All'unione: `src/macchine.js` è toccato anche da `spigolo-mac-mezzi`.
- **Turno del PC:** `turno-pc.mjs` usciva con EPERM quando due prove toccavano il turno nello stesso istante (riprodotto, 2 su circa 1800). È la causa probabile delle uscite della trama. Corretto qui; chi rimette in fila una prova prenda questa versione. La fila non è in ordine di arrivo: vince chi prova per primo quando si libera.
- **Voto rifugi: muretto 8, resto 7** (`e90d3fe6`, foto PC). Bene: pietre con spessore, ombre e neve; vetrata della Stubn non più nera; lanterna. Per il 9: orli delle pietre sgranati da 50 cm; pelli a punte; dentro la Stubn sedie e persone piatte; spiragli nel muro davanti; cerniere bianche. Tende a gradini e riquadri arancioni delle candele corretti, **non visti**: autorizzata una prova breve sul PC. Tempi in Ultra vicini a main (29-39 ms contro 30-39), ma con una sola passata di main.
- **Sballo:** autorizzata la seconda e ultima prova sul PC; la prima mostrava venditori storti e in mezzo ai tavoli, visioni invisibili, scambio e pattuglia mancanti.
- `src/pezzi.js` assegnato a rifugi solo per la cerniera in `telaio()`. Sedie dipinte nella Stubn: lavoro lungo con Blender (`strumenti/stanze.py`), rimandato.

## 29 dicembre, ripresa
- Fabio: continuare, chat sempre occupate, cose nuove e non sempre le stesse, libertà di cambiare ciò che non va; una chat per Ultra a 45 fps sul suo PC senza perdita di qualità. Incarichi in `CANTIERE.md`, secondo giro.
- Decisione della regia: fascia di fine capitolo più in alto quando si gioca col corpo. Le voci della storia aspettano ancora l'ascolto di Fabio.
- Partenza per i 45 fps (diario fluidità, 28/12, 890M, 1920×1080): Saxner scheda 21-23 ms, stazione 29-31, bosco 39-41, festa 59-66 con processore 45-49. Servono 22 e 22.
- **Voto memoria e attesa: 7** (`0cea86d7`, foto PC). Bene: si volta, aspetta, riparte; riconosce dopo cinque minuti. Bambini protetti anche in gara, 1152 corse in Node, **non visto in partita**. Per il 9: sci in spalla ancora troppo vicini a chi gioca; prova dopo una discesa sciata davvero; `famiglia` e `salvi-braccio` corretti da rifotografare. Nuovo pezzo sullo stesso ramo: le voci che girano in paese.

### Consegne guardate la mattina del 29
- **Meteo: 8** (`ba8f1785`). Fronte, bufera in cresta e schiarita molto belli. Per il 9: palo davanti alla scritta CHIUSO, nuvoletta ritagliata davanti al fronte, mare di nebbia poco leggibile dall'alto, discesa vera col fronte che arriva. Fronte e mare di nebbia costano fino a 2 ms sulla 890M (misura dell'autore).
- **Mezzi: moto 8, auto 7** (`49612acc`). Cingolo, pattini e retro a posto anche per me. Per il 9: vernice viva, interni leggibili, fascia scura alla targa.
- **Aereo a terra 8, pallone 8; cassa, telo e fune 7** (`de394efc`): nell'ultima prova l'aereo non ha lanciato e la presa arriva tardi. Ombra del pallone sulla neve troppo piena e netta. Autorizzata una prova breve sul PC.
- **Rifugi: muretto 8, resto 7** (`beea4665`). Tende, candele, muro e cerniere visti a posto. Per il 9: interno della Stubn piatto, numeri civici dietro la trave.
- **Sballo: 6** (`c9b58bff`), accensione e fumata 8. Mai visti scambio, contrattazione e pattuglia; venditori color neve e storti; posto con bambini a 16-24 m, **da cambiare per primo**. Autorizzata un'altra prova sul PC.
- **Suono vivo** (`523e518f`): nessun voto, lo deve ascoltare Fabio (`prove/ascolto-luoghi.html`). Yeti chiuso.
- **Trama** (`6df7313d`): voto quando rivedo le foto nella versione unita.
- In corso: valanga, telefono, strade, giornata, volti vivi, unito, prossimità (voci che girano), fluido-45.
- **Fluido-45, trovato:** chi scia vicino si disegnava quattro volte, per un errore in `colletto()`. Corretto sul suo ramo; alla stazione circa -4 ms di scheda. Alberi divisi: circa -9 ms nel bosco. Misure dell'autore a PC carico; i 45 fps non sono ancora verificati.
- **Colonna arancio nel cielo: non è un difetto.** È il segnale delle gare aperte (`src/gare-aperte.js:74` e `:246`). Non cercarla più. Resta da capire lo sciatore verde del bivio (forse la tuta verde di `scena.js`).
- **Voci che girano: 7** (`588b5455`, foto PC con gli agganci messi dalla prova). Bene: chi ha visto racconta, l'amico ti guarda male al ritorno, al rifugio lo sanno. Per il 9: stessa faccia e posa quando ti sparla e quando ti offre da bere, fumetto fuori dal bordo, sci nella testa di chi segue, offerte e coperture solo a parole. Seguito assegnato: conseguenze vere. `contatti-pedone.js` a prossimità solo per gli sci in spalla. Agganci in `persone.js`, `main.js` e `carabinieri.js` nel suo diario, per Codex cloud; li prova prima la versione unita.

## Codex ha finito i crediti: prendiamo noi il suo lavoro (decisione di Fabio, 29 dicembre)
- Fabio: portare su main tutto quello che Codex ha fatto, poi finire noi quello che è rimasto a metà. I file che erano di Codex non hanno più un proprietario fermo: si toccano con poche righe, dopo aver guardato i rami qui sotto.
- 192 rami Codex non di misura con commit fuori da main, 54 cime. Tutto spinto, tranne tre file non salvati nella copia `codex-mondo-abiti-npc` (non toccarla).
- `claude/spigolo-codex-piccoli`: animali, edifici, campanile, neve, dj, capelli, casette. `claude/spigolo-codex-corpi`: corpi, abiti, folla, volto, protagonista; nei diari di Codex questa catena era ancora «non approvata», voti suoi 5-7,5: entra solo ciò che non peggiora.
- I rami `codex/mondo-mac-*` restano di sola misura.
- **Fabio ha scelto di pubblicare i pezzi da 8**, uno alla volta, dopo le prove: stazioni `8e979fae`, oggetti `f4b01907`, acqua `ab628ded`, meteo `fa19042a`. Unione in `claude/spigolo-consegna`, nessun conflitto, nessun file di voce dentro. Aereo, moto e muretto valgono 8 ma stanno in rami con parti da 7: restano fuori finché il ramo intero non ci arriva.
- **Regola nuova di Fabio (29 dicembre):** ogni chat porta il suo lavoro su main e riparte dal main aggiornato, così tutte vedono l'ultima versione; anche il lavoro di Codex. Strumento: `node strumenti/su-main.mjs <tema> <prova Node> […]` (turno, unione di main, costruzione, prove, spinta senza forzare). Main non è il sito: online pubblica solo la regia, dopo una prova completa in partita. Le 447 voci della storia restano fuori finché Fabio non le ha ascoltate: lo strumento le ferma.
- Due chat nel cloud chieste da Fabio: `claude/spigolo-tute-attrezzi` (tute NPC, sci, attacchi, tavole, scarponi) e `claude/spigolo-gente-viva` (gente fluida, velocità e attrito veri, scie, après-ski e rifugi senza ripetizioni).
- **Voci della storia approvate da Fabio il 29 dicembre** («Vanno bene», scritto alla chat trama dopo la pagina coi personaggi e tre scene). Sei battute rifatte dopo non le ha ancora sentite. Tolto il blocco in `su-main.mjs`; le porta su main trama con le storie.
- Su main: rifugi, trama, suono, stazioni, oggetti, acqua, meteo, mezzi, agganci, cadute, valanga, telefono, scritte, prima consegna di gesti e giornata, quasi tutto Codex. La seggiovia ferma nella prova `comandi` era la bufera casuale: la prova ora fissa il tempo e passa sui Mac.
- Non pubblicare online prima della correzione dei camerieri (`claude/spigolo-giornata`): su main attraversano lo schienale della panca.
- Voti: corpi e abiti di Codex 6, volto 7, alberi 6. Richieste di Fabio in `claude/spigolo-figure`: mani, braccia, spalle e gomiti di protagonista e NPC, cappelli, fascia, vestiti, donne adulte formose (vestite, pose normali; minori esclusi).

### Pomeriggio del 29 dicembre
- **Prova completa** `52539698839` sulla versione `af1671c9`: avventura e comandi passati, confronto in corso. Se passa va online quella versione, non il main più nuovo (trick, ruote, strade, telefono e cartina non sono dentro la prova).
- Su main dopo l'ultima nota: tute, attrezzi e gente viva `5271cd06`, bicchiere `ee2428de`, latifoglia `66209dc3`, voci dei passanti `976231a1`, facce `e419c40e`, mano dei bambini `af1671c9` (misurata in Node, non vista).
- I camerieri corretti (`0b60ac5a`) sono su main: la nota che bloccava la pubblicazione non vale più.
- **Voti:** attrezzi e scarponi 8, tute 8, pista 8, terrazze 7, latifoglia 8, espressioni 8, bocche 8, capelli 4, visi di donna 5, parapendio 7.
- **Corpi** (`0508345a`, solo studio): braccia conserte 8, berretti 8, camerieri 8 tranne la cintura, braccia in alto 7, fascia 6, figure di donna 6.
- **Prossimità** (`1c0608c4`, solo studio): scusa 8, fumetti 8, facce 7, bevuta 7, chi si alza 5 (passava nello schienale), posto negato 4.
- **Chi fa che cosa:** corpo, spalle, cappelli a `claude/spigolo-figure`; visi e capelli a `claude/spigolo-visi`, che entra dopo figure; vestiti nuovi alla chat gesti, solo dopo che `figure` e `tute-attrezzi` sono su main. Meta MHR non si scarica senza il sì di Fabio.
- **Codex:** controllati 340 rami; resta da agganciare solo `src/braccia-seduta.js`.

### Sera del 29 dicembre
- **Versione da pubblicare:** `claude/spigolo-consegna` (`e75b54d3`). Il giro intero sui Mac è di `00a54a57` (52601468844): avventura, salite e 37 minuti di partita senza errori né schermi neri. Dopo sono entrati solo prove, sci appesi per aria (`108bec33`) e cosce che si avvitavano camminando (`e75b54d3`).
- **Mancano:** joypad con la tavola (52611940931, tre volte prima e dopo) e memoria della partita lunga (52616694333).
- **Senza scheda grafica** (Linux) la prova `comandi pad` non arriva in pista, uguale su main: non dà un verdetto. Le foto da studio invece lì funzionano.
- **Voti:** tuffo a testa in giù 7,5 (mancano vita in volo e camera di lato), cervo colpito 8, lepre 7,5, gracchio 7, cincia 8, gipeto e pernice 7,5, corvo 6,5, pompa e mitraglietta 8, lanciavernice 7,5, galleria dell'Organo 8 (ma 11,5 ms sul PC: resta fuori da main).
- **NeDO:** Fabio non lo vuole. Il ramo `claude/spigolo-tessuto-nedo` resta fermo e non si unisce.
- **Chi fa che cosa:** `src/atleta.js` solo l'agente delle figure (giacca in curva, poi pancia e profilo delle donne); colletti a parlato.
