# Sorriso e volta orale

Ramo codex/mondo-sorriso da a4c5d751, allineato a origin/main dcc095d2 (merge baa26e0b). Confrontati tu-labbra-sorride dei giri 52405850010 e 52412120789 e maestro-labbra-beve del secondo. Preflight con fetch, merge, novita.sh, PR e controllo delle prenotazioni e delle differenze Git. Nessuna sovrapposizione rilevata con Claude.

## Causa

Al fotogramma 35 del sorriso il labbro superiore sale, ma il primo anello interno ne segue solo il 52% e quello successivo il 26%. La volta al centro scende 1,812 mm sotto il bordo, davanti alle corone. In src/volti.js il solo movimento verticale del sorriso segue il labbro con pesi 1,10, 0,78 e 0,35 sulle prime tre sezioni interne, sfumati fino ai pesi originali verso le guance. Il primo anello interno ora sale 0,494 mm sopra il bordo. Identici contorno di pelle, angoli laterali, anatomia di src/arcate.js, lingua, materiali e movimenti di apertura e bevuta. Nessun calcolo aggiunto per fotogramma.

## Prove leggere

Eseguire node prove/mondo-sorriso.mjs. Per il riferimento impostare SORRISO_PRIMA=1 con la stessa prova caricando src/volti.js da a4c5d751. Posa dello studio a 60 Hz dal frame 0 al 35. Raggi paralleli locali da 0,25 a 2 mm sotto nove punti del bordo superiore, contando solo quelli che incontrano l'arcata superiore. La colonna anteriore considera intersezioni con z maggiore di 116 mm.

| Gesto e angolo | Raggi anteriori coperti prima → dopo | Tutti i raggi sui denti superiori coperti prima → dopo |
| --- | --- | --- |
| Tu sorride 0° | 57 → 0 su 71 | 58 → 0 su 72 |
| Tu sorride −25° | 49 → 0 su 62 | 57 → 6 su 70 |
| Maestro beve 0° | 0 → 0 su 25 | 0 → 0 su 25 |
| Maestro beve +35° | 0 → 0 su 19 | 3 → 3 su 22 |

Le occlusioni residue riguardano punti arretrati. Nei 108 passi per volto, inclusi sorriso e rilascio, il dislivello minimo fra primo anello interno e labbro ai nove punti passa da −2,194 a +0,030 mm per il protagonista e da −1,372 a +0,782 mm per il maestro.

Passano anche node prove/mondo-bocca.mjs e node prove/mondo-lingua.mjs. A ±38° nessun campione vuoto o della vecchia parete nera in apertura e bevuta. Ripetuta in memoria la griglia obliqua di mondo-lingua anche sul sorriso di entrambi con lo stesso esito. Le prove locali escludono prospettiva esatta, ombreggiatura e colore finale. Da ricontrollare sui Mac con il coordinatore le due foto del frame 35, le radenti a ±38° e il rilascio del sorriso. Nessun browser, build o workflow avviato.

Durante il ricontrollo è comparso ba4145e9 su codex/mondo-bordo. In volti.js cambia solo l'importazione. Prova ripetuta anche caricando in memoria quel bordo a 96 punti e riallineando i campioni al centro geometrico del labbro. Restano liberi 62 punti anteriori su 62 a −25° e 19 su 19 a +35°. Ramo esterno non integrato.
