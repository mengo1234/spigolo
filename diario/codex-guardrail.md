# Guardrail del Panorama-Hütte

A oggetti: in `src/paramassi.js` ho conservato la linea di `bordi.js`, il profilo a sette punti in lontananza, la discesa di 30 cm alle estremità e i colori dei tre catarifrangenti. Le reti paramassi sul passo non cambiano. In `src/bordi.js` ho passato la sola `scena` come quarto argomento per usare la coda di lavoro e i livelli di dettaglio di Scorta.

A urti: sul gruppo padre rimane `userData.muri` con gli stessi dieci punti nelle coordinate del mondo, tipo ferro e altezza 80 cm. Nessun ostacolo aggiunto per i singoli pali. La distanza di sparizione resta quella di `MISURE.guardrail`, con il raggio di 20 m e la regolazione di qualità già applicata dal gioco.

## Forma e materiali

Il rettilineo aveva un vuoto di 70 mm fra i montanti e la lama. Il catarifrangente partiva 10 mm sopra di essa senza un sostegno. Ora `src/lama-stradale.js` costruisce un montante a U con bordi ripiegati, cappuccio, distanziatore a canale, piastra e vite a testa bombata. Sul retro sono visibili dado e rondella. Una staffa a L trattiene la guarnizione e la lente. La lamiera a doppia onda ha due facce distanti nominalmente 3,5 mm, labbri ripiegati e terminali chiusi curvati di 90 gradi. Le sezioni piane da 128 mm sui montanti permettono a tutta la piastra di toccare la lama anche nelle curve. Il piede entra nella neve per 465 mm. La neve di raccordo segue dieci campioni del terreno per ogni palo.

Zinco, alluminio, gomma, materiale rifrangente e neve usano Banco e le stesse trame del resto della pista. Sono misure di modellazione a partire dal gioco, senza un rilievo della ferramenta sul posto. Nessuna immagine esterna o trama nuova.

## Costo e prove

La versione precedente aveva 264 triangoli. La sagoma iniziale con i distanziatori e i supporti ne ha 420. Scorta prepara il dettaglio medio da 1.556 triangoli e quello vicino da 8.956 in più passi quando ci si avvicina. Resta attiva una sola maglia con un solo materiale. Il numero di triangoli riguarda una singola passata di disegno. La maglia vicina e quella media proiettano anche l'ombra.

`node prove/guardrail.mjs` passa. Con `prove/guardrail-mondo.mjs` carica i dati locali di Racines e usa le correzioni di quota di Aperto fino a `spiana` e `scava`, compresa la sistemazione delle strade. Le quote dei dieci montanti vanno da 2.094,076 a 2.094,571 m. La prova verifica i seguenti punti.

- 237 misure sui due lati dei distanziatori, sulle staffe, sulle lenti e ai piedi, con uno scarto massimo di 0,053 mm dalle quote del modello.
- Le due lamiere dettagliate sono chiuse, con ciascun bordo percorso due volte in versi opposti. La minima luce campionata lungo il labbro inferiore è di 54,51 mm sulla neve.
- Le nove campate rispondono alla prova di attraversamento a 799 mm sul suolo e lasciano passare a 801 mm.
- Nei quattro profili di qualità resta una sola maglia accesa. A 2 e 8 m è vicino. A 40 m allontanandosi in Ultra è ancora vicino per l'isteresi di Scorta, negli altri profili è medio. A 52 m è sempre medio e a 160 m è lontano.

In Node l'avviso su `createImageBitmap` di Three riguarda il caricatore di immagini. La prova sostituisce la tela di stampa, esclude il caricamento degli atleti e verifica le forme e i codici dei materiali. Ho controllato la geometria anche con proiezioni software locali di staffa, dado e terminale.

## Confronto in WebGL

Usare lo stesso file di prova per entrambi i server, uno alla volta, cambiando la cartella di uscita. Lo studio isola l'oggetto sul rilievo del gioco con neve neutra. L'inquadratura è indipendente dai limiti della maglia. I JSON registrano posizione, mira, chiamate e triangoli.

```sh
PORTA=5420 CHROME="$CHROME" LIVELLO=ultra node prove/guardrail-studio.mjs prove/uscite/guardrail-dopo
PORTA=5420 CHROME="$CHROME" LIVELLO=alta FOTOGRAMMI=24 node prove/guardrail-studio.mjs prove/uscite/guardrail-alta
```

Per una serie breve indicare dopo la cartella `staffa riflesso dado terminale radente-2 fronte-8`. Senza nomi si aggiungono le altre viste frontali e radenti a 2, 8 e 40 m, il piede e la curva. La carrellata usa `FOTOGRAMMI` senza nomi.

Il confronto WebGL è affidato alla prova integrata. Su Pixel verificare il primo avvicinamento dal piazzale a velocità di gioco, la comparsa di ferramenta e ombra e l'appoggio della neve attorno ai pali. In partita resta da confrontare il terreno dettagliato con le quote dello studio, soprattutto vicino ai terminali.
