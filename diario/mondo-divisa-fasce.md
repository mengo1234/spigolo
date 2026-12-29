# Prova divisa per intervallo

codex/mondo-divisa-fasce da d7d239eb, preflight 49. Nessun altro commit divergente rilevato sui file delle prove. Nessun sorgente del gioco modificato.

In prove/divisa.mjs la partizione deve partire da zero e coprire tutto il buffer senza buchi, sovrapposizioni o triangoli spezzati. Il selettore reale deve scegliere ciascun intervallo a 600, 220, 130, 60 px/m e tornare al pieno. Per L1 senza varianti il drawRange predefinito infinito equivale all'intero indice. Sempre 6100 e 1500 triangoli per disegno. La verifica separata dei byte degli indici usa il massimo teorico per quattro fasce L0 e una L1 a 16 bit, 146400 e 9000 byte. Non è una misura della memoria totale del personaggio.

Per la geometria indossata, cintura e guanti si usa la topologia piena di ciascun livello. La spirale è l'ultimo tubo nei vertici di divisa.js. Si verifica che nessun triangolo attraversi il confine e che numero di facce e vertici referenziati corrispondano al tubo. Distanza dopo skinning dall'involucro escludendo tutti e soli i triangoli del tubo, indipendentemente dal riordino.

Ripetere in serie con Node 24 dalla copia del ramo. Senza --verifica resta disponibile la diagnosi storica di d7d239eb. L'opzione carica la prova attuale sui sorgenti Git richiesti.

    node prove/mondo-divisa-indici.mjs 9851413d --verifica
    node prove/mondo-divisa-indici.mjs 8c3e85d3 --verifica

Su entrambi passano budget, partizioni, area, pesi, cavo, cintura, guanti, assenza della dotazione a L2 e L3. Indici L0 rispettivamente 125538 e 125196 byte, L1 7464 byte. Cavo entro 0,2 mm su tutte le pose. Il processo termina con errore per le normali, controllo mantenuto su tutte le fasce e raccolto in fondo per completare le misure.

| Base | Seme | Incidenze vertice-faccia con prodotto scalare non positivo per fascia L0 |
| --- | --- | --- |
| 9851413d | 5 | 0 / 0 / 28 / 276 |
| 9851413d | 12 | 0 / 0 / 26 / 276 |
| 9851413d | 23 | 0 / 1 / 28 / 277 |
| 8c3e85d3 | 5 | 0 / 0 / 29 / 278 |
| 8c3e85d3 | 12 | 0 / 0 / 27 / 276 |
| 8c3e85d3 | 23 | 0 / 3 / 30 / 279 |

L1 sempre zero. Il problema compare solo dopo riduzione. I numeri non misurano triangoli visibilmente rovesciati. Per il responsabile del riduttore, confrontare sulle facce segnalate normali interpolate e geometria semplificata prima e dopo la deformazione di taglia. Nessuna modifica al rendering o alle soglie, nessuna prova Mac.
