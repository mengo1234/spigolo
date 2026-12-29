# Muffola frontale della 43

Base 390d9e29 con origin/main 01fb7b9e già inclusa. Novità e sovrapposizioni controllate prima e alla consegna. PR ricontrollate dopo un errore temporaneo di connessione.

Nei PNG originali 52438714784, soprattutto dopo-leggera-43-2, il bordo sotto il mignolo scendeva in un tratto obliquo con un angolo marcato. In src/guanti-sagome.js ho ridistribuito solo i campioni esterni delle sezioni 2–4 di nocche. Nessun cambiamento a presaSagoma, cuffia, punti interni, pollice, mano libera, fila o livelli lontani. Nessun vertice o calcolo in più in gioco. Una variante più stretta produceva facce rovesciate e l’ho scartata.

## Controlli Node 24 seriali

- node prove/mondo-muffola-frontale.mjs confronta in memoria con git show 390d9e29. Indici e zone uguali, modifiche delle posizioni e dei delta limitate al profilo esterno nelle 29 pose di scia e 15 di fermo della taglia 2. Proiezione secondo mondo-zip-npc, influenza 2 a 0,35, mira locale (0, 1,06, 0,1), distanza 2 m, azimut 15°, campo 32°, 1080 quadrato. Deviazione massima sull’inviluppo inferiore fra nocche e mignolo da 65,56° a 38,26° per la mano 0 e da 57,92° a 49,06° per la 1.
- node prove/guanti-sagome.mjs prima e dopo, 182 prese, 429 movimenti e 206896 facce, zero inversioni. Scarti massimi invariati di contatto 1,501 mm e pollice 1,820 mm, margine minimo del manicotto 7,478 mm.
- node prove/mondo-muffole.mjs superata su entrambi i lati con tre quote e una o due aste. Larghezze in mm 62, 81, 88, 82, 73, 64.
- node prove/mondo-nocche-leggere.mjs --base superata su 15 maglie, 435 pose e 28536 facce, compresi bambini e tavola. Questa prova mantiene il suo riferimento storico 6a9b2a08.

La proiezione misura l’inviluppo dei punti, senza occlusioni, materiali o luce. Da valutare indipendentemente sui Mac nelle viste leggera-43-2 e presa-43 a ±55°, anche in movimento. Nessun voto, browser, build o workflow locale.
