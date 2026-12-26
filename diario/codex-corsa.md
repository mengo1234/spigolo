# Corsa in curva

In corsa gli NPC ora alzano il tallone libero e compensano il cambio di direzione con polso, gomito e spalla. La base rettilinea è la cattura ACCAD di Claude. Tra 1,95 e 2,95 m/s entra gradualmente il contributo di due curve di Nara Motion generate con NVIDIA Kimodo e MotionBricks. Gli appoggi e le pose da fotocamera restano indipendenti. Le sequenze sono già calcolate, quindi il browser non esegue reti neurali.

`node strumenti/corsa-in-curva.mjs /percorso/nara-motion/data` ricava `src/curve-registrate.js` dai file pubblici alla revisione riportata in `public/gente/LICENZA.md`. In `src/corsa-in-curva.js` il ciclo è specchiato con mezzo passo di sfasamento. Niente richieste esterne.

`node prove/corsa-in-curva.mjs` controlla 18 traiettorie a 30, 60 e 90 Hz, con 37.872 campioni articolari. Il bersaglio di appoggio non si è mosso nei 2.300 confronti e l’alzata aggiuntiva massima è 58 mm. La misura del bersaglio non dimostra l'assenza di intersezione della suola con la neve. Superati anche appoggi-pedule, passo-pista, gesti-pista, gesto-vassoio. Da guardare ancora le inversioni a velocità alta su fondo ripido e il costo in mezzo alla folla sul Pixel.

A oggetti: in src/movimenti.js aggiunti due richiami nel passo, mantenendo il ciclo, l’appoggio e l’inerzia originali.
