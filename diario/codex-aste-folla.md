# Aste della folla in pista e all'imbarco

A persone: in `src/folla.js` distinguo le pose con appoggio voluto, passo i bastoncini a `src/aste-folla.js` e mantengo i materiali della folla. Nessun intervento sulla cache, sulla presa degli sci o sui movimenti del giocatore.

La sagoma usava un tubo e un anello sospeso. Ora impugnatura con testa smussata, fermo colorato, sede sul tubo, laccio da 12,5 mm intorno al polsino, fusto rastremato, rotella con razze e mozzo, puntale brunito. Le misure riprendono `BASTONI`, il profilo di `bastoni-forme.js` e la larghezza della fettuccia di `mani-addosso.js`. Il bastone completo di Cresta richiederebbe 586 triangoli anche da lontano. Per le sagome c'è una variante ridotta con la stessa tavolozza delle divise e della pista. A media distanza la coppetta è piena. Le due rotelle portate nella stessa mano sono sfalsate.

Prima sette pose da fermo affondavano la punta fino a 119 mm. In marcia i puntali passavano 212–251 mm sotto il pavimento. Ora ruotano mantenendo la lunghezza di 1,10 m dal pugno. Nelle 25 verifiche di appoggio penetrano nella neve meno di 21 mm. Su 480 campioni di passo la variazione della lunghezza interpolata resta entro 0,045 mm e le punte rimangono da 18,85 a 54,25 mm dal piano. L'appoggio riguarda il piano locale, in pista irregolare resta da verificare la quota rispetto alla neve disegnata.

- `node prove/aste-folla.mjs` controlla appoggi, lunghezza e marcia su vertici e pose.
- `node prove/guanti-sagome.mjs` legge il nuovo profilo effettivo, conservando i limiti di presa. Su 207.552 controlli del guanto nessuna inversione. Scarto massimo delle dita 1,72 mm, del pollice 1,83 mm, sul secondo bastone 0,97 mm.
- Verificati anche `imbarco-npc`, `sci-portasci`, `scarpe-sagome` e `imbottiti` con il caso di fila piena dal commit `3e0f9ce`.

| Corpo 0 in pista | Vertici prima e dopo | Triangoli prima e dopo |
| --- | ---: | ---: |
| Vicino | 4.441 → 4.703 | 4.530 → 4.818 |
| Medio | 1.848 → 1.960 | 1.634 → 1.740 |
| Lontano | 640 → 640 | 548 → 548 |

Nessun nuovo materiale, disegno o caricamento. I calcoli vengono eseguiti durante la costruzione delle pose. Sul Pixel controllare il cambio di dettaglio della rotella e la leggibilità del laccio fra i due manici sul tappeto.

Stessa camera e luce nel confronto locale CPU in `prove/uscite/aste-folla/{prima,dopo}.jpg`. I fotogrammi CPU usano colori sui vertici, senza atlante e ombre. Per il confronto WebGL sul server di `c3f9481` e su quello corrente cambiare solo porta e suffisso.

```sh
PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/aste-folla.studio prove/uscite/aste-folla-dopo.jpg 3
```
