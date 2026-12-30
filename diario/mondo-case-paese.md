# Abbaini del paese

Base per il Mac 01fb7b9ee5e5ace0e644783a2e54a3562d5cf0c5, tema case-paese. Controllati novità, PR, sovrapposizioni e registro di Claude. 522c47b3 riguarda la casetta del bosco, 7c3a51d9 pedana e ciglio. Nessuno dei due cambia il tetto delle abitazioni. Ho ripreso dal secondo la procedura di cattura. L’unico file di gioco modificato è src/casa.js, funzione sulTetto. Restano ai rispettivi incarichi paese.js, case-vere.js, stazioni e rifugi.

## Diagnosi e intervento

Il foglio storico paese-da-vicino.jpg mostra soprattutto il piano strada. La diagnosi degli abbaini viene dalla geometria. Sul modello vicino mancava la parete posteriore fino al timpano e il fondo delle guance non seguiva sempre la pendenza. A Unterdorf 16 e sulla casa rosa in (431,4, −1398,7) le coppie contrapposte oltrepassavano il colmo di 20 cm per parte. In Via Gande un camino cadeva nell’ingombro dell’abbaino.

La profondità adesso si ferma almeno 20 cm prima del colmo e la falda risale al massimo di 1,26 m rispetto alla faccia. Guance e retro entrano di 10 cm nel tetto all’estremità posteriore. Due quad aggiunti per abbaino, quattro triangoli prima delle suddivisioni. Stessi fronti, finestre e materiali. Il camino interessato si sposta lungo il colmo di Via Gande da 6,678 a 8,4328 m nel riferimento del tetto. La posizione è una scelta geometrica e non una misura da una foto reale.

## Prove Node 24

- node prove/mondo-case-paese.mjs --prima con la base Git disponibile localmente
- node prove/mondo-case-paese.mjs per il ramo, anche con checkout ridotto

La prova usa le impronte del paese al netto di TOLTE, risolvi, tetto e il cantiere reale di sulTetto. Piano di terra sintetico, quote relative al tetto. Legge i quad prima della suddivisione e lancia raggi dal retro e dai due fianchi controllando anche il verso delle facce. Su 5 edifici, 19 abbaini e 1026 raggi, gli abbaini con almeno un varco passano da 19 a 0, quelli oltre il colmo da 13 a 0, gli ingombri sovrapposti ai camini da 1 a 0. La verifica del camino usa volumi di rispetto, non l’intersezione esatta dei singoli triangoli. Le impronte possono essere spostate o escluse dal gioco per il terreno.

## Riprese da fare sul Mac

Il copione del dopo serve entrambe le versioni con PORTA=5410, CHROME e ANGOLO=metal. Usare bash prove/mondo-foto-case-paese.sh prima e poi dopo contro i server corrispondenti. Provati qui solo --secco e sintassi. In prove/uscite/mondo/{prima,dopo}-case-paese sono previsti 44 JPEG per versione e campioni.json. Ultra nativo 1920×1080, ore 12 e 17,5. Si verifica che l’isolato dettagliato sia attivo e che le camere coincidano. Sette campioni di solo disegno con sincronizzazione per vista fissa, senza caricamento o aggiornamento del mondo.

- gande-retro e gande-colmo per il quarto abbaino, la nuova posizione del camino, il bordo posteriore e l’ombra sotto il tettuccio.
- rosa-retro e rosa-colmo per le due falde opposte. Se la casa rosa manca, il copione cerca Unterdorf 16 e registra la scelta.
- strada per entrambe, a quota di passante. Le sequenze colmo da 16 immagini per edificio muovono la camera a scena ferma.

Controllare copertura della neve, eventuali ostacoli davanti alla camera, sfarfallio e costo. Le viste e i tempi restano da verificare. Il modello lontano di paese.js è distinto e non è stato modificato, quindi resta da controllare il salto di dettaglio. Nessun browser, build, workflow o voto locale.

