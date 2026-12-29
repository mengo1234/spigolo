# Cappucci abbassati sulle giacche della folla

Il pezzo di `public/gente/persone.bin` usava lo stesso peso di schiena e collo su tutta la superficie. In `src/cappuccio-giacca.js` ho tagliato due forme. La giacca ha una sacca morbida, ripiegata sul dorso. Sul piumino il bordo si alza e la sacca è più profonda, con la trapunta stretta alla piega. Entrambe hanno la fodera incassata, il cordone, le impunture e due teli con pieghe sfalsate. La cucitura entra nella giacca fino alla nuca e il peso passa gradualmente alla clavicola di ciascun lato. Ho mantenuto i colori e le scelte del guardaroba e degli sciatori in pista, il vento e la molla della stoffa. I cappucci indossati restano indipendenti.

A persone: in `src/persone-corpo.js` aggancio a NUOVI e selezione delle due forme in base alla trapunta. Dai livelli 2 e 3 si usa il pezzo del file originale con il suo rigonfiamento. Da vicino il volume è già modellato per non gonfiare anche verso l'interno le pareti della fodera.

## Verifiche

- `node prove/cappucci-giacca.mjs` controlla la maglia dopo la compressione su quattro forme, incluse normali, pesi, chiusura e intersezioni tra spigoli e triangoli a riposo.
- Ho usato quattro persone del guardaroba e le giacche della sartoria con le matrici delle ossa di gioco. Su 91 fotogrammi a 60 Hz per ogni persona e ciascuno dei due dettagli vicini ho misurato 552.188 posizioni. Con la testa che ruota di 48°, torsione del busto e una spalla che sale mentre l'altra scende, il massimo spostamento tra fotogrammi è 14,28 mm. Le punte restano entro 76,67 mm dalle rispettive clavicole, riferiti al modello di base. La differenza fra gli estremi degli ingombri al cambio di dettaglio vicino è al massimo 3,18 mm.
- Ho verificato la cucitura intersecando gli anelli del cappuccio con i triangoli della giacca vera su schiena e due spalle a intervalli di 15 fotogrammi. La prima versione si separava al centro in 8 casi. Con la fodera rientrata alla nuca il contatto è presente in 168 su 168 verifiche. La prova misura le ossa e controlla i limiti della molla. Lo spostamento aggiunto nel vertice dal vento resta da valutare a video.
- Triangoli per i quattro livelli da 1099, 380, 89, 35 a 2380, 646, 89, 35. I quattro stampi condivisi occupano 103.060 byte di vertici e indici. Nessuna nuova immagine, materiale o chiamata al disegno. Su Pixel verificare la transizione fra le due sagome più vicine e quella da lontano, in particolare lungo una fila di piumini.

## Riprese

Dalla stessa copia con la prova disponibile, usare il server della versione da osservare e cambiare solo il nome dell'uscita e la porta per la seconda serie.

```sh
L=660 A=580 PORTA=5420 node prove/persone-studio.mjs prove/cappucci-giacca.studio prove/uscite/cappucci.jpg 3
```

Le viste mostrano schiena, fianco, spalla sollevata, piega sul piumino e dettaglio medio. Controllare anche in gioco l'ombra alla base del collo e il contatto con capelli lunghi durante un saluto.
