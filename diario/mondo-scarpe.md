# Scarponi del giocatore · fibbie e suole

Ramo codex/mondo-scarpe, originale recuperabile da 4f857d6627b38a78084807865bedc382534210e8. Riferimento iniziale [studio sci](../prove/fogli/codex-giocatore-scarponi-sci.jpg). Nessuna modifica al raccordo della folla, agli attacchi, agli scheletri o agli shader.

- In src/fibbie-scarponi.js la finestra ha angoli smussati e la leva termina con una curva. Le pareti di taglio hanno normali distinte dal dorso, con un labbro metallico e l'interno del foro più scuro. Gli spigoli duplicati per separare i riflessi ricevono lo stesso spostamento di apertura. Aumentano i vertici delle leve, non i triangoli.
- In src/suole-scarponi.js e src/scarponi.js i tasselli hanno impronta ottagonale piatta, fianchi svasati, smusso e canali obliqui contrapposti tra punta e tallone. La fila anteriore della tavola segue il decentramento della tomaia. Riallineato anche il fondo semplificato da tavola. Invariati i risalti da sci e l’altezza dell’attacco. Le geometrie condivise dalla vetrina usano le stesse modifiche. Il paio posato, generato a densità ridotta, conserva lo stampo compatto.

## Verifiche locali senza renderer

- node prove/mondo-scarpe.mjs controlla Cresta e Duna. Nei primi due livelli i raggi al centro e ai fianchi delle radici dei 15 e 30 tasselli trovano rispettivamente almeno 2,624 e 4,596 mm d’innesto. Verificate normali del foro e coincidenza degli spostamenti di apertura sugli spigoli metallici mobili.
- node prove/scarponi-giocatore.mjs passa su 60 stampi. Scarto massimo assoluto dalla quota nominale da 0,35 mm a meno di 0,001 mm. Massimi di triangoli prima e dopo identici sui tre livelli, sci 27824 / 13294 / 5646, tavola 28442 / 13652 / 4682.
- node prove/scarponi-design.mjs passa su 117 maglie, massimo 18502 vertici. node strumenti/scarponi-posati.mjs --check conferma il file esistente da 337676 byte.

## Ripresa del coordinatore

Nello studio centrale confrontare la base con il ramo, Cresta (s-cresta) e Duna (m-duna), entrambi i lati. Riprendere la fibbia di tre quarti a luce radente, chiusa, a metà e aperta. Per la suola usare anche una vista dal basso e una lungo il piano di appoggio. Controllare i passaggi tra livelli, il passo, il contatto con sci e tavola, il costo e la resa in gioco. Gli innesti sono misure puntuali. Non verificati visivamente i riflessi, le compenetrazioni in movimento o il costo GPU. Nessuna ripresa o valutazione locale.
