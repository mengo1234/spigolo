# Il risvolto sopra la ghetta

Il modello del giocatore aveva già una ghetta elastica sul gambale e pieghe vive sulla tuta. Il bordo pieno del pantalone sporgeva molto davanti alla linguetta e sotto si vedeva un fondo quasi piano.

Ho aggiunto `src/orlo-atleta.js` e un richiamo in `src/atleta.js` dopo il montaggio dei rinforzi. Il taglio stringe gradualmente gli ultimi 12 cm, risvolta verso l'interno il fondo e lascia più spazio davanti per i ganci. La normale segue la trasformazione. La tela e le pezze antitaglio attraversano lo stesso profilo e conservano i pesi, le coordinate di disegno e le cuciture. Restano le pieghe comandate dalla flessione, la neve, i colori e le ombre della tuta originale.

Il taglio avviene una volta durante la lettura del modello che giocatore e maestro condividono. Non aggiunge file di dati, triangoli, programmi grafici o calcoli a ogni posa. In Node ho osservato 18 ms a freddo e fino a 53 ms con altre prove in corso. Il tempo effettivo sul telefono resta da misurare.

## Verifiche

`node prove/orlo-atleta.mjs` controlla 1.506 vertici del fondo, 1.026 dei rinforzi e 4.364 triangoli. La faccia più compressa mantiene il 64% dell'area e nessuna si rovescia rispetto alla precedente. La sagoma base rimane identica anche senza le pezze in cache. Il confronto usa lo scheletro vero e le pieghe da asciutto senza vento su 18 appoggi con sci e 64 sulla tavola.

| Sbalzo massimo sulla sezione della ghetta a 4 cm | Prima | Dopo |
| --- | ---: | ---: |
| Sci | 49,05 mm | 28,24 mm |
| Tavola regular | 67,42 mm | 47,87 mm |
| Tavola goofy | 64,84 mm | 44,02 mm |

Lo sbalzo è una distanza radiale rispetto alla sezione di riferimento. Sulla tavola rimane più ampio perché il gambale morbido si piega rispetto al piede. Il test esclude i fiocchi accumulati e non misura ogni gancio.

Passano anche `node prove/tute-officina.mjs`, `node prove/scarponi-design.mjs` con 117 maglie e `node prove/gambe-tavola.mjs` con 10.612 gambe e 390 prese.

In `prove/tute-studio.mjs` ci sono tre viste aggiuntive per le due revisioni. Usare `PORTA=5420 CHROME=/percorso/chrome node prove/tute-studio.mjs prove/uscite/orlo orlo ghetta piega`. Sul Pixel verificare la lettura del fondo quando si inverte la curva e durante lo sgancio.
