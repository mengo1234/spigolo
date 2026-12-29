# Profilo dei pantaloni della sagoma leggera

29 dicembre 2026 · codex/mondo-profilo-leggero · base defd62a7 che comprende origin/main 158b1255.

Nelle foto dopo-turchese-leggera del giro 52406851604, soprattutto profilo 135 e retro a 2 m, la coscia si svuota appena sotto il bacino e il fondo si allarga di colpo. In src/pantaloni-sagome.js ho mantenuto la proiezione sul bacino e prolungato il volume della coscia verso il ginocchio. Ho allungato il raccordo sulla rotula, sostituito le creste alternate con una piega posteriore sotto carico e dato volume al polpaccio dietro e verso l'interno. La ghetta si apre gradualmente con un lembo laterale. Stessi anelli, settori, UV e fodera. Il profilo è condiviso dalle sagome leggere. Nessun intervento sul corpo con scheletro.

## Verifiche Node

- node prove/mondo-profilo-leggero.mjs verifica cuciture e coordinate di sci e tavola sui tre livelli, poi entrambe le gambe del corpo 2 in quattro pose. In diretta le larghezze in mm alle quote .34 .41 .46 .50 .55 .61 .72 .84 .92 .985 passano da 179 171 148 139 136 130 140 133 167 159 a 181 174 161 148 141 135 153 145 161 163.
- node prove/pantaloni-sagome.mjs passa su 180320 facce, zero rovesci e zero punti fuori nella verifica della fodera.

## Ripresa Mac da fare

Confrontare 43 leggera con defd62a7 a parità di atlante. Usare profili 45 e 135 per rotula e zona dietro il ginocchio, retro a 2 e 4 m e le due curve per interno coscia e orlo. In movimento controllare la gamba scarica e il cambio di dettaglio. Restano separati la forma centrale del bacino e i segni dipinti, comprese le quattro righe in Q.gamba di folla.js nella base. Nessuna verifica visiva della nuova versione su Windows.
