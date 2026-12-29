# Recupero IK, confronto indipendente

Ramo codex/mondo-recupero-ik da 7f73e8e1 contro il genitore 9dd547fa. Solo prova e diario. Preflight su main, novità, PR, sovrapposizioni e rami Claude recenti. Node 24, in serie, senza browser né workflow.

    node --max-old-space-size=320 prove/mondo-recupero-ik.mjs --dettaglio

La prova usa mondo-puntali-accelerazione, sostituisce in memoria solo Sciatore del genitore e confronta entrambe le braccia nel riferimento locale dello sciatore. Cresta e Fuorivia, profili +1 e −1, velocità iniziale 2 m/s, 3 secondi. Il quadro f misura il passo f−1 → f. Nelle righe di dettaglio dopo profilo/quadro/lato, velocità e fase compaiono la somma degli scarti di polso e gomito in metri, le coppie prima/dopo di O, F e R in gradi/s e la quota della maglia del puntale in mm. Gli estremi angolari sono diagnostici, la conclusione della prova non certifica la fluidità.

## Rotazione e rilascio

Massimi sull’intera sequenza sui quattro percorsi, in gradi/s. O e F usano gli assi dei segmenti. U e R includono la rotazione attorno all’asse con i quaternioni dello scheletro.

| Hz | O omero | F avambraccio | U omero completo | R avambraccio completo |
|---|---|---|---|---|
| 30 | 373 → 482 | 459 → 500 | 429 → 533 | 462 → 509 |
| 60 | 371 → 503 | 458 → 623 | 429 → 554 | 463 → 636 |
| 120 | 371 → 511 | 458 → 726 | 429 → 559 | 464 → 756 |

Il picco più critico precede il recupero. Fuorivia −1 sinistra a 120 Hz, quadri 314–317, velocità 6,967 / 6,980 / 6,992 / 7,004 m/s. R dopo 515 / 637 / 756 / 543 °/s contro 462–463. La distanza dalla neve passa da 0,49 a 5,95, 22,05 e 27,75 mm. A 60 Hz Fuorivia +1 sinistra 157–160, R dopo 451 / 561 / 636 / 468. La finestra di peso in ik-puntali.js fra 6,963 e 7 m/s coincide col picco. Concorrono il rilascio temporale e il ritorno della quota. La prova non separa causalmente i termini. Verificare un rilascio anticipato e più distribuito entro 7 m/s senza filtrare la posa e ricontrollare il quarto contatto. Il picco dell’omero al secondo colpo è distinto e avviene a circa 5,5 m/s.

## Ginocchio ed esclusioni

Minimi polso / gomito dal centro del ginocchio omolaterale, in mm per il candidato. Cambia solo il minimo del polso a 120 Hz sull’intera prova, da 320,26 mm (Cresta +1, 151 sinistra) a 320,92 mm. Il minimo del segmento gomito–polso coincide con quello del polso.

| Hz | Intera prova | Ritorno da fase 0,54 |
|---|---|---|
| 30 | 318,61 / 576,97 | 437,60 / 690,37 |
| 60 | 321,82 / 580,55 | 437,09 / 674,20 |
| 120 | 320,92 / 581,25 | 424,28 / 659,58 |

Nel ritorno polsi e gomiti identici per ogni campione. Durante il carico il gomito si avvicina anche di 39 mm al quarto impulso, lontano dal minimo. Nessuna certificazione di contatto fra superfici vestite, lacci o asta. Ultimo colpo troncato a 3 s. Identità nei 320 / 634 / 1248 campioni lato-quadro fuori quota o da 7 m/s. Per ogni frequenza, due ancore attive poi interruzione immediata con fotocamera, lezione, tavola, piedi, 7 m/s, uovo pieno, aria, caduta o leva assente. Stessa posa del genitore e ancore azzerate in tutti i 27 passaggi. Caduta simulata con flag in Anima, non l’intera sequenza di caduta.

## Riprese da richiedere

Riprodurre il banco analitico con quadro iniziale 0, pressione ai quadri arrotondati [12,40,78,116] × Hz/60. Impulsi a 30 Hz [11,33,56,79], 60 Hz [23,66,110,155], 120 Hz [46,132,220,310]. Il film a due colpi e la discesa su Saxner II non condividono questi indici. Profilo sinistro e tre quarti anteriore a camera solidale, includere spalla, guanto, ginocchio e puntale.

- 120 Hz Fuorivia −1, 309–318 e 326–338. Picco 316, gomito 328, polso 331, ritorno 337.
- 60 Hz Fuorivia +1, 153–161. Fuorivia −1, 163–170 per gomito 164 e polso 166.
- 30 Hz Cresta −1, 79–84 per rotazione 82. Fuorivia −1, 82–86 per ginocchio.
- Secondo colpo Fuorivia +1, omero sinistro ai quadri 38 / 75 / 150 a 30 / 60 / 120 Hz, includere tre quadri per lato.
