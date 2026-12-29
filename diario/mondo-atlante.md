# NPC · schiena e maniche nell’atlante leggero

Ramo codex/mondo-atlante, base 4f857d6627b38a78084807865bedc382534210e8. Unica modifica al gioco in src/giacche-pista.js, funzione rinforziSagoma(ctx, manica). Riferimento visivo la sciatrice in turchese a destra nella foto ricevuta. La linea verticale isolata e le pieghe casuali in src/folla.js restano al coordinatore.

La schiena si chiude agli estremi del rettangolo UV. Le due metà del carré seguono il disegno esistente e i fianchetti curvi arrivano all’orlo, con impunture e travette di fermatura. Sulla manica due archi raccordano il rinforzo del gomito al polsino. Il passo del filo di rinforzo divide i 252 pixel utili del giro. Tinte neutre, nessun rumore e nessuna coppia di ombre e luci dipinte. I gradienti radiali servono solo a smussare il contorno delle travette. Nessuna modifica a shader, geometrie o interfacce.

Passano node prove/giacche-pista.mjs (997 tavolozze, sette fantasie, otto gradienti di preparazione fra busto e manica) e node prove/luce-stoffa.mjs. Verifica numerica aggiuntiva in memoria dei rettangoli trasformati, senza browser. Tutti entro i rispettivi riquadri, stato ripristinato, simmetria delle metà del busto entro 1e-8 e corrispondenza delle quattro colonne alle estremità della manica a passo 252. La prova controlla il disegno della funzione in isolamento. La preparazione usa più rettangoli e meno gradienti. Costo di avvio non misurato.

Ripresa sul ramo NPC dopo la fusione con folla.js. Confrontare da dietro la giacca turchese a braccia aperte, il lato del gomito e la chiusura del carré. Ripetere con piumino e in movimento tra i livelli di dettaglio per controllare contrasto e filtraggio delle cuciture. Nessuna ripresa locale, valutazione o pubblicazione.
