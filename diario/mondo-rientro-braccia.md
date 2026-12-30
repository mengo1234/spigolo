# Rientro delle braccia da allaccio a guarda

Ramo codex/mondo-rientro-braccia su a2f0be21 con main 01fb7b9e già incluso. Ripreso solo src/braccia-seduta.js di Pascal da f6f33d3b. Questa base non conteneva il file, quindi il commit lo aggiunge per intero. Se si integra anche il ramo di Pascal usare la variante di questo ramo per quel modulo. Nessuna modifica alla regia o al gioco in esecuzione. Controllati novità, PR, sovrapposizioni e rami Claude.

## Difetto e correzione

Il ritorno della 87 non è simmetrico alla chiusura. Anche azzerando tutti i pesi, sulla taglia 8 vicina il guanto tocca le bande 1–3 del busto in 5 coppie e il bordo in altre 5. Con Pascal, a cinque secondi togliere il flag a posa invariata spostava le mani di 7,564 mm. Durante guarda il cambio di appoggio non predice la distanza dalla giacca.

Il nuovo profilo apre lateralmente fino a 38 mm, inizia 40 mm sotto la spalla e raggiunge la traslazione piena in 270 mm. La derivata della curva corregge le normali della base. Le variazioni dei morph restano originali, quindi le normali miste sono approssimate. I sette campioni cubici di Pascal per 7↔6 restano invariati. La correzione della sosta non dipende dal verso dello sguardo o dal piede caricato. Si attenua con il peso dei gesti che portano via le braccia e si chiude più tardi tornando seduti, per scavalcare la giacca.

## Contratto privato

Preparare una volta per geometria e livello. Conservare un'istanza per persona e livello. Chiamare aggiorna(w, true) durante il ritorno da scarponi a guarda, poi continuare con aggiorna(w, false) con i pesi originali. Il flag va mantenuto durante l'ingresso in guarda. La fine del flag conserva lo spazio finché la posa resta di riposo, anche a pesi nulli. Il gesto successivo lo estingue raggiungendo peso .85. Il valore di ritorno false indica attributi invariati, anche quando sono ancora corretti. Non scambiare la geometria a quel punto. Al riciclo fuori scena usare azzera() o scartare l'istanza. Una sosta nuova parte senza correzione. Nessun aggiornamento o aggancio globale.

## Prove

Node 24, una maglia alla volta.

    node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-rientro-braccia.mjs

Sul ramo è disponibile anche il confronto precedente, node prove/mondo-raccordo-seduta.mjs, che legge appositamente f6f33d3b da Git.

- 4.539 controlli di maglia sui livelli 0, 1, 2 delle taglie 8 e 9. Nessuna intersezione misurata fra arti e ostacoli del banco, compresi guanti contro busto bande 0–3, gambe e attrezzatura. 33 campioni pieni per verso 7↔6 e 97 per ciascuna uscita da guarda neutra a 6 e 7. Pesi invariati, estremi e riciclo verificati.
- Regia della 45 da seduta e ritorno alla seduta, 87 in guarda su entrambe le taglie a 30 Hz. Aggiunte 3 e 45 in guarda a 30 Hz e 87 a 60 Hz sulla taglia 8. Dopo due secondi di allaccio controllo di ogni quadro dei primi tre secondi di guarda, poi sei campioni al secondo fino a dodici secondi totali. Spegnimento del flag a cinque secondi, zero scatto a pesi fissi e normali identiche. Massimo misurato alla cinghia vicina a 1,5 e 2 secondi di allaccio 4,369 mm.
- Controllo supplementare in memoria sulla 87 a 30 Hz. Primi venti quadri di guarda e poi ogni decimo fino al 90. Su 75.600 triangoli non degeneri di maniche e guanti, prodotto scalare minimo tra normale geometrica e media normalizzata 0,512.

## Costi e limiti

Somma delle due copie private Float32 sui tre livelli 204.264 byte a persona per la taglia 8 e 231.672 per la 9. Tabelle tipizzate riusabili 250.160 byte per taglia sui tre livelli, esclusi oggetti e temporanei. Nessun nuovo morph. Se la curva non è attiva e l'apertura resta uguale si evitano scritture e needsUpdate. Nel banco, per livello, 582 aggiornamenti su 1.043 chiamate misurate per 8 e 280 su 470 per 9. Sono scenari differenti. In caso di modifica restano due attributi interi da caricare. Nessuna misura di tempi o memoria GPU.

Gli incroci sono spigolo-triangolo sulle maglie CPU prima degli shader. Restano fuori l'aspetto in movimento, il busto sopra la banda 3, le altre azioni di sosta e le autocollisioni complete. In una sonda separata sul passaggio verso appoggiato (posa 1) sulla taglia 8 a 31/32 è presente un contatto manica-gamba ai livelli 0 e 1 quando la correzione è già nulla, identico alla base. Nessun intervento su quella posa. Controllare su Mac il profilo della 87 al cambio di appoggio, il riavvio del gesto e il passaggio fra livelli.
