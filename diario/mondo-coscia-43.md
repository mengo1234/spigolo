# Cosce della sagoma 43 in flessione

Base 8c3e85d3, ramo codex/mondo-coscia-43. Verificati main, novità, PR, sovrapposizioni e rami Claude recenti. Riferimento Mac 52464832738, retro 90, 45 e 135 e lato 90. Dal retro il volume termina su una linea quasi orizzontale, con un cambio brusco verso entrambe le cosce.

In src/fianco-leggero.js la parte inferiore della calotta si prolunga sopra i femori con due archi. Il secondo anello accompagna l'interno delle cosce. Il vincolo di identità delle gambe di mondo-bacino-43 rimane rispettato. La punta del cavallo cambia poco (stima y da 365,2 a 365,3 px). Scartate le varianti con rientro centrale accentuato o allargamento oltre il limite storico. Per cambiare maggiormente la sagoma triangolare servirebbe rivedere con il coordinatore anche il profilo interno delle gambe e il relativo vincolo.

Solo calcolo durante la costruzione delle pose. Stessi indici, UV, zone, normali e punti delle gambe. Nessun aggiornamento per fotogramma, nessun intervento su rig, shader, orlo, attacchi o atlas. Nessuna misura GPU.

## Ripetizione con Node 24, un comando per volta

- node --max-old-space-size=256 prove/mondo-coscia-43.mjs
- node --max-old-space-size=256 prove/mondo-bacino-43.mjs
- node --max-old-space-size=256 prove/mondo-fianco-leggero.mjs
- node --max-old-space-size=256 prove/mondo-bacino-curva.mjs

Superati. La prova dedicata isola il campo di 8c3e85d3, dieci taglie con prove di torsione ±25°, livelli distanti e seduta. Spostamento massimo 6,81 mm. Sulla proiezione approssimata del retro 90, alla riga 345 il dislivello del centro rispetto alle due radici passa da 1,67 a 4,72 mm. Fra le righe 310 e 354 il salto massimo delle normali campionate ogni due pixel passa da 23,98° a 13,67°. Stima con camera e correzione di statura approssimate, senza rasterizzazione.

Il controllo supplementare node prove/mondo-bacino-tavola.mjs fallisce a riga 103 sulla comparazione con 6a9b2a08. Riprodotto anche caricando in memoria il fianco originale di 8c3e85d3, unico sorgente variato. La prova dedicata controlla le taglie tavola contro 8c3e85d3 e le trova identiche nei casi campionati. Nessun test storico modificato.

Sul Mac confrontare retro 45, 90 e 135 e lato 90 a parità di torsione. Controllare in particolare la leggibilità delle due cosce sotto il bordo scuro, la forma del cavallo e l'eventuale persistenza dello stacco in moto. Nessun browser o workflow locale.
