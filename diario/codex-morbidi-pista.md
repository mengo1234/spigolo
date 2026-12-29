# Scarponi morbidi per chi scende in tavola

A persone: l’innesto di `corpi-pista.js` è separato in [morbidi-pista.patch](innesti-pc/morbidi-pista.patch) finché il ramo dei personaggi è in corso. Applicarlo insieme al modello prima di pubblicare. Se è già entrata la tavolozza delle giacche, conservare anche la sua chiamata a `coloriPista`.

## Forma e attacchi

- In `src/morbidi-gente.js` la forma è la stessa `superficieMorbida` su cui il gioco cuce gli attacchi del giocatore. La suola si alza in punta, il tallone ha il suo rinforzo e la tela rientra sotto i pannelli. La linguetta imbottita sostiene i passanti, gli incroci e i cavi della rotella zigrinata.
- `src/scarpe-gente.js` riusa lo specchio del piede e la codifica delle ossa. Il raccordo parte dai tamponi sotto la pianta e termina all’orlo dei pantaloni. Le cinque tinte di tela, pelle, lacci, suola e fodera vengono dal modello già scelto per la stessa persona a distanza.
- In `src/attrezzi-gente.js` una chiamata a `src/attacco-morbido-pista.js` chiude leggermente le fasce e adatta all’80% la taglia sulla tavola corta indossata, mantenendo la quota dei tamponi e i due dischi a 27 cm dal centro. Lo stampo viene corretto prima di ruotarlo sulla tavola, senza operazioni aggiuntive per fotogramma. Restano separati gli attacchi della tavola portata e il registro delle ganasce da sci di `7b7217b`.
- Il paio ai quattro livelli richiede 7.780, 1.748, 356 e 142 triangoli. La geometria si genera al primo uso per livello, poi si riusa. Non ci sono materiali o disegni da caricare in più.

## Verifiche

`node prove/morbidi-gente.mjs` controlla suole, pesi, simmetria, normali, ingombri e 408 raggi sulle fasce e sull’archetto. Dopo l’innesto usare `VERIFICA_INNESTO=1 node prove/morbidi-gente.mjs` e `node prove/appoggi-pista.mjs`. La prova con l’innesto caricato in memoria ha verificato 34 stampi, 4.688 appoggi e 259.776 vertici. Scarto verticale nullo, laterale massimo di 2,011 mm fra sci e snowboard. Passano anche `node prove/scarpe-gente.mjs` e `node prove/contatto-aggancio.mjs`.

[Confronto ravvicinato](../prove/fogli/codex-morbidi-cpu.jpg) con lo scarpone rigido precedente a sinistra e il morbido a destra, isolato e poi calzato nelle due taglie. Sono le geometrie di gioco renderizzate in Blender su CPU con materiali approssimati, senza pantaloni per esporre le parti coperte. Il controllo delle intersezioni delle superfici in Blender ha trovato i 66 pezzi collegati.

## Limiti

La fascia anteriore dista dalla tomaia fra 0,92 e 8,24 mm. L’archetto sfiora il tallone entro mezzo millimetro e si allarga ai lati fino a 36,72 mm nella taglia più piccola. Al collo nudo restano 10,67–26,46 mm per il risvolto dei pantaloni. Verificare su PC e Pixel le pose in piega con la ghetta, il passaggio dal modello con ossa alla sagoma e il costo del primo caricamento. La prova in Blender non misura la resa del materiale WebGL.
