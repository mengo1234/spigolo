# Stessa attrezzatura a tutte le distanze

Nello [studio delle gambe da vicino](../prove/fogli/codex-gambe-pista-0.jpg) la seconda persona della sequenza, numero 12, ha gli scarponi da bambino azzurri. Nella [sagoma](../prove/fogli/codex-gambe-pista-2.jpg) ha lo scafo rosso del modello da adulto. Il guardaroba e l'ordine degli sciatori hanno cicli diversi.

In src/folla.js, panniPista seleziona l'attrezzatura con lo stesso indice usato per gli sci, la tavola e le aste. La taglia effettiva distingue adulti e bambini nella cache dei materiali, compresi quelli in sosta. Questo copre anche gli indici oltre il primo ciclo di 997 completi. Nessuna texture aggiuntiva.

A persone: il raccordo al modello più vicino è conservato in diario/innesti-pc/giacche-colori.patch insieme alle tinte delle giacche, finché il ramo di Claude su src/corpi-pista.js è in lavorazione. La divisa mantiene la scelta esplicita di panni. La tavola usa la tinta della tomaia morbida. Sul modello di prova in memoria passano tutte le 9.970 combinazioni. Il cambiamento del colore fra le due distanze resta visibile in pista finché manca questo raccordo.

Ripetere con node prove/tinte-scarponi.mjs e node prove/giacche-pista.mjs. Verificare su PC e Pixel i passaggi in entrambe le direzioni del numero 12 e di una tavola, con visuale in ombra e al sole.
