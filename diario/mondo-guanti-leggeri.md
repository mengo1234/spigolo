# Guanti leggeri da 9851413d

Ramo codex/mondo-guanti-leggeri. Preflight e ricontrollo con fetch, merge origin/main già incluso, novita.sh, PR e sovrapposizioni sui tre percorsi. Nessuna prenotazione concorrente rilevata. Solo src/guanti-sagome.js nel gioco.

## Scelte e limiti

- In presa vicina la prima fila sul dorso guadagna due rilievi da 0,8 mm e un solco da 2 mm. La base del pollice entra di 20 mm invece di 18. Le normali seguono il dorso e la piega del pollice sui due lati. Restano fermi la punta, il contatto col manico e la mano libera.
- Al livello 1 la griglia ha sei settori. Distinguo palmo, pollice e dorso con le normali in presa. Resta l’inserimento da 11 mm. Scartata la variante da 13 mm per 94 nuovi casi critici durante il rilascio. Poli della mano libera invariati per il trasporto sci. Quando sfugge un bastone mantengo i profili originali su entrambe le mani ai livelli 0 e 1 per lo scambio 26→27. Evitata la modifica delle normali sui triangoli già discordanti in 4→5.
- Al livello 2 la folla usa sempre manoLibera. Inclino la sezione a quattro lati sotto il polsino con tre punti sfalsati, fino a 9,274 mm, conservando l’estremità. Ai livelli 1 e 2 il pollice resta parte del volume unico. Nessun triangolo aggiunto.

## Node 24, in serie

- node prove/mondo-guanti-leggeri.mjs sostituisce in memoria solo il modulo dei guanti con quello di 9851413d. Sei serie, 146 pose e 770 campioni intermedi per livello, compresi allaccio, ritorno 7→6, caduta e rilascio fino alla 28. Indici, zone, UV e lucido identici. Cuciture coincidenti. Scarto massimo delle normali 15,18°, 16,85°, 14,47°. Nessuna nuova faccia degenere o con normale media discordante su 300448, 131904 e 73280 osservazioni. Restano nella base 240, 8721 e 0 osservazioni critiche, inclusi i poli collassati e le interpolazioni. Su queste si controllano anche posizione entro 0,0001 mm e prodotto scalare senza peggioramento oltre 0,00001.
- node prove/mondo-polsino-presa.mjs rispetto a 901e2db0. Nessuna uscita su 234 mani per livello, margini minimi 1,17, 0,86 e 2,05 mm. Scarto massimo proiettato vicino da 1,09 a 1,77 px per le nocche, entro 2 px. Zero agli altri livelli. 61 pollici liberi senza distacchi, 173 prese con distanza 0,50–1,26 mm.
- node prove/guanti-sagome.mjs passa su 206896 facce senza inversioni nel suo campione. Scarti massimi presa 1,501 mm e pollice 1,821 mm.
- Passano node prove/mondo-muffole.mjs, node prove/mondo-muffola-frontale.mjs e node prove/mondo-nocche-leggere.mjs (435 pose). Prove precedenti intatte. I confronti storici mondo-pollice-guanto e mondo-nocche-leggere --base presuppongono invarianti già superate prima di 9851413d e restano fuori da questa serie.

## Verifica Mac da coordinare

Confrontare con 9851413d in presa-43--55 e presa-43-55, leggera-43-2 e leggera-43-16, tavola-65 nei tre livelli e rotola-2-8-3. Ripetere con luce radente e diffusa, in particolare 4→5 e 26→27. Da verificare la leggibilità del rilievo a distanza e nel cambio di livello. Nessun browser o workflow locale.
