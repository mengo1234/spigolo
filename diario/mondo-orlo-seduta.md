# Orlo basso in seduta e caduta

Base 050e1d46, ramo codex/mondo-orlo-seduta. Origin/main 01fb7b9e incluso. Preflight iniziale e finale, novita.sh, PR aperte, sovrapposizioni, CANTIERE del coordinatore e cronologia dei percorsi controllati. Unico sorgente di gioco modificato src/bacino-sagome.js in orloGiacca e funzione locale del risvolto. Immutati bacino, gambe, mani, pesi e tempi.

## Confronto con il Mac 52450451755

- attacchi/dopo-tavola-155-0.png e livelli 1, 2. Il pannello davanti scendeva sotto il piano della pista. Sale gradualmente verso il ventre, distribuendo la piega sui due fianchi. Dietro l'elastico torna verso il bacino. In posa 6 la quota minima sul piano tangente del banco passa da −61,55 a +5,07 mm su tutti i livelli. Il punto centrale posteriore scende di 14,56 mm. La massima deviazione fra due lati consecutivi del bordo passa da 30,89° a 29,98°, 50,38° a 49,70° e 74,58° a 74,48°. Resta angoloso soprattutto a sei lati. Verificare anche la vista 65° e quella opposta.
- zip/dopo-rotola-2-8-3-1.png. In sci 8→9 a 3/8 il centro del bordo posteriore passa in Z locale da −267,81 a −237,05 mm. Il risvolto lungo il busto riduce la sporgenza di 30,76 mm ai tre livelli. Da rivedere la silhouette in luce radente.
- La seduta 7 trattiene il pannello fra le cosce in preparazione alla chiusura. Il codice non dipende dalle coordinate dei guanti.

## Prove leggere seriali Windows

```sh
node --max-old-space-size=384 prove/mondo-orlo-seduta.mjs
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs --passaggi --fitto
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-allaccio-tavola.mjs
```

La prima include mondo-incroci e il confronto con 050e1d46. Confermate le 824 coppie storiche risolte, zero su 528 casi statici, controlli di integrità e copertura. Zero nei 3.024 campioni di mondo-orli, incluse 1.860 interpolazioni di caduta, zero normali discordanti nel rotolamento. Allaccio superato su 8 e 9 ai tre livelli. Nessun browser o workflow.

## Passaggio aggiuntivo 7→6, distinto dal rotolamento

33 pesi a passi di 1/32, estremi inclusi, sulla 8. Ripetuto in memoria sulla 9 con risultati identici. La variante di Mencius 7720dd02 sul passaggio puro applica alla 7, 8 e 6 i pesi (1−t)², 2t(1−t), t². Verificata in memoria l'identità di questi pesi con maniAllaccio del commit. Nessuna integrazione del suo ramo. Non copre tutte le combinazioni con residuo di altre pose.

| Percorso / LOD | Campioni con incroci | Coppie | Picco coppie | Massimo locale mm |
| --- | --- | --- | --- | --- |
| Mencius 0 | 20 → 19 | 1960 → 1694 | 167 → 143 | 31,74 → 31,74 |
| Mencius 1 | 18 → 18 | 981 → 693 | 79 → 72 | 57,00 → 55,79 |
| Mencius 2 | 20 → 20 | 682 → 569 | 60 → 49 | 97,47 → 94,92 |
| Diretto 0 | 27 → 26 | 2502 → 2442 | 153 → 153 | 28,25 → 27,72 |
| Diretto 1 | 27 → 26 | 1049 → 944 | 80 → 65 | 57,15 → 57,15 |
| Diretto 2 | 28 → 27 | 765 → 697 | 46 → 43 | 84,63 → 84,63 |

La prova vieta nuovi campioni con incroci e aumenti di totale, picco, profondità massima e discordanze per livello e percorso. Per Mencius vieta inoltre aumenti di coppie per singolo campione. Nel diretto aumentano localmente le coppie già presenti a LOD 0 negli indici 7, 20, 21, 23, 28, a LOD 1 in 20, 21, 23 e a LOD 2 in 24, 27. I valori sono numeratori su 32. Le discordanze nel diretto scendono da 7 a zero. La misura include triangoli nascosti e stima la separazione lungo le normali delle facce. Non garantisce contatto con la neve triangolata, visibilità o assenza di intersezioni fra campioni. Verificare la chiusura in gioco con la regia integrata.
