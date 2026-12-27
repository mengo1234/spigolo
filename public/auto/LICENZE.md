# Le macchine

I modelli di questa cartella vengono da **«Generic passenger car pack» di Comrade1280**, licenza
[Creative Commons Attribuzione 4.0](https://creativecommons.org/licenses/by/4.0/): https://skfb.ly/6sUFy
(https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5). Sono modelli generici, senza marca.

Modifiche: otto auto su undici, raddrizzate e unite in una maglia sola, tre livelli di dettaglio, colori della carrozzeria tolti
(li mette il gioco), targhe inventate e neve aggiunte. Sui modelli vicini il battistrada e la spalla
del pneumatico sono stati arrotondati da 20 a 40 settori. Li preparano `strumenti/macchine.mjs`
e `strumenti/pneumatici.mjs`; `strumenti/lamiera.mjs` arrotonda passaruota, cerchi, fari e spigoli della carrozzeria.

Gli interni non sono del pacchetto: `strumenti/abitacoli.mjs` toglie dai modelli il fondo piatto dei vetri, i vecchi volanti, sedili e
specchietti, e costruisce da zero cruscotto, volante, sedili, cinture, pannelli e oggetti dentro ogni macchina (`abitacoli.bin`).
