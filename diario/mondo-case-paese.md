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

- 30 dicembre, fermata (ramo claude/spigolo-paese-orlo, da 113f64d7c): la via 3 che scende sopra la fermata finiva 9 m prima della strada della valle, sospesa; il traffico lega i capi fino a 8,5 m oltre i bordi e ci passava nel vuoto. Ora la via entra nella strada (`tracciati()` in src/paese.js), salto 6 cm. Prova: `prove/strada-fermata.mjs`. Visto nel gioco sui Mac (giro 52761111296), senza auto di passaggio nella foto. Da guardare: gli altri capi a 9-11 m (vie 1, 2, 3, 12, 14).
