# Zaino, lancio, raccolta, premi

## Pezzo 1: lancio e uso del premio
- Prima, a piedi, chi lanciava una granata o una palla restava con il braccio fermo lungo il fianco: il gesto muoveva solo le braccia di chi scia. Ora a piedi si muove tutto il corpo (`src/lancio.js`, lo stesso lancio delle palle di neve), anche per pigiare la palla, bere e urlare.
- Un orologio solo per granate e palle: `src/lancio-vivo.js`. Di fretta è più svelto, da soli più calmo, e due lanci non sono mai uguali.
- Prima di partire sente i muri: con un muro dietro la spalla il braccio resta davanti; con un muro davanti, se non si sta mirando, si tira più alto. L'arco della mira rimbalza sui muri come il volo vero e parte da dove la mano lascerà la cosa.
- Chi cade mentre carica tiene la granata in mano (prima partiva lo stesso). Chi fa un trick o ci ripensa abbassa il braccio da dove sta.
- La cioccolata si beve a sorsi: uno di fretta, due o tre da soli. La spinta arriva al primo sorso, non quando si preme. Chi cade prima la rovescia. La tazza si tiene di fianco e l'orlo arriva alle labbra (prima si fermava al naso, 5 cm più in là).
- `src/tunnel-ghiaccio.js`: un punto che non è un numero non rompe più la galleria (richiesta di Telefono).
- Prove: `prove/lancio-vivo.mjs` (Node, col corpo vero), `prove/spigolo-zaino.mjs` (gioco vero, sui Mac).

## Pezzo 2: raccolta di cubi, gettoni e monete del baule
- Prima le cose sparivano a 1,7 metri e il corpo non faceva niente. Ora il braccio dalla parte giusta si allunga poco prima di arrivarci, la mano si chiude e torna giù: `src/prendi-passando.js`.
- La cosa si prende quando le si arriva accanto, non quando si entra nel cerchio: una volta sola, da 1,5 a 33 m/s, e chi prima la prendeva la prende ancora.
- Con una mano occupata (arma, granata, tazza) va l'altra; con tutte e due occupate si prende senza gesto. Chi cade, fa un trick o cambia strada abbassa il braccio da dove sta.
- Le monete del baule finiscono nelle mani a conca davanti alla pancia, non dentro il petto.
- Difetto noto: passando veloce la mano resta a 25-37 cm dal gettone, perché è basso e il busto non si china ancora.
- Prova: `prove/prendi-passando.mjs`.

## Pezzo 3: lo zaino
- La merenda esce quando la mano è davvero nello zaino, di fretta si mangia più svelti, i morsi non sono più a tempo di orologio, e in aria o in piega forte si aspetta a mordere.
- La mano va allo zaino passando in alto accanto all'orecchio: prima attraversava la spalla di scatto (28 cm in un fotogramma, ora 11).
- Merenda lasciata a metà: il braccio torna giù da dove sta.
- Da fermi, con lo zaino aperto, la mano ci fruga dentro; prima il corpo restava immobile.
- Difetto di prima, non risolto: in tavola «goofy» il boccone resta a 6-10 cm dalle labbra (`prove/merenda-tavola.mjs`, rossa anche su main), il braccio è già al limite.
- Prova: `prove/zaino-merenda.mjs`.
- Anche sulla tavola la mano arriva nello zaino (prima si fermava a 18-20 cm); a piedi chi mangia tiene giù l'altro braccio, e fruga nello zaino come sugli sci.
- Visto nelle foto dal gioco: lancio a piedi, con gli sci e in tavola, tazza alle labbra a piedi, cubi e gettoni a piedi e con gli sci, baule, merenda in tutti e tre i modi.
- Trovato grazie alle foto: a zaino aperto il braccio non frugava mai, perché `sopravvivi.js` in quel momento non chiama `zaino.passo`. La prova in Node era verde perché lo chiamava lei. Ora `zaino.tempo(dt)` in `sopravvivi.js`, la prova fa come il gioco e quella sui Mac misura la mano.
- Aperto: con gli sci, nella prova, si cade fra un cubo e l'altro; la causa si vede nel prossimo giro.
- **Unire con «palle di neve»** (`claude/spigolo-palle-di-neve`, 2fb2d047f): conflitto in `lancio.js` e `lancio-pista.js`. I loro tempi più lenti vanno bene anche per granate e palle. Chi unisce tiene tutti e due: `ritmo(TEMPO, u)` loro, `largo` e `stretto` miei. Attenzione: `pugni.js` chiama `lancia(F, u, forza)` con un numero, qui il terzo valore è `{ largo, stretto }`; il numero va letto come `forza`, se no si perde senza errori. `ORE.piedi.carico` in `lancio-vivo.js` passa da 0,1 a 0,42. Unione provata in una copia: verdi lancio-vivo, lancio-cubi, pugni-mira, palle-battaglia, palle-corpo, corpo-misure, prendi-passando, granate-protetti, protetti-urti, bambini-salvi. Chi arriva secondo su main la fa.

