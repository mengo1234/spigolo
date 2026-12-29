# Feltro e pelo alle feste

A persone: in `src/cappelli-festa.js` ho conservato gli abbinamenti di `LANE`, il feltro, il cordone, la forma della testa e il montaggio. Sette combinazioni nel guardaroba.

Sul tirolese il rachide unisce alla corda le barbe prima sospese. Due ghiere stringono il pennacchio e la boccola ha labbri arrotolati. Ho ridistribuito i peli in ciuffi di tre sulla fascia del colbacco e sulla stoffa maculata. La luce radente è più calda e meno intensa. Il colbacco ha una bordatura continua, i lacci si torcono e si ripiegano e hanno due legature. Nelle orecchie del copricapo con le corna la pezza rosa incontra la fodera sui bordi, chiudendo la vecchia apertura di 16 mm. Alla radice delle corna si vede un risvolto di stoffa.

`node prove/feltro.mjs` controlla su sette varianti e tre distanze che i due lembi condividano le stesse coordinate dove si uniscono, che le normali siano unitarie e che restino invariati il numero di materiali e il limite di triangoli della versione precedente. Il lavoro si esegue alla creazione del modello.

| Capo | Vicino | Intermedio | Lontano |
|---|---:|---:|---:|
| Tirolese | 42.580 → 42.292 | 13.814 → 13.610 | 1.508 |
| Colbacco | 82.311 → 78.049 | 15.300 → 14.328 | 992 |
| Con le corna | 79.084 → 78.972 | 16.050 → 15.986 | 912 |

Per il telefono restano da verificare la transizione fra le ciocche alle due distanze e la stabilità del pelo sulle sagome in controluce. I nastri hanno la piega modellata, senza simulazione indipendente del vento.
