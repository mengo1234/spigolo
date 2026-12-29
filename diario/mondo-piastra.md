# Piastra e cinghie della tavola a LOD2

Ramo codex/mondo-piastra da 9851413d. Preflight novita, PR, sovrapposizioni e prenotazioni. Riferimenti 52458583440, tavola a 65 e 155 gradi. Il livello lontano scartava l'intero attacco prima della costruzione delle fasce.

## Geometria

LOD2 usa la piastra di LOD1, lo schienale ridotto a due pannelli e due cinghie di sei campate ognuna. Il primo tratto scende fino alla piastra. La spalla della cavigliera arriva a 3 mm dal colmo per seguire la presa dei guanti lontani. I colmi rimangono a 163 e 110 mm nelle sagome. Aggiunta una sezione al 95% della lunghezza di ciascuna estremità per distribuire la curvatura. Nessuna modifica alle pose.

Per tavola LOD2 si passa da 44 a 136 triangoli, 60 per la tavola e 38 per attacco. La stessa variante serve anche per gli attrezzi puntino portati o lasciati. Totali delle sagome ferme LOD0/1/2 rispettivamente 5624/2086/908 per taglia 8 e 6398/2310/932 per taglia 9. Delta 0/0/+92. Tempi di rendering da verificare su Mac.

## Prove seriali Windows

`node --max-old-space-size=256 prove/mondo-soletta-tavola.mjs` e variante `--rapida` (allaccio solo LOD2) superate. Aggiornata la mia prova precedente che imponeva l'assenza degli attacchi a questo livello.

- Sette disegni di tavola, chiusura del guscio lontano senza spigoli aperti. Conteggi delle versioni da pista e da trasporto. Quattro appoggi delle cinghie su piastra per attacco ai livelli 1 e 2.
- Entrambe le taglie da tavola 8 e 9. In allaccio, quota minima del battistrada sopra la piastra 37 mm nel riferimento dell'attacco ai tre livelli. Zero incroci braccia e guanti contro tavola e attacchi ai pesi 0,25/0,5/0,75/0,9/0,96/1. Distanze finali guanti in mm 0,71 e 1,84 a LOD0, 3,14 e 3,71 a LOD1, 2,66 e 2,95 a LOD2.
- Undici pose di caduta (4–9, 24–28), entrambi i piedi e i tre livelli. Verificate le quote della piastra nel riferimento della tavola a partire dai giunti. Il test non copre le interpolazioni delle cadute né tutte le collisioni del corpo.

Confronto visivo da ripetere su Mac con la stessa regia di 52458583440 a ±65 e 155 gradi sui tre livelli, allaccio e rotolamento. Verificare anche la leggibilità dei nastri sottili. Nessun browser o workflow locale.