## Dopo i voti di Codex e l'unione con Palle di neve
- Unito `main-yrl1j3`: i tempi del lancio sono quelli di Palle di neve, con `largo` e `stretto` dello zaino e `forza` dei pugni.
- Gettone (voto 4): preso, sta due decimi in mano per il bordo, più piccolo, e solo dopo vola su. Prima saltava subito sopra il casco.
- Zaino aperto in tavola: la mano restava a 57 cm perché il peso di un altro gesto appena finito (`p.appeso`) cancellava quello dello zaino. Riprodotto in Node (64 cm) e corretto in `tavola-riposo.js` (ora 1-8 cm).
- Cubo con gli sci: nella prova si passava accanto al secondo cubo senza prenderlo e poi si cadeva più a valle. Ora la prova sterza verso il cubo come farebbe chi gioca, e scrive a che distanza e a che altezza ci passa.
- Tunnel: `prove/tunnel.mjs` riproduce «undefined is not iterable» con una posizione non numerica e controlla che non fermi più il gioco. **Chi manda quella posizione non è ancora trovato**: una spia su `avventura.mjs` qui non ha visto niente, perché quella prova vuole un Chrome che qui manca.
- Resta: lancio in tavola (voto 5) da rivedere nelle foto nuove coi tempi più lenti.
- Foto del giro 53150856218 viste: zaino frugato a piedi, sci e tavola; gettone in mano a piedi e sugli sci; tazza alle labbra nei tre modi.
- Lancio a piedi: il gomito era a 68 gradi quando la granata parte e si chiudeva a 45, perché il busto raggiungeva la mano. Strada della mano più avanti in `lancio.js`: 121 gradi, poi 146. Vale anche per le palle di neve. Prova nuova in `lancio-vivo.mjs`.
- Cubo con gli sci: era la prova. Spostava lo sciatore prima che arrivasse il terreno e lo lasciava 25 m per aria; il gioco la quota la azzera da sé.
- Lancio sugli sci e in tavola (voto 5): alla partenza il gomito era a 76 e 87 gradi, l'avambraccio arrivava in ritardo. Primo tentativo 102 e 108, ma `corpo-misure` ha trovato il gomito che scattava in tavola e la mano già in discesa: ora una strada per gli sci (98) e una per la tavola (96), senza scatti. Sul primo tentativo le foto del giro 53286348749 sono viste; su questa versione nel giro 53288889305.
- Giro 53286348749 verde, otto pose su otto: cubo preso anche con gli sci, nessuna caduta.
- Unito `main` del 2 gennaio: in `lancio.js` restano il busto che si raddrizza e il braccio sinistro di Palle di neve, più il muro dietro e il braccio disteso dello zaino.

## Consegna del 2 gennaio
- Giro Mac 53288889305 verde, otto pose su otto, sul codice di 9c5bdfefc (già con `main` 4e1d6973b). Lette le foto del lancio nei tre modi; raccolta e zaino letti nei due giri prima.
- In Node verdi: costruzione, protetti-urti, bambini-salvi, granate-protetti, lancio-vivo, lancio-cubi, corpo-misure, palle-battaglia, palle-corpo, zaino-merenda, prendi-passando.
- Difetti che restano: a piedi la palla di neve sta un po' staccata dal guanto mentre si carica; passando veloci la mano resta a 25-37 cm dal gettone; `merenda-tavola` rossa col destro davanti, uguale su main; chi manda la posizione non numerica al tunnel non è trovato.
- Non visto: lancio e cubo presi in tavola col destro davanti, cambio dell'arma.

## Secondo pezzo del 2 gennaio
- Palla di neve a piedi: il disegno a piedi non chiamava mai il riposizionamento a corpo messo, e la palla restava un fotogramma indietro: 3-4 cm caricando, fino a 22 nella frustata. Ora `cubi.js` si aggancia a `piedi.dopo` e la palla sta nel guanto (0,0 cm). Lo stesso per la granata, a piedi, sugli sci e in tavola.
- Gettone: la mano puntava al centro di dove il gettone è nei conti, non al bordo di dove si vede, e inseguiva in ritardo. Ora punta al bordo che si vede e anticipa la velocità: 0-3 cm fino a 9 m/s, 9-12 cm a 22 m/s, mai più di 13 cm a fotogramma.
- Merenda col destro davanti: il viso si gira verso la mano e il boccone arriva alle labbra (0,3-6,8 mm); `merenda-tavola` verde.
- Tunnel: chi passa a `posto()` o `dove()` un numero rotto finisce nel registro con la strada che ha fatto («[numero rotto]», al massimo sei righe); il giro Mac lo stampa come «AVVISO». 5600 cadute a caso in Node, con e senza urto, non mandano mai un numero rotto: la causa resta da trovare.
- Giro Mac: due pose nuove col destro davanti, `posa-lancio-goofy` e `posa-zaino-goofy`.
- Giro Mac 53294215979: dieci pose su dieci, lette le foto di palla, gettone, merenda e lancio col destro davanti. Rosso per «Vertex buffer is not big enough» in `posa-lancio-goofy` e `posa-raccolta-piedi`, mai visto prima: ora `spigolo-unito.mjs` stampa «[disegno rotto]» col nome dell'oggetto.
- Dalle foto: nel fotogramma del lancio si vedevano due palle, quella in mano e quella già partita. Ora la prima sparisce subito; lo stesso per la granata.
- Aperto: `prove/cambio-arma.mjs` rossa, a fine cambio arma e mano saltano di 64-96 cm in un fotogramma. La correzione sta in `armi.js`, chiesta alla regia.
- Giro Mac 53298755211: dieci pose su dieci, una palla sola quando parte. Il disegno rifiutato è l'erba nelle conche delle esplosioni (`incendio.js`): il posto era preparato a «leggera» (144) e a «ultra» ne servivano 160 dalla quarta conca. Succedeva anche a chi gioca, quando la qualità sale da sola. Ora il posto vale per ogni livello; prova `ciuffi-livello.mjs`, rossa prima e verde dopo.
- Giro Mac 53301651143 verde, dieci pose su dieci, nessun errore grafico, sul codice di 848f193d9. Lette le foto di lancio e merenda in tavola, nei due versi.
- Difetti che restano: cambio dell'arma (`cambio-arma.mjs` rossa, serve `armi.js`); in tavola col destro davanti, nell'urlo da yeti il braccio copre il viso; chi manda il numero rotto al tunnel non è trovato, e in questi giri non è ricapitato.
- Non visto: gettone oltre 7 m/s, cubo e gettone in tavola.

