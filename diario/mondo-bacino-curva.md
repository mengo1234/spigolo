# Bacino leggero in curva

Base 050e1d46, ramo codex/mondo-bacino-curva. Main già incluso al controllo. Verificati novità, PR, sovrapposizioni e rami Claude. Riferimento fotografico 52452087252, retro e lato 45, 90, 135.

La calotta vicina ha 9 fasce e 18 settori. Le colonne posteriori a 20 e 40 gradi distribuivano il volume su un pianoro largo, mentre al polo le due cosce convergevano. Le cosce hanno 12 settori e sezioni iniziali a 0, .10, .22 e .34. Ho lavorato nel campo comune in fianco-leggero.js, conservando anelli, indici e UV. In flessione il rilievo si concentra ai lati del centro, la fascia esterna rientra e il polo si raccorda alla piega inferiore. L'effetto sfuma con inclinazione e spazio anca-ginocchio. Nessuna modifica a orlo, mani o soglie esistenti.

## Confronto della superficie

Eseguire in serie dalla radice con Node e la base disponibile in Git.

- node prove/mondo-bacino-curva.mjs
- node prove/mondo-incroci.mjs
- node prove/mondo-fianco-leggero.mjs
- node prove/mondo-orli.mjs --passaggi --fitto

Sul corpo 2 della 43, fotogramma 90 (pesi .45 e .55 delle pose 0 e 3), larghezza a 40 mm sotto l'anca da 386,16 a 374,23 mm. Arretramento centrale rispetto alle due sonde a 40 mm per lato, a 15 mm sotto l'anca da 8,09 a 14,31 mm e a 125 mm da 2,96 a 24,70 mm. La misura inferiore è sensibile alla tangenza dei raggi e non rappresenta lo spostamento di un vertice. A 45 e 135 scende rispettivamente da 10,31 a 9,26 e da 10,11 a 9,83 mm.

Passate 9 sezioni sui corpi 0, 2, 5 senza nuovi rovesci rilevati. Posa ferma 7 identica alla base su 5 corpi per 3 livelli. Incroci residui zero su 528 casi, controllo fianco superato, orli senza incroci o normali discordi anche nei passaggi fitti. Solo Node in serie su Windows.

Da verificare su Mac la profondità della gola al fotogramma 90, la continuità a 45 e 135 e lo stacco al cambio di livello. Nessun confronto visivo della modifica eseguito qui.
