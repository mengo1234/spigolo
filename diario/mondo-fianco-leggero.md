# Fianco del modello leggero

> Nota storica di e9d66740. Per gli agganci attivi, le misure definitive e i passaggi vedere mondo-fianco-applicato.md.

Base `390d9e29`, ramo `codex/mondo-fianco-leggero`. Riferimento Mac 52438714784, turchese leggera, retro 90 e lato 135. Il volume centrale sporge sotto la giacca e il profilo cambia bruscamente direzione sotto il gluteo.

## Proposta per Maxwell e coordinatore

Il modulo è scollegato in gioco. Dopo le modifiche di Maxwell, importare `import { fiancoLeggero } from './fianco-leggero.js'` in entrambi i moduli. Sostituire soltanto l'inizializzazione locale di F in `bacino` di `src/bacino-sagome.js` e in `pantalone` di `src/pantaloni-sagome.js` con `F = fiancoLeggero(fianchi(J, C), J, C, lod)`. Lasciare intatti la cache di fianchi, alzaOrlo e orloGiacca. Applicare insieme i due agganci perché posizioni e normali usino lo stesso campo. Se Maxwell ha già ridotto il volume, rimisurare prima di sommare le correzioni.

In precalcolo la correzione rientra al centro del retro e scarica la piega bassa sulle due cosce. Le due intensità si combinano in quadratura per contenere lo spostamento dove si sovrappongono. Restano esclusi tavola, LOD 1 e 2, seduta, ginocchio alto e busto quasi orizzontale.

## Prova virtuale

`node prove/mondo-fianco-leggero.mjs` con Node 24. registerHooks inserisce i due agganci solo in memoria su questa base. Dopo l'integrazione occorrerà aggiornare la prova per confrontare la nuova base con gli agganci reali. Le misure usano i pesi di mondo-turchese sulla taglia 2. Il centro è la Z del vertice posteriore dell'anello 2 del bacino meno la media dei due vertici a ±2 settori, positiva verso l'interno. L'angolo è la massima deviazione 3D del meridiano posteriore 6 ai due anelli .10 e .22 delle due gambe.

| Fotogramma | Centro mm prima → dopo | Angolo prima → dopo |
| --- | --- | --- |
| 45 | −6,87 → 0,94 | 24,68° → 15,41° |
| 90 | −5,17 → 2,85 | 17,27° → 11,22° |
| 135 | −6,41 → 1,47 | 28,08° → 18,65° |

Tutte e quattro le deviazioni scendono in ciascuna posa interpolata. Sulle quattro pose di base delle dieci taglie, tre LOD, verificati conteggi, posizioni finite e normali restituite dal campo. Spostamento massimo 15,56 mm, taglia 2 fino a 14,73 mm. Posizioni identiche su tavola, LOD ridotti, dal taglio .46 in giù sul LOD 0 e nella seduta ferma 7 provata sulla taglia 2.

Solo Node leggero su Windows. Le misure non certificano la silhouette renderizzata, la continuità delle bande scure né il costo Mac. Riprendere retro 90, lati 135 e 45, transizione fra le pose e cambio LOD. Verificare luce, eventuali aperture sotto l'orlo e sovrapposizioni fra coscia e bacino.