## Terzo pezzo del 2 gennaio: premi in mano, sugli sci e in tavola
- Le braccia dei premi erano scritte per chi guarda avanti: in tavola il petto sta di fianco, e nell'urlo una mano passava a 21 cm dal viso. Ora girano col petto (`petto()` in `cubi.js`): mani aperte ai due lati, 37-47 cm dal viso.
- Quando un premio arrivava in mano il braccio cambiava posa in un fotogramma: 28 cm sugli sci, 67-72 in tavola con la palla. Ora il peso cresce e cala piano e si riparte da dove sta il braccio: 3-6 cm con la palla, 8-13 nell'urlo.
- In tavola le due mani ora si trovano sulla palla mentre la pigiano (polsi a 17 cm, prima 29-36).
- Prova: `urlo-tavola.mjs`. Da vedere nelle foto del prossimo giro.

## Quarto pezzo del 2 gennaio: il cambio dell'arma (`armi.js`, col sì della regia)
- Prima: a fine cambio arma e mano saltavano di 64-96 cm in un fotogramma; cambiando mentre si mira la sinistra saltava di 86 cm e la testa di 32°.
- Ora l'arma, una volta in mano, torna appesa per la strada di fianco. Chi ci ripensa riprende l'arma da dove sta. La destra aspetta alla bocca dello zaino, la sinistra lascia l'astina e scende, busto e testa tornano piano. Se le mani si bloccano a metà l'arma si appoggia piano alla schiena. Le munizioni della stessa arma non rifanno il gesto.
- Con calma dura circa 2,1 s (prima 1,4 più lo scatto), di fretta 1,5. Ogni volta un po' diverso. Si può mirare dopo 0,7 s con calma e 0,5 di fretta (prima 0,62).
- Mirino, spari e protezioni non sono cambiati. Anche adesso chi cambia mentre mira deve ripremere la mira.
- Prova: `cambio-arma.mjs`, 90 controlli: al massimo 18-20 cm a fotogramma, 24 di fretta. `arma-corpo.mjs` era rossa prima e lo è ancora: i casi rossi cambiano col punto della curva in cui si misura, e spostando la misura escono anche col codice di prima.
- Foto dell'urlo e della palla viste sul Mac (giro 53304082537): braccia larghe, viso libero, due mani sulla palla.
- Primo giro di foto (53307045097): in tavola la canna passava davanti al viso mentre tornava sulla schiena. Ora passa di fianco con la canna in alto, e si misura: petto da 41-67 mm a 0. Il fucile grosso non affonda più nello zaino.
- Secondo giro di foto (53309967318, 13 tappe su 13, 0 errori): viso libero in tavola, arma posata sullo zaino in tutti e tre i modi; nel gioco vero arma e mano fanno al massimo 12-17 cm a fotogramma.
- Resta: dietro la spalla la mano lascia l'arma circa un decimo di secondo prima che tocchi lo zaino. Non visto: cambio col destro davanti, di fretta e mentre si mira (provati solo in Node).

## Fermo dal 2 gennaio, 15:05 UTC (chiesto da Fabio, tramite la regia)
- Finito e consegnato: e65b30388 (lancio, gettone, merenda) ed e17dd9610 (cambio arma, urlo, palla in tavola), unito per il 13°. Nessun pezzo lasciato a metà.
- Non iniziato: foto della raccolta di cubi e gettoni in tavola; foto del gettone ad alta velocità; cambio arma col destro davanti, di fretta e mentre si mira; fretta, calma e sguardo attorno negli altri gesti.
- Difetti aperti: la mano lascia l'arma un decimo di secondo prima che tocchi lo zaino; `arma-corpo.mjs` rossa; origine dei numeri rotti nel tunnel non trovata (se ricapita il registro dice dove).
