# Caschi, visiere, occhiali e maschere

Base `origin/main` a `0d45ba6`. In `src/caschi.js` rimangono il catalogo comune, i marchi inventati, le stampe, la scelta in armadio, i punti di riferimento sulla testa e le finiture di Claude. Le geometrie aggiunte in `src/caschi-inserti.js` finiscono nelle stesse maglie con gli stessi materiali. Nessuna risorsa da scaricare in più durante la discesa.

## Dove si vede

- Giocatore con `monte` e `sfera`, maestro con `gara` e `cilindro` in `sciatore.js`. Anche gli sciatori in `corpi-pista.js`, i passanti di `persone-cose.js` e i corpi di `corpo-vero.js` usano il generatore. La rappresentazione semplificata della folla in lontananza resta separata. Nessun cambiamento a scheletro, fotocamera e lettura del corpo.
- Nove calotte, compresi jet, bimbo, cuoio, parco e visiera integrale. I deflettori seguono i fori già presenti nel guscio. Sui modelli monte, bosco, visiera e soccorso compare anche il comando a scorrimento. Dentro ci sono otto settori imbottiti con canali fra uno e l'altro. Le cuciture seguono il cuscinetto sagomato dei paraorecchie e girano sotto la griglia acustica.
- Il nastro che scende nello scaldacollo era quasi di taglio perché la larghezza seguiva la direzione della cinghia. Ora conserva la larghezza lungo la mascella e la fibbia segue il suo piano. Per i personaggi a collo scoperto il cinturino unico si chiude al punto del mento indicato dal gioco. Sulla nuca si distinguono il fermo, il rivetto e il nastro ripiegato nei passanti. La faccia interna della fascia copre le lettere rovesciate.
- Dieci modelli tra maschere e occhiali. Bora, Belvedere, Clac, Saletta e Due Viste hanno undici feritoie incassate nella parete, ciascuna con bordi e filtro a 1,65 mm. Sulla Orizzonte si vede il bordo smussato della lente a giorno. Altri particolari comprendono la battuta in gomma, la seconda guarnizione in schiuma e i perni della visiera. Le normali seguono la curvatura del vetro anche intorno al nasello. Corretto il verso della lente sinistra sui modelli a vetri separati e quello della visiera. Inizializzata la finitura del guscio per evitare valori non numerici nella grana.

Consultate solo come riferimento per appoggi, inclinazione e proporzioni le [foto della zona](https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/sci.html), in particolare [maschere alzate](https://www.racines-giovo.it/media/13be5ec2-de96-4f89-a6bb-73254e99a208/tv-ratschings-winter-skifahren-kot-9377.jpg) e [vista da dietro](https://www.racines.info/media/1f5e099e-1d56-4511-8d7e-3464bab57c49/538_x_630/tv-ratschings-winter-skifahren-kot-4463.jpg). Le forme e le misure sono originali di gioco.

## Confronti e controlli

[Calotte e cinturini](../prove/fogli/codex-caschi.jpg) · [Lenti, visiera e fodera](../prove/fogli/codex-maschere.jpg)

Le viste isolate usano le maglie, i colori e le stampe del gioco con luce e riflessione simulate via CPU. Il sottogola aperto sul modello del giocatore finisce nello scaldacollo, assente in queste riprese. L'ultima coppia mostra il cinturino chiuso degli altri sciatori.

- `node prove/caschi-forme.mjs` controlla 19 articoli a tre livelli, indici e attributi, continuità dell'ingombro dei caschi entro 5 mm, normali frontali e distanza radiale dei vertici del vetro oltre 10 mm dal profilo di appoggio. Controlla anche il montaggio sul casco e al collo e la quota del cinturino chiuso. Passato.
- Eseguita in Node una verifica separata con il campionamento di `prove/teste.html` su 90 direzioni ogni 4 mm, usando le teste dei glTF `tu` e `maestro`. Superati 258 controlli, 18 per i due visi e tre per ciascuno degli 80 abbinamenti compatibili. Il casco con visiera integrata esclude gli occhiali. Per ripetere sul browser con il server del gioco attivo si usa `PORTA=5420 node prove/caschi.mjs`.
- Per rifare i fogli serve solo per la prova `@napi-rs/canvas@0.1.80`, installabile fuori dal progetto e raggiungibile da `NODE_PATH`. Con lo stesso script su entrambe le versioni eseguire `node prove/caschi-forme.mjs /tmp/caschi-prima` sulla base e `node prove/caschi-forme.mjs /tmp/caschi-dopo /tmp/caschi-prima` sulla nuova versione. Le due cartelle contengono dodici viste e il conteggio dei triangoli, la seconda anche i due fogli.

| Triangoli di casco e maschera | Vicino | Intermedio | Lontano |
| --- | ---: | ---: | ---: |
| Giocatore prima | 22.648 | 8.521 | 3.246 |
| Giocatore dopo | 25.812 | 8.337 | 2.942 |
| Maestro prima | 19.996 | 7.818 | 3.122 |
| Maestro dopo | 22.252 | 7.458 | 2.818 |

Il costo geometrico sale in primo piano. Nessuno dei 19 articoli aumenta i triangoli ai due livelli inferiori. Rimangono due maglie per articolo, quattro per il casco con visiera. Il calcolo delle normali avviene alla costruzione.

Da controllare su PC e Pixel 10 Pro XL in WebGL la continuità del riflesso in curva, l'eventuale sfarfallio dei passanti sulla fascia, i bordi della visiera contro il cielo, la maschera alzata nelle conversazioni e i tempi di caricamento e disegno alternando più sciatori vicini. Le prove software non misurano il tempo GPU né il comportamento del telefono sotto carico.

A persone: in `src/guardaroba.js` ho separato la vestizione della testa, così lo studio in `prove/teste.html` può aggiornare i ritratti anche su un modello senza sci. Rigenerato `public/attrezzi/armadio.webp` con i nuovi profili e controllate le 23 miniature. In Chromium sono passati tutti i 272 controlli di `prove/caschi.mjs`.