## 30 dicembre, passaggio di consegne: strade e fluidità del paese (ramo claude/spigolo-paese-capi, da main 9fd5c85d4)
- Strade: dove due fogli di mappa si coprono la stessa via era disegnata due volte (Unterdorf, maso, verso il parcheggio grande). `tracciati()` in src/paese.js ora le unisce in una sola. Prova `prove/strada-fermata.mjs` verde. Da rivedere: due incroci con uno o due metri di neve fra gli asfalti, (759, -1526) contro (746, -1526) e (846, -1411) con la strada della valle.
- Foto: `prove/spigolo-paese-capi.mjs` fa passare un'auto sui tre punti e sulla fermata, tre foto per punto. Primo giro fallito perché i modelli delle auto non erano ancora caricati, corretto; secondo giro Mac 52766022873 in corso alle 15:07. Finché le foto non sono viste, niente PRONTO. Manca anche la costruzione dopo l'unione.
- Classifica: `prove/bosco-pesi.mjs paese-gruppi` misura giro, pesi e conti in fermata, centro, parcheggio, bordo, con auto, gente, case e strade separate. DA MISURARE SUL PC quando la regia riapre la fila (dieci minuti, MISURA=1920x1080 FINE=570).
- Tempi della sola scheda, 890M Ultra 1080p, consegna 113f64d7c, ore 14:30, misura sporca: fermata 40,5 ms, centro 34,8, parcheggio 40,9, seduti sull'autobus 29,9. Auto, gente, case e strade insieme 19 / 18 / 22 / 12; campioni da 4 a 1 circa 6 / 6 / 9 / 4; alberi 2-5 / 4 / 2 / 4; neve per terra 4 / 2 / 3 / 5; chi scia 2 / 2 / 2 / 1; ombre vicine 1-2 di scheda e 2-3 di processore.
- Vernice: su main. Auto, reti e vetri li fa la chat dei mezzi (src/vernice-mezzi.js): vernice.js e vernice-gioco.js non si toccano finché non manda l'hash. Da misurare sul PC il peso, limite 2 ms (`prove/vernice-pc.mjs misure`).
- Aggiornamento, vernice sui mezzi: scritta dalla chat dei mezzi su claude/spigolo-specchi-vernice, 1fee6b1d6 (tocca anche vernice.js e vernice-gioco.js: chi li riprende parte da lì). Non su main, non vista in foto. Il giro Mac 52766022873 delle strade è da guardare a mano: nessuno lo sta più aspettando.

## 30 dicembre, chiusura dei capi delle strade (ramo claude/spigolo-paese-capi, unito main 99139967f)
- I cinque capi che finivano 9-11 metri prima (strade 1, 2, 3, 12, 14) non ci sono più: sono due strade continue, oggi via 1 e via 10. I numeri delle vie sono cambiati: chi le cerca per numero guardi `node prove/strade-capi.mjs`.
- Quarto doppione, sopra i garage a (758, -1526): la via alta finiva nella neve sei metri accanto a quella bassa e le auto tagliavano sul prato. Ora è una strada sola. L'allungo dritto provato prima tornava indietro e tagliava l'asfalto: in foto si vedeva, nei conti no.
- Due imbocchi allungati fin dentro l'asfalto dell'altra strada: (846, -1411) e (341, -1407).
- Prove: `prove/strade-passa.mjs` manda un'auto vera del traffico sui sette punti di `prove/auto-che-passa.js`; `prove/strade-capi.mjs` elenca ogni capo. Foto Mac 52841282003, foglio `prove/fogli/strade-capi-3012.jpg`: l'auto passa in tutti e sette.
- Difetti: al bivio (338, -1406) la strada resta su un rilevato fino a 1,9 metri sopra la neve, retto da un muro di neve, come su main; la via di (846, -1414) è chiusa al traffico perché cieca, l'auto della foto ce l'ha mandata la prova; tolto il doppione, davanti ai garage di (746, -1526) c'è neve al posto dell'asfalto, mai guardato in foto da vicino. Da misurare sul PC: i pesi del paese (`prove/bosco-pesi.mjs paese-gruppi`).
