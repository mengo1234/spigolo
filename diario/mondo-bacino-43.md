# Bacino leggero della 43

Ramo codex/mondo-bacino-43 da 9851413d. Controllati novità, main, richieste aperte e sovrapposizioni. Nessun raccordo alle braccia sedute.

Nel giro 52458583440 la vista taglio-retro-90 mostra una superficie piatta sopra un intaglio a punta. Nei tre quarti 45 e 135 e nei profili si legge già la continuità laterale di 7aa74c3c. Ho conservato la fascia esterna. In src/fianco-leggero.js la sola calotta in flessione recupera stoffa fra le cosce e due volumi bassi ai lati del centro dietro. Restano gli stessi angoli della coscia, le esclusioni per tavola e seduta e i livelli distanti.

## Riscontro geometrico

Da eseguire in serie con Node 24 e storia Git comprendente 9851413d.

- node --max-old-space-size=256 prove/mondo-bacino-43.mjs
- node --max-old-space-size=256 prove/mondo-fianco-leggero.mjs
- node --max-old-space-size=256 prove/mondo-bacino-curva.mjs

Superati su Windows. La prova dedicata sostituisce in memoria solo il campo di riferimento. Dieci corporature, quattro pose del livello più vicino, torsioni artificiali di ±25° sulla posa 3 a ginocchia ferme, altri due livelli sulla posa 3. Coordinate e normali di entrambe le gambe identiche, stessi indici e UV. Spostamento massimo della calotta 11,25 mm prima della scala finale. Nessun nuovo rovescio rilevato. Le sonde posteriori ogni 5 mm fra i due lati a tre altezze controllano la copertura, senza escludere tutte le compenetrazioni.

| Fotogramma | Rilievo secondo anello prima → dopo, mm | Incavo a −125 mm prima → dopo, mm |
|---|---|---|
| 45 | 0,94 → 1,82 | 9,26 → 9,26 |
| 90 | 2,85 → 3,71 | 24,70 → 15,39 |
| 135 | 1,47 → 2,32 | 9,83 → 9,83 |

A 90 il vertice della V scende di circa 4 px nella proiezione geometrica stimata. La focale e la correzione di statura sono approssimate. Sul Mac confrontare retro 45, 90, 135 e profili a camera e torsione identiche, controllando se la punta lascia un tratto troppo orizzontale o resta una linea scura sulle cosce. Nessuna acquisizione o valutazione visiva del dopo in questa copia.
