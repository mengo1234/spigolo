# La doppia scala mobile della cabinovia

A rifugi: `src/biglietteria.js` conserva la sala, la parete di larice, gli oblò, la scala di pietra e l'ingombro dell'edificio. Il solaio e la neve sul tetto lasciano libero il vano verso la terrazza. In `src/quartiere.js` ho aggiunto l'import e il montaggio della sola coppia di nastri della biglietteria.

## Foto e misure

- La [vista ufficiale 37](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano37) mostra l'affiancamento delle scale e il raccordo alla terrazza, le fiancate di vetro, il ritorno curvo del corrimano e le piastre metalliche. La [vista 33](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano33) mostra il rapporto fra la scalinata a sinistra e la biglietteria a destra. Le misure sono ricostruite sulla luce esistente del fabbricato del gioco, senza usare immagini come materiali.
- Prima i gradini erano venti scatole ferme con alzata di 31 cm e corrimano interrotto. Ora `src/vano-scale.js` costruisce nel lavoratore i vetri, le piastre, i denti dei pettini, le guide e i quattro anelli continui di gomma. Trentasei gradini di pietra affiancano le rampe. Il vano riceve luce dall'apertura superiore.
- `src/scala-mobile.js` usa il tempo della scena letto dalla linea Racines-Giovo. Salita a destra e discesa a sinistra, 0,5 m/s al centro. La direzione è un'interpretazione della foto. Ogni pedata resta orizzontale, emerge progressivamente in quattro passi e torna piana ai pettini. Il corrimano è omogeneo e non mostra giunte in movimento.
- Una sola maglia animata per le due rampe, 912 triangoli e due deformazioni relative. I pezzi fissi si fondono con i materiali esistenti, 14284 triangoli di cui 6784 limitati alla distanza dei particolari. Le righe di alluminio usano una trama procedurale di otto punti.
- Il cuneo di calcestruzzo e il pianerottolo restano continui sotto le pedate. È un intervento visivo. Le quote fisiche del terreno e i percorsi a piedi del giocatore restano quelli esistenti e la scala non trasporta il personaggio.

## Verifiche

`node prove/scala-mobile.mjs` controlla 9196 posizioni in salita e discesa, il passaggio a fine ciclo e la continuità del corrimano. L'alzata massima è 20,48 cm. Nelle misure sui due assi restano 2,775 m di luce minima rispetto al solaio e almeno 145 mm sopra il supporto. Raggi sulle rampe e su entrambe le piastre nei due sensi, a cinque fasi del movimento.

`node prove/ponte-valle.mjs` passa sul rilievo di Racines con 159 appoggi e scarto massimo di 1 mm. Restano distinti i dodici appoggi delle tre sdraio del piazzale.

Per le viste comparabili usare dalla nuova copia lo stesso copione sulle due porte di prova. I fotogrammi A e B usano 7,61 e 8,00 secondi con la stessa camera.

```sh
PORTA=5420 LIVELLO=ultra node prove/stazioni-studio.mjs prove/uscite/scale-dopo scala scale-gemelle scale-vetro scale-pettine scale-passo-a scale-passo-b scale-sbarco scale-vano
```

Sul Pixel controllare il primo montaggio dell'isolato, il riflesso dei vetri, le righe delle pedate in movimento e il passaggio al dettaglio dei pettini. La prova Node non misura i tempi GPU.
