# Rotazione del ginocchio · codex/mondo-perno-ginocchio

Diramazione da 3b43f2a9. Preflight su main, novita, CANTIERE, PR e rami concorrenti. Il perno di snoda è in src/persone-corpo.js, condiviso con Claude. Nessuna modifica ai sorgenti del gioco. Prova CPU della rotazione attuale in prove/mondo-ginocchia.mjs. Varianti soltanto in memoria.

## Confronto ripetibile

`node prove/mondo-ginocchia.mjs --perno` dalla radice con Node 24. Dodici righe JSON, quattro figuranti su sci, fotogrammi 45, 90 e 135 del percorso della 43. Uso le corporature di pista originali, la stessa velocità e la stessa sequenza di curve. Abito, tecnica, scala e scheletro rimangono individuali. I figuranti 5 e 11 usano la taglia 6 e la variante bambina scelta per gli indici dispari. Il fattore di posa vale 0,73. I controlli adulti sono 43 (taglia 2) e 0 (taglia 0).

Per ogni faccia controllo il segno dell'area proiettata sulla normale media rispetto al riposo. Retro fra 390 e 610 mm con centro sotto −20 mm in z. Le tre colonne riportano le inversioni dopo trasformazione lineare, rotazione attorno al perno e pieghe. Il conteggio sulle facce comuni usa soltanto gli indici presenti nelle quattro selezioni. In tutti i casi sono gli stessi 1887 triangoli.

| Figurante | Fotogramma | Flessione in gradi | Retro completo nei tre stadi | Facce comuni nei tre stadi |
| --- | --- | --- | --- | --- |
| 43 | 45 | 71,7 / 59,4 | 2 / 13 / 8 | 2 / 13 / 8 |
| 43 | 90 | 77,3 / 77,2 | 9 / 10 / 11 | 9 / 10 / 11 |
| 43 | 135 | 66,6 / 78,6 | 29 / 22 / 21 | 29 / 22 / 21 |
| 0 | 45 | 82,5 / 75,9 | 12 / 15 / 13 | 12 / 15 / 13 |
| 0 | 90 | 90,9 / 91,6 | 23 / 19 / 44 | 23 / 18 / 44 |
| 0 | 135 | 77,8 / 85,7 | 36 / 26 / 26 | 36 / 25 / 25 |
| 5 | 45 | 82,5 / 74,6 | 10 / 52 / 74 | 8 / 50 / 72 |
| 5 | 90 | 93,7 / 94,2 | 16 / 188 / 240 | 15 / 187 / 239 |
| 5 | 135 | 77,6 / 85,3 | 27 / 76 / 100 | 23 / 72 / 96 |
| 11 | 45 | 76,5 / 69,1 | 7 / 19 / 39 | 5 / 17 / 37 |
| 11 | 90 | 81,2 / 81,7 | 12 / 63 / 86 | 12 / 63 / 86 |
| 11 | 135 | 72,9 / 80,6 | 27 / 63 / 64 | 23 / 60 / 61 |

Nel JSON retro e comuni antepongono il totale ai tre conteggi. Davanti aggiunge il numero di facce finali sotto il 20%. Salti conta le inversioni nuove e quelle rientrate alla rotazione. Compressi include i rovesci sotto il 20% nei tre stadi. Area somma le proiezioni negative in valore assoluto in mm² sull'intero retro, compensando la scala. Ripidi conta i lati oltre 0,5 come nella prova delle pieghe.

## Diagnosi

Le trasformazioni di femore e tibia portano il centro del ginocchio nello stesso punto entro 0,00006 mm sui dodici campioni. A riposo il perno è a 497,04 mm negli adulti e 472,32 mm nella taglia 6, prima della scala globale. Nel figurante 5 a 90 la rotazione riporta positive tutte le 16 facce invertite dai soli pesi e ne inverte altre 188. Con le pieghe si arriva a 240. Sull'adulto 0, vicino per flessione, alla rotazione rientrano 16 facce e se ne invertono 12. Il salto infantile è già presente nella distribuzione della rotazione sulla tela. La rimappatura del peso tibiale in snoda ha pendenza circa 1,96 a metà corsa. La sola coincidenza del centro di rotazione non garantisce continuità del tessuto.

## Esperimento soltanto in memoria

Ho provato ad attenuare la concentrazione della rotazione nel settore posteriore delle gambe più corte, sfumando verso il fianco e la cucitura interna. Nessuna patch salvata. Gli adulti 0 e 43 hanno mantenuto le stesse posizioni dei vertici campionati. Nella variante misurata i conteggi anteriori di inversioni e compressi finali restano uguali su tutti e quattro i figuranti.

| Figurante | Fotogramma | Inversioni al perno | Inversioni finali | Compressi finali | Pendenza massima |
| --- | --- | --- | --- | --- | --- |
| 5 | 45 | 52 → 46 | 74 → 56 | 307 → 178 | 3,61 → 3,90 |
| 5 | 90 | 188 → 107 | 240 → 113 | 498 → 301 | 1,24 → 1,94 |
| 5 | 135 | 76 → 73 | 100 → 77 | 362 → 175 | 2,47 → 1,30 |
| 11 | 45 | 19 → 18 | 39 → 31 | 189 → 112 | 1,58 → 1,17 |
| 11 | 90 | 63 → 40 | 86 → 61 | 319 → 173 | 3,95 → 4,27 |
| 11 | 135 | 63 → 59 | 64 → 63 | 260 → 143 | 1,30 → 0,91 |

A 90 sul 5 l'area negativa posteriore finale passa da 2775,69 a 1324,73 mm². Lo spostamento massimo della tela rispetto a 3b43f2a9 è però 24,32 mm. Restano inversioni e peggiorano alcuni picchi di pendenza. Non propongo di integrare questa variante così com'è. Serve ridurre la variazione locale del rilievo nel cavo già compresso, con una verifica indipendente in movimento.

Le misure sono CPU sulla tela di base, senza pannelli separati, illuminazione o verifica della visibilità dei triangoli sullo schermo. La modalità --perno verifica il codice attuale con limiti di regressione dedicati. Nessuna modifica alle soglie precedenti. Superati anche il controllo di sintassi e le modalità senza opzioni, --base, --confronta e --piega. Nessun browser, Mac, workflow o build.
