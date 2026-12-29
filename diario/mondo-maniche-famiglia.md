# Famiglia, gomiti delle giacche e dei piumini

codex/mondo-maniche-famiglia da 6588227c nella copia codex-mondo-abiti-npc. Preflight iniziale e di consegna con novita.sh fuori copia, main incluso, PR e sovrapposizioni controllate. Su orli.js compaiono i due rami precedenti già in base. Solo import e interpolazione in src/orli.js, modulo src/abiti-npc-maniche.js e prova prove/mondo-maniche-famiglia.mjs.

## Evidenza e modifica

Nella panca copione a 120 di 52437174966 il gomito della giacca rossa in primo piano ha una piega scura molto concentrata. La foto da sola non distingue normali, ombra e sovrapposizione. La ricostruzione delle pose mostra triangoli molto compressi. Il primo tentativo di riavvicinare la stoffa alla posa lineare invertiva triangoli. Ora il gomito ruota ancora come prima e il tessuto si raccoglie verso il perno sul taglio adulto. Su quello piccolo più chiuso conserva volume. Lo spostamento massimo arrotondato è 2 mm adulto e 3 mm bambina. Niente aggancio delle mani al tavolo, nessun intervento su polsi, orlo, animazioni, materiali o livelli. Anche altri gusci vicini lisci, a righe o trapuntati delle persone fuori pista reagiscono al gomito piegato.

## Costo e distanza

La variante con direzione interna avrebbe richiesto tre letture per vertice candidato. La soluzione usa il perno e la casella 215 per escludere la pista, due accessi già presenti in snoda e posa, senza dare per scontata la loro eliminazione dal compilatore. Centro ricavato dalla matrice già disponibile. Per la mesh piena dei cinque capi da 7296 a 8856 accessi aggiuntivi teorici ciascuno, 39512 totali per passaggio se tutti vicini. Indici ridotti, cache, divergenza e passaggi ombra possono cambiare il costo effettivo. Zero triangoli, texture o chiamate di disegno aggiuntivi.

In persone.js soglie nominali 4 / 5,5 / 7,5 / 24 m, fino a 1,12 volte se già vicini e nei posti disponibili. La correzione usa vVia già calcolata in posa dalla camera all'asse bacino-testa. Piena fino a 2,5 m, metà a 3,75 e nulla da 5, solo livello 0. Le distanze non coincidono con quelle usate per scegliere i livelli. Anche in ombra conta la camera del passaggio. Da verificare costo e coerenza visiva sul Mac.

## Prove

Node seriale con prove/mondo-maniche-famiglia.mjs, prove/mondo-vestiti-famiglia.mjs e prove/mondo-vestiti-personale.mjs superato. Cinque persone, sette pose ciascuna a passi di un secondo da 0 a 6 s. Altre 30 pose di regressione. Profili scalari dal modulo, replica CPU locale di snoda e pSnodo su mesh vicine e indici pieni, ossa e gesti reali. Nessuna inversione rilevata nel confronto e nessun peggioramento del minimo sul piano oltre 0,1 mm.

| Seme | Facce sotto 25% dell'area a riposo scalata, prima e dopo | Minimo sopra piano mm |
| --- | --- | --- |
| 10124 | 611 → 584 | 67,77 |
| 10141 | 225 → 222 | 43,35 |
| 10158 | 159 → 157 | 55,87 |
| 10175 | 307 → 306 | 0,48 |
| 10192 | 249 → 248 | 43,49 |

Somme sui sette istanti nell'area candidata, una faccia può comparire più volte. Soglia diagnostica scelta per confrontare i profili, non certifica la qualità visiva. Il controllo usa vertici sopra l'ingombro nominale 2 × 0,82 m a quota 0,783. Nessuna garanzia sulle intersezioni fra campioni, con le stoviglie o dopo tutti i passaggi GPU. Mancano vento e dettagli di spalla, la prova non riproduce il tempo esatto della foto. Sul Mac confrontare con 6588227c panca a 120, dettaglio gomito rosso e piumino 10175 durante il gesto, poi movimento della bambina e passaggio tra 2,5 e 5 m.
