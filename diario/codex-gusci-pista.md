# Scarponi e attacchi delle sagome

## Attacchi

A persone: in `src/attrezzi-gente.js` ho sostituito soltanto il disegno dei due attacchi leggeri. La forma della tavola e dello sci, gli stampi da vicino e la posizione delle due piastre restano indipendenti.

`src/agganci-sagome.js` disegna i fianchi smussati di puntale e talloniera, le ali del morso e la leva. Sulla tavola lo schienale è concavo e ruota quando la si prende in mano. Le due fasce arcuate hanno lo spessore ai bordi e la leva sui lati. Il profilo della sponda gira intorno al perno.

Verificati con `prove/agganci-sagome.mjs` tutti i 13.640 triangoli prodotti nei casi di prova. Massimo di 146 triangoli per attacco da sci e 242 per quello da tavola. Le 4.688 verifiche di `prove/appoggi-pista.mjs` non rilevano perdita di quota sulle piastre. Sul Pixel occorre misurare il costo con tutta la coda alla partenza e inquadrature di entrambe le file.

## Forma e chiusure delle scarpe

A persone: `src/folla.js` è ancora in lavorazione sul ramo della coda agli impianti. L'innesto `diario/innesti-pc/gusci-pista.patch` richiama `src/gusci-pista.js` per scafo e atlante e aggiorna in coppia i conteggi della prova. Finché non si applica, `src/leve-sagome.js` resta compatibile con i vecchi anelli.

In vista ravvicinata della sagoma ci sono 15 sezioni dalla talloniera alla punta. Collo e canale sotto la pianta cambiano con l'attrezzo. La gomma appartiene alla suola anche a piedi. Le leve usano i punti dei triangoli di appoggio. La rotella laterale è in rilievo sullo scarpone da tavola. L'atlante riusa la zona da 256 per 128 pixel già riservata alla scarpa.

[Prima e dopo in studio](../prove/fogli/codex-gusci-pista.jpg). Proiezione sulla CPU con luce semplice e innesto in memoria. In gioco questi modelli rappresentano la folla quando si esauriscono i posti vicini. A sinistra lo stato di partenza, a destra il modello candidato.

Con il vecchio collegamento passano 193 pose in `prove/scarpe-sagome.mjs`. Con l'innesto in memoria e TUTTE=1 passano 850 pose in 100 serie, 6.158 vertici al massimo per maglia, 39 pose relative e 72 tinte. Superati anche guanti-sagome, pantaloni-sagome, appoggi-pista, imbarco-npc e imbottiti. Da misurare su Pixel il cambio di dettaglio quando si riempie la pista.
