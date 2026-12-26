# Snowboard del giocatore

Ramo `codex/gambe-tavola`, copia sincronizzata con `5336d15` e i lavori su attacchi, prese e curva. Ho confrontato le modifiche in arrivo di Claude prima degli interventi. Nessun modello o file binario sostituito.

A attrezzatura: in `src/tavola-3d.js` applico al solo gambale del giocatore un secondo insieme di pesi. Lo stampo rimane in comune con gli altri utilizzi. I pesi nuovi usano quattro byte per vertice, nessun altro attributo e nessun nuovo invio alla GPU per fotogramma.

A movimenti: in `src/tavola-posa.js` accompagno la distensione automatica dell'ollie nei primi due decimi di secondo. `src/gambe-tavola.js` orienta la piega sul piano dell'attacco e mantiene la tomaia ferma sotto la fascia. Il ginocchio descrive un arco intorno all'asse caviglia-anca. La posizione della suola resta vincolata direttamente alla tavola. Nessun filtro sulle misure di fotocamera e nessuna modifica a Sciatore, Atleta, Anima o al rilevamento dei comandi.

A mani: `src/presa-tavola.js` usa il punto in cui il guanto stringe la lamina, lo stesso sistema che regge oggetti nel palmo. Prima lì arrivava il polso, con uno scarto del pugno di 98,5 mm. Le dita usano tre pose calcolate con `chiudi` su una sezione da 10 mm. La presa si sposta sulle tavole asimmetriche e, in coda, evita l'intaglio delle tavole da neve fresca.

## Prove ripetibili

- `SOLO_MOVIMENTO=1 node prove/attacco-tavola.mjs` controlla 7.560 appoggi e 66 passaggi durante sgancio e rientro. Aggiunti 45 confronti fra triangoli dello scarpone deformato e dell'attacco sui cinque modelli e tre livelli di dettaglio. Nessun attraversamento nei campioni esaminati. Prima, sul Duna in curva, la linguetta e il contrafforte passavano attraverso fascia e spoiler.
- `node prove/prese-tavola.mjs` confronta il centro della presa con i triangoli della lamina deformata, verifica il punto di inserimento del polso e la chiusura delle falangi sulla sezione nominale. Sette tavole, due guardie, marcia normale e switch, cinque prese, 140 combinazioni.
- `node prove/gambe-tavola.mjs` usa il personaggio GLTF e le misure delle ossa di produzione. Curve su entrambe le lamine, salto caricato, atterraggio e cinque trick a 30, 60 e 90 Hz, con entrambe le guardie. L'impulso iniziale viene da `slancio`, la durata da un arco balistico su terreno piano. Durante il trick le braccia arrivano dalla posa grezza come in `inTavola`. La prova cambia anche braccio e ginocchio senza far scorrere il tempo.

## Misure e limiti

Sullo stesso salto caricato senza presa a 60 Hz, il massimo spostamento del ginocchio passa da 11,9 a 3,8 cm in un fotogramma. La rotazione della tibia passa da 18,3° a 8,1°. In curva l'inclinazione laterale massima della tibia rispetto alla scarpa passa da 24° a 10°. Fra i trick il massimo passa da 51,4° a 17,1°.

Sui 10.612 controlli delle gambe la caviglia resta entro 0,1 mm dall'ancoraggio. I 390 fotogrammi a presa piena hanno il polso piegato al massimo di 29,1° sul modello Cresta. Il controllo contro le sette superfici rileva meno di 1,4 mm tra il centro della presa e la lamina e fino a 29,5° di piega del polso. Il controllo delle dita riguarda la chiusura di arrivo sulla sezione campione. Restano da verificare visivamente il guanto durante la chiusura e l'orlo del pantalone nella massima compressione del Method, circa 158° al ginocchio. Il gomito si sposta fino a 18,8 cm in 1/60 s durante questo trick. Anche `node prove/tavola-corpo.mjs` e `node prove/tavola.mjs` superati.

Sul Pixel ripetere una carica completa, la sequenza Indy, Method, nose e tail, un salto da bordo pista e una torsione in switch, con visuale laterale ravvicinata. Osservare sia la transizione verso la lamina sia il ritorno alle braccia lette dalla camera. Le prove numeriche qui sono state eseguite senza renderer e senza telefono.
