# Profilo dei pantaloni della sagoma leggera

29 dicembre 2026 · codex/mondo-profilo-leggero · base defd62a7 che comprende origin/main 158b1255.

Nelle foto dopo-turchese-leggera del giro 52406851604, soprattutto profilo 135 e retro a 2 m, la coscia si svuota appena sotto il bacino e il fondo si allarga di colpo. In src/pantaloni-sagome.js ho mantenuto la proiezione sul bacino e prolungato il volume della coscia verso il ginocchio. Ho allungato il raccordo sulla rotula, sostituito le creste alternate con una piega posteriore sotto carico e dato volume al polpaccio dietro e verso l'interno. La ghetta si apre gradualmente con un lembo laterale. Stessi anelli, settori, UV e fodera. Il profilo è condiviso dalle sagome leggere. Nessun intervento sul corpo con scheletro.

## Verifiche Node

- node prove/mondo-profilo-leggero.mjs verifica cuciture e coordinate di sci e tavola sui tre livelli, poi entrambe le gambe del corpo 2 in quattro pose. In diretta le larghezze in mm alle quote .34 .41 .46 .50 .55 .61 .72 .84 .92 .985 passano da 179 171 148 139 136 130 140 133 167 159 a 181 174 161 148 141 135 153 145 161 163.
- node prove/pantaloni-sagome.mjs passa su 180320 facce, zero rovesci e zero punti fuori nella verifica della fodera.

## Ripresa Mac da fare

Confrontare 43 leggera con defd62a7 a parità di atlante. Usare profili 45 e 135 per rotula e zona dietro il ginocchio, retro a 2 e 4 m e le due curve per interno coscia e orlo. In movimento controllare la gamba scarica e il cambio di dettaglio. Restano separati la forma centrale del bacino e i segni dipinti, comprese le quattro righe in Q.gamba di folla.js nella base. Nessuna verifica visiva della nuova versione su Windows.

## 29 dicembre 2026 · fascia e fodera dopo a4143035

Integrato a4143035, che comprende origin/main dcc095d2. La prova estesa fallisce sulla base. Legge la prima quota della zona scura dalla V della maglia indicizzata della 43 e misura il bordo esterno meno la fodera lungo l'asse del gambale, settore per settore su entrambe le gambe dei corpi 0, 2 e 8.

In LOD 2 ho spostato il taglio .48 a .84 mantenendo sei intervalli e la rotula a .55. Ora la fascia inizia a .84 per tutti e tre i livelli invece di .99 in lontananza. Il taglio esterno a .985 è comune e il rimbocco posteriore lascia almeno 1 mm sopra la fodera.

Margini minimi nelle prime quattro pose di pista, in mm. Un valore negativo indica il bordo sotto la fodera.

| Attrezzo | LOD | Prima | Dopo |
| --- | --- | --- | --- |
| Sci | 1 | -2,22 | 1,98 |
| Sci | 2 | -1,57 | 2,63 |
| Tavola | 1 | -1,49 | 2,63 |
| Tavola | 2 | -1,49 | 2,63 |

Passano node prove/mondo-profilo-leggero.mjs e node prove/pantaloni-sagome.mjs. Su tutte le pose scia e fermo misurate il minimo passa da -3,93 a 1,00 mm. Su 180320 facce nessun rovescio e sui 9240 campioni di fodera nessuna uscita. Nessuna ripresa. Su Mac resta da osservare il passaggio da LOD 1 a 2 anche sul profilo sopra il ginocchio.
