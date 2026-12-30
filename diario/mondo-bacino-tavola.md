# Raccordo tra bacino e cosce nella caduta in tavola

Ramo codex/mondo-bacino-tavola, base 6a9b2a08 che include main 01fb7b9e. Controllati novita.sh, sovrapposizioni, PR e rami Claude recenti. Il coordinatore ha ceduto src/bacino-sagome.js e src/pantaloni-sagome.js per questo intervento.

Nel giro 52430598683 la giacca copre la cintura ma in orlo-tavola-1--35 e 2--35 si legge un cambio di luce netto alla radice delle gambe. Gli anelli radi rientrano sotto la giacca, oltre i 12 mm a cui versoForma smette di fornire una normale comune. Nella caduta con busto disteso e anche aperte i livelli 1 e 2 ora usano il gradiente di un ellissoide per il bacino. Sui primi due anelli il centro delle normali si sposta verso il ginocchio e di 16 mm verso il fianco. La griglia normalizza come prima. Cambia la luce sulla superficie, il contorno poligonale resta identico.

## Ripetere su Node 24

```sh
node --max-old-space-size=384 prove/mondo-bacino-tavola.mjs
```

La prova legge i due sorgenti della base con git show e usa le funzioni di folla.js in memoria. 183 combinazioni con tutte le 29 pose di pista per le taglie 8 e 9 e tre pose sci per la 2, ai tre livelli. Identici posizioni e indici di bacino e gambe, maglia del busto completa e normali fuori dalla posa 25 ai livelli 1 e 2. Quindi nessun nuovo incrocio geometrico nelle maglie confrontate. Nessun cambio a pose, selezione del livello, materiali, shader o numero di triangoli.

Per la posa 25 la prova interpola le normali lungo le intersezioni fra triangoli del bacino e delle cosce. Include anche un controllo di visibilità a −35° con occlusione di busto e pantaloni. Risultati in gradi per le due taglie.

| Livello | Campioni | Media | P95 | Massimo | Visibili | Media visibili | Massimo visibili |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 186 | 24,80 → 10,40 | 43,30 → 23,39 | 46,10 → 24,46 | 58 | 33,85 → 8,73 | 46,10 → 22,69 |
| 2 | 86 | 56,89 → 17,06 | 72,70 → 25,16 | 77,79 → 34,69 | 34 | 61,50 → 15,91 | 72,70 → 24,37 |

Le chiamate a campo durante la costruzione delle tre superfici passano da 2569 a 1855 e da 1477 a 1183. Nessuna nuova operazione per fotogramma. Non sono misure di tempo CPU o GPU.

## Controllo indipendente Mac

Ripetere mondo-varianti sulla 3, taglia 8, posa 25, pesi azzerati tranne canale 24 a 1. Confrontare 0° e −35° ai tre livelli con il dopo di 52430598683. Guardare il gradino scuro sulla coscia vicina, il cuneo tra le gambe, la continuità con la cintura e il passaggio verso il ginocchio. Il livello 0 è il controllo invariato. La prova locale precede le deformazioni GPU e non verifica eventuali vuoti preesistenti, ombre, occlusione degli attrezzi o transizioni animate. Nessun browser o workflow avviato.
