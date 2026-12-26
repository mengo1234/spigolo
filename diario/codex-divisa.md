# Radio e cinturone della pattuglia sugli sci

A persone: ho conservato la sartoria della giacca, i quattro colori della dotazione, la fondina, il porta manette e il gesto radio. Il nuovo attacco segue la stoffa già animata senza intervenire su `persone-corpo.js`, `corpo-vero.js`, sulle mani o sulle pose.

## Cosa si vede in partita

`carabinieri.js` chiede a `CorpiVeri` i tre agenti 5, 12 e 23. Se i corpi sono pronti e disponibili, entrano entro 28 m ed escono oltre 34 m. Il dettaglio massimo entra sotto 6,5 m ed esce oltre 7,5 m. La sagoma lontana rimane quella di `figure-azione.js`.

- `src/fascia-divisa.js` taglia la geometria della giacca a cinque quote e trova l'ultima intersezione della stoffa lungo ciascun raggio. I due livelli condividono le sezioni in fase di costruzione. I pesi delle ossa di spalla e petto si mescolano lungo il cavo, con i due anelli di estremità vincolati ai rispettivi connettori.
- `src/divisa.js` avvolge il cinturone sui tre profili della vita. I risvolti rientrano nella stoffa. La fibbia ha una chiusura centrale e sei passanti rivettati trattengono la fascia. Patte, impunture, automatici, clip, feritoie del microfono, display e antenna con ghiera escono dal profilo. La clip si avvicina alla zip perché la mano raggiunge quel punto durante `P.radio`. Il tasto rosso resta sul bordo verso il guanto. Nel livello medio la clip compensa la diversa imbottitura del guanto.
- La dotazione si cuce nella stessa maglia della persona. Usa il materiale condiviso e il canale `cuoio`. I riflessi dipendono dai bordi smussati e dalle tinte già presenti. Nessun caricamento aggiuntivo, nessuna ricerca sul terreno o sulle ossa per ogni fotogramma. I dettagli più piccoli spariscono a distanza.

## Misure

Il test `node prove/divisa.mjs` usa i dati locali del gioco, `K.cuci`, `CorpiVeri.veste` e la riga di matrici di `Posa.scrivi`. Tre corporature per due livelli, ciascuna nelle 40 pose di servizio e in nove raccordi fra mano a riposo e radio, per 294 combinazioni sul cavo. Verifica anche pesi normalizzati, normali, aree, colori, livelli e assenza di dotazione aggiuntiva nei livelli 2 e 3.

| Controllo sulla dotazione | Prima | Dopo |
| --- | ---: | ---: |
| Triangoli vicini | 3.560 | 5.836 |
| Triangoli medi | 1.524 | 812 |
| Scarto massimo terminale del microfono | 4,0 mm | < 0,05 mm |
| Scarto massimo terminale della radio | 40,7 mm | < 0,05 mm |
| Sporgenza massima della faccia esterna del cinturone rispetto alla giacca, vicino | 35,2 mm | 10,0 mm |
| Sporgenza massima a media distanza | 40,2 mm | 19,2 mm |

Il cinturone si misura sulla giacca cucita a riposo per 52 angoli da vicino e 26 a distanza. Entrambi i risvolti sono sotto la stoffa a ogni angolo campionato. Il nuovo tasto arriva a 0,0–0,9 mm dai triangoli del guanto durante la chiamata. Rimangono almeno 427,9 mm da fermo e 330 mm nella posa sci. La misura del punto più vicino non descrive la pressione delle singole dita o le minime penetrazioni durante i raccordi.

Superati anche `node prove/pattini.mjs` e `node prove/luce-stoffa.mjs`.

## Riprese

Con lo stesso copione `prove/divisa.studio` sui due server, uno alla volta, impostare `CHROME` sul percorso del browser e cambiare solo il nome del foglio.

```sh
PORTA=5420 L=610 A=600 node prove/persone-studio.mjs prove/divisa.studio prove/uscite/divisa-prima.jpg 3
PORTA=5420 L=610 A=600 node prove/persone-studio.mjs prove/divisa.studio prove/uscite/divisa-dopo.jpg 3
```

Le dodici viste inquadrano i corpi cuciti, senza accessori esterni alla maglia come casco, sci e bastoni. Prima fila petto, radio e microfono a riposo. Seconda fila fibbia, tasca e fondina. Terza fila gesto, curva e modello medio. Ultima fila gesto di lato e dal basso, poi chiusura dietro la schiena. Sul Pixel reale restano da verificare la leggibilità del tasto, lo sfarfallio della spirale al sole e il cambio di dettaglio tra 6,5 e 7,5 m con la pattuglia in movimento.
