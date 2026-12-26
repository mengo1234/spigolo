# La battaglia di neve fuori dal rifugio

A persone: in `src/persone-cose.js` la forma vicina della palla nasce dallo stesso stampo del giocatore. In `src/persone.js` al rilascio passo l'ultima matrice visibile del guanto a `src/neve-npc.js`. È un gesto di scena, senza mirino, collisioni con persone o danni.

Il modello di `pallaPigiata` conserva le impronte delle dita. Unisco le due estremità della cucitura, saldo i poli e aggiungo piccoli grumi alla superficie, colorando di azzurro gli incavi. Da vicino sono 1.286 vertici e 1.903 triangoli sulla stessa istanza per mano e volo. Lontano restano 180 triangoli. La parabola fino a terra usa le velocità precedenti e la quota della neve nel punto d'impatto. Otto frammenti dalla riserva degli spruzzi cadono sul posto. Quando tutte le istanze sono occupate resta l'effetto già esistente.

`node prove/neve-npc.mjs` controlla normali, verso dei triangoli, ingombro, posa iniziale, distanza, riuso, caso di vasca piena e caduta sul pendio a quattro frequenze. Sul Pixel provare la festa all'aperto con più lanci simultanei. I frammenti usano ancora la quota del punto d'impatto e il volo non tiene conto degli ostacoli verticali.
