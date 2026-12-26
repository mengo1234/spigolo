# Codex · zaini da sci

Ramo `codex/zaini-3d`, base di lavoro 0d45ba6.

A mani-bar: in `src/zaini.js` il sacco, le due forme a pieno e a vuoto, l'apertura, la neve, i movimenti nel vento e gli attacchi per sci, mano e termos restano quelli di Claude. Le aggiunte usano lo stesso Sarto. `src/zaino.js`, che gestisce l'inventario e il cibo nello zaino, resta separato.

## Cosa cambia

- `src/zaini-finiture.js` modella le fibbie con traversini, aperture, leve laterali e nervature, i passanti, il ritorno delle cinghie, la rete, il tubo di idratazione e la tasca della cintura. I nuovi pezzi fanno parte della maglia dello zaino.
- Su Cresta 28 il profilo della rete portacasco segue il fondo e la tasca degli attrezzi. Due bordi laterali, rinforzi rivettati e un elastico in tinta chiudono la maglia. Anche l'occhiello per gli sci in diagonale rientra sotto la linguetta alla base. La tasca termoformata della cintura ha zip, cursore e tirante.
- Cresta 28 e Vetta 38 portano il tubo per la sacca idrica con collari e valvola sullo spallaccio. L'uscita e la valvola sono dettagli del modello, senza effetti sulla sete o sull'inventario.
- Anche Lampo 16, Rullo 25 e Scuola Sci hanno cinghie di compressione sagomate sulle tasche laterali e regolatori sotto le ascelle. La fettuccia di ritorno si infila nel fermo, con la punta libera. Sul Lampo la cerniera a onda segue ora il rigonfiamento della tasca. Rullo ha la bocca con orlo e curvatura più fitta. I tiranti di Vetta e Rullo scendono sopra il pannello frontale. Restano la radio di Scuola e il cappuccio di Vetta.
- Lo shader schiarisce le impunture delle fettucce, dà spessore al filo intrecciato e distingue la grana dello stampo di plastica dal nastro e dal metallo. Le formule della trama evitano potenze con base negativa e intervalli invertiti.
- La ricerca dei pesi di giacca riusa le liste dei candidati. Sul taglio Cresta la verifica delle coordinate piene e vuote prima e dopo questa sola ottimizzazione ha dato scarto nullo. Le varianti di colore conservano posizioni, normali, indici e pesi della stessa forma. Per ciascuna cambiano i colori dei vertici, anche se due parti partivano da tinte uguali. Le superfici continuano a seguire la tuta anche senza il supplemento di tessuto.

## Prove

`node prove/zaini-officina.mjs` usa tuta e giacca vere. Controlla valori finiti, indici, normali nelle forme a pieno e a vuoto, somma dei pesi di ogni vertice, riuso delle maglie a parità di modello e risultato dei colori confrontato con una seconda generazione indipendente. Prova quindici combinazioni di distanza e zaino del giocatore e i quattro modelli indossati dai personaggi vicini.

| Modello | Vertici vicini | Triangoli vicini | Medi | Lontani |
|---|---:|---:|---:|---:|
| Cresta | 23.249 | 40.112 | 17.474 | 10.766 |
| Vetta | 23.780 | 41.148 | 18.016 | 11.214 |
| Lampo | 15.615 | 27.064 | 10.884 | 6.754 |
| Rullo | 19.668 | 34.292 | 13.966 | 9.510 |
| Scuola | 19.040 | 32.972 | 14.634 | 10.334 |

Cresta a dettaglio massimo partiva da 25.311 vertici e 39.732 triangoli. In una misurazione Node sul cloud condiviso il nuovo taglio della giacca degli NPC ha richiesto 2.814,1 ms CPU per il primo Cresta e 15,9 ms per la seconda combinazione di colori. Il primo esemplare include la preparazione della giacca. Questi tempi sono soggetti al carico della macchina, alla compilazione e alla raccolta di memoria di Node. Per il telefono serve la misura del tempo effettivo in gioco.

Sulla versione di partenza il vertice del bordo alto della rete più distante da un vertice di nastro arrivava a 19,27 mm con dettaglio alto. Il nuovo controllo copre tutti i lati, a carico 0%, 65% e 100%. La distanza massima al vertice di nastro più vicino è 3,23 mm da vicino e 2,40 mm agli altri due livelli. È un limite superiore alla distanza dalla superficie. La misura riguarda la maglia a riposo e l'interpolazione del carico.

## Riprese e limiti

Con Vite attivo sulla 5420, lanciare `PORTA=5420 node prove/zaini.mjs` per gli incastri e poi le riprese di `prove/zaini.html`. Per esempio

```sh
PORTA=5420 node prove/zaini.mjs foglio prove/uscite/zaini-cresta.jpg 2 900 860 '[{"zaino":["cresta","tu"],"v":[23,1.35,0.12,30,0]},{"pieno":0,"v":[-35,1.35,0.08,30,0]},{"posa":"curvaD","v":[160,1.95,0.08,25,0]},{"posa":"sci","v":[83,1.72,0.05,27,-0.05]}]'
```

Controllare la cintura davanti nella massima compressione, il tubo quando si alza il braccio, la coda della cinghia contro la tasca e i riflessi del filo al variare della distanza. Sul Pixel 10 Pro XL verificare il primo caricamento, il cambio di dettaglio vicino agli altri sciatori e la fluidità al rifugio e durante la discesa.

Per ripetere le viste sugli altri modelli con lo stesso studio

```sh
PORTA=5420 node prove/zaini.mjs foglio prove/uscite/zaini-altri.jpg 2 900 860 '[{"zaino":["lampo","ghiaccio"],"v":[-28,1.25,0.06,30,0]},{"zaino":["vetta","bosco"],"v":[26,1.45,0.10,30,0]},{"zaino":["rullo","notte"],"v":[-38,1.33,0.11,30,0]},{"chi":"maestro","zaino":["scuola","maestro"],"v":[160,1.92,0.08,27,0.03]}]'
```
