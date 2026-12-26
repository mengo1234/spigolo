# Cappellino di Luis e Jonas

A persone: in `src/berretti.js` ho modificato solo il cappellino. Ho tenuto l'asola, il cinturino, la fibbia, le pieghe dei pannelli, gli occhielli e la grafica Spigolo. Le cuciture e il taglio della toppa sono in `src/frontino.js`.

Nel dialogo entrambi gli attori indossano il livello 1. La fodera aveva metà delle colonne della tela visibile. Attraversava la calotta nei punti più curvi e non riprendeva tutti i vertici del bordo. Ora ha le stesse colonne, meno file verticali e una rientranza di 2,6 mm al livello 1. Il cartamodello del distintivo usa lo stesso raccordo da 26 pixel del disegno. La chiave della stampa distingue i due colori del ricamo. Ho arrotondato il bordo laterale della visiera. Le impunture seguono i triangoli su cui poggiano, a passo costante lungo l'arco.

## Misure

`node prove/frontino.mjs` usa le maglie del gioco senza un renderer e campiona 480 direzioni per 96 quote normalizzate. Solo i raggi che incontrano entrambe le superfici misurano lo spessore. L'ultima fila misura l'orlo a parte. Con `MISURA=1` si può usare lo stesso file sulla versione precedente.

| Livello | Triangoli prima e dopo | Distanza minima fodera prima e dopo | Punti sulla visiera | Distanza massima filo dal supporto |
|---|---|---|---|---|
| 0 | 22.654 → 25.494 | 1,076 → 1,281 mm | 120 | 0,147 mm |
| 1 | 5.172 → 5.980 | −0,554 → 0,787 mm | 40 | 0,163 mm |
| 2 | 1.268 → 1.268 | 1,757 → 1,757 mm | 0 | – |

Al livello 1, 152 raggi su 45.512 incontravano prima la fodera. Dopo il cambio nessuno dei 45.556 raggi validi rileva l'inversione. Il raggio del filo è 0,39 mm. I vertici della toppa superavano il raccordo fino a 10,77 pixel. Ora lo scarto è nullo su entrambi i livelli che la mostrano. `node prove/berretti-misure.mjs` conferma costi, ingombri, asola e una sola maglia.

Riprendere Luis con `PORTA=5420 CHROME=… node prove/barbe-luce-studio.mjs cartella`. Verificare su telefono il lato della calotta in controluce, la leggibilità del ricamo girando la testa e il filo a contrasto sul becco. Il campionamento geometrico non certifica l'assenza di aliasing.
