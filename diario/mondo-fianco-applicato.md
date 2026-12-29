# Fianco applicato alle sagome

Ramo codex/mondo-fianco-applicato da a8a2b11b con origin/main 01fb7b9e incluso. Preflight e controllo finale con novita.sh, PR, sovrapposizioni e confronto dei rami. Ripresa la proposta e9d66740. I due agganci sono ora in bacino e pantalone. Il campo originale di fianchi resta alla giacca. Escluse le flessioni con F.pieghe di Maxwell. La prima applicazione spostava la chiusura inferiore della calotta e falliva il controllo di orientamento. Una sfumatura in funzione del rapporto fra raggio e quota preserva polo e primo anello. La stessa correzione guida le normali e le due superfici.

## Prove Node 24 su Windows, una alla volta

```sh
node --max-old-space-size=384 prove/mondo-incroci.mjs
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs --passaggi
node --max-old-space-size=256 prove/mondo-fianco-leggero.mjs
```

Per le 824 coppie uso l'antenato 390d9e29 come in e3a1ea11, verificati i due moduli identici a 70a1f2e1. Il secondo confronto usa a8a2b11b. Su 528 casi, zero coppie e zero mm residui. Identità completa con a8a2b11b nelle 28 combinazioni corrette, in tutte le giacche, sulla tavola e a LOD 1 e 2. Il test continua a richiedere identità pre e post Maxwell per i 500 casi storicamente puliti.

Rispetto ad a8a2b11b cambiano posizioni e normali del bacino e della parte alta delle gambe in 99 combinazioni a LOD 0, taglie 0, 2, 5, scia 0–3 e 9–23, fermo 0–6 e 8–14. Le altre 429 sono vincolate all'identità. Spostamento massimo 13,86 mm, limite 14 mm. Controlli su indici, UV, zone, luce, aree, verso delle facce e sonde della cintura. Nessun aumento delle direzioni scoperte. Su quattro pose base delle dieci taglie massimo 13,20 mm nella 2. Il controllo dedicato ora carica il riferimento con git show, gli agganci reali sono attivi.

| Frame turchese 2 | Centro mm prima → dopo | Angolo ° prima → dopo |
| --- | --- | --- |
| 45 | −6,87 → 0,94 | 24,68 → 17,42 |
| 90 | −5,17 → 2,85 | 17,27 → 11,22 |
| 135 | −6,41 → 1,47 | 28,08 → 23,15 |

Centro positivo verso l'interno, Z del secondo anello posteriore rispetto alla media dei due punti a ±2 settori. Angolo massimo fra segmenti consecutivi sul retro delle cosce agli anelli .10 e .22. Il prototipo virtuale a 135 arrivava a 18,65° ma non rispettava il controllo di orientamento su tutte le pose. Verificare su Mac la silhouette, il raccordo delle bande e l'orlo nelle stesse viste.

## Incroci fra pose

JSON di mondo-orli --passaggi identico prima e dopo, compresi i dettagli. Zero incroci in 615 statiche, 360 transizioni ordinarie e 189 spinte. Nel rotolamento restano 84 campioni su 420 con 704 coppie, inclusi contatti nascosti. I sette numeri di ogni cella indicano le coppie a 1/8, 2/8, 3/8, 4/8, 5/8, 6/8 e 7/8 della transizione scia. Il punto indica zero. Tutte le combinazioni omesse sono pulite, incluso 4→5.

| Pose / taglia | LOD 0 | LOD 1 | LOD 2 |
| --- | --- | --- | --- |
| 5→6 / 8 | · · 16 11 · · · | · · 4 · · · · | · · · · · · · |
| 6→7 / 0 | · 16 20 15 11 1 · | · · · 8 4 · · | · 10 9 6 · · · |
| 6→7 / 2 | · 19 20 14 12 1 · | · · · · 4 · · | · 10 9 6 · · · |
| 6→7 / 5 | · 13 17 15 9 1 · | · · · · · · · | · 10 7 6 · · · |
| 7→8 / 0 | · · · 1 1 · · | · · · · · · · | · · · · · · · |
| 7→8 / 8 | · 1 14 33 39 22 2 | · · 2 8 9 · · | · 6 14 27 16 9 6 |
| 8→9 / 0 | · 7 14 11 7 3 · | · · 8 3 1 · · | · 4 6 5 2 · · |
| 8→9 / 2 | · 9 16 11 3 3 · | · · 9 3 1 · · | · 4 8 5 1 1 · |
| 8→9 / 5 | · 5 13 5 1 1 · | · · 4 3 1 · · | · 2 4 4 2 · · |

Priorità di ripresa tavola 8 da 7 a 8 a 4/8 e 5/8, sci 0 e 2 da 6 a 7 a 3/8, sci 2 da 8 a 9 a 3/8. I conteggi non stabiliscono la visibilità o la profondità in movimento. Nessun browser o workflow.
