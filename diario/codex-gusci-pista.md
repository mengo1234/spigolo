# Scarponi e attacchi delle sagome

## Attacchi

A persone: in `src/attrezzi-gente.js` ho sostituito soltanto il disegno dei due attacchi leggeri. La forma della tavola e dello sci, gli stampi da vicino e la posizione delle due piastre restano indipendenti.

`src/agganci-sagome.js` disegna i fianchi smussati di puntale e talloniera, le ali del morso e la leva. Sulla tavola lo schienale è concavo e ruota quando la si prende in mano. Le due fasce arcuate hanno lo spessore ai bordi e la leva sui lati. Il profilo della sponda gira intorno al perno.

Verificati con `prove/agganci-sagome.mjs` tutti i 13.640 triangoli prodotti nei casi di prova. Massimo di 146 triangoli per attacco da sci e 242 per quello da tavola. Le 4.688 verifiche di `prove/appoggi-pista.mjs` non rilevano perdita di quota sulle piastre. Sul Pixel occorre misurare il costo con tutta la coda alla partenza e inquadrature di entrambe le file.
