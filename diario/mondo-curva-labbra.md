# Labbra giocabili in profilo

Copia modelli, ramo codex/mondo-curva-labbra da 57578873. Controllati main, novità, PR, sovrapposizioni e rami Claude pubblicati. Cantiere e riprese al coordinatore.

La linea di contatto aveva già 96 punti. Nel piano mediano rimanevano tre lati sopra e quattro sotto. In src/bordo-labbra.js divido i sette lati condivisi e applico una suddivisione quadratica ai cinque punti interni delle sezioni e ai loro delta. Estremi fissi, pesi Head identici. Le righe di indici sono specifiche dei due GLTF e vanno riviste se cambia l'esportazione. Nessun cambiamento a parlato, materiale o animazioni.

## Verifica CPU

Con Node 24 e il commit base disponibile, eseguire `node prove/mondo-curva-labbra.mjs`. Verifica posizioni e delta originali fuori dai cinque punti, attributi, pesi, indici, orientamento delle facce interessate, ingombro e deviazione massima fra segmenti consecutivi. 36 campioni per testa con riposo, M A I O U, sorriso, rilascio, apertura, bevuta e masticazione.

| Sezione | −90° prima → dopo | +90° prima → dopo |
|---|---|---|
| Tu sopra | 56,69 → 29,90 | 56,67 → 29,89 |
| Tu sotto | 42,20 → 21,80 | 42,18 → 21,80 |
| Maestro sopra | 43,84 → 29,53 | 43,83 → 29,54 |
| Maestro sotto | 38,66 → 19,80 | 38,68 → 19,81 |

Proiezione prospettica a 28 cm in coordinate del modello. Spostamento massimo dei punti preesistenti 0,591 e 0,486 mm. Area minima dei triangoli interessati rispetto al genitore 42,75% e 41,87%, zero inversioni rilevate. Tu 3276 → 3290 triangoli, maestro 3336 → 3350. Sette vertici aggiunti a testa, attributi, morph e indici per 1288 e 1204 byte in più. Preparazione una tantum, stessi materiali e nessun nuovo aggiornamento JS per quadro. Tempo GPU non misurato.

Passate in serie anche le prove esistenti mondo-labbra-profilo, mondo-commissure, mondo-canini, mondo-bocca, mondo-sorriso, mondo-lingua e mondo-viso con Node, senza cambi. La prima verifica anche i raggi a riposo e su M.

## Ripresa

La sezione mediana non misura il contorno visibile completo, le ombre o l'occlusione del cavo orale. Da confrontare sul Mac nelle stesse macro di 52465172931 con il server relativo a ciascuna versione e CHROME impostato.

```sh
PORTA=5410 ANGOLO=metal LABBRA_MAC=prima node prove/mondo-labbra-profilo.mjs
PORTA=5410 ANGOLO=metal LABBRA_MAC=dopo node prove/mondo-labbra-profilo.mjs
```

Controllare soprattutto ±90° riposo, M, U e sorriso e ±65° nel passaggio ai lati della sezione. La verifica visiva resta indipendente. Nessun browser, render o workflow locale.
