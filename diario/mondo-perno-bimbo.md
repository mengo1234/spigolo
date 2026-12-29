# Perno infantile in flessione

Esperimento isolato da 5400f9c0. Riservati persone-corpo e corpi-pista, nessuna modifica ai punti di aggancio. Confronto sulla tela vestita e sulle stesse matrici degli NPC adulti 43 e 0 e bambini 5 e 11.

## Proposta ripetibile

La variante sui pesi a 8 bit è stata scartata. Cambiava la distribuzione anche fuori flessione e in alcuni casi aumentava lo schiacciamento radiale. In prove/mondo-perno-bimbo.mjs la funzione proposta applica due inserimenti in memoria a snoda. Prima dello smoothstep attenua il cambio di rotazione in flessione solo dietro il ginocchio. Prima di interpolare con la posa lineare recupera parte del raggio e della lunghezza lungo l'asse. Nessun cambio a ossa, obiettivi IK, pesi memorizzati, pieghe o gioco attivo.

La selezione GLSL usa posto dei calzoni, strato 3, da, gamba e quota di riposo .472317 ± .001. La quota è un indizio specifico dello scheletro attuale, da sostituire con una selezione esplicita della taglia 6 in caso di aggancio condiviso. Da verificare anche gli altri capi o livelli che potrebbero soddisfare la stessa condizione.

## Misura

Eseguire node prove/mondo-ginocchia.mjs --bimbo. Le colonne sono NPC, fotogramma, base e proposta (inversioni al perno / finali / compressi finali / area negativa finale mm² / lati ripidi / pendenza massima), spostamento massimo in mm e scarto radiale medio prima e dopo in mm. La CPU replica il ramo gamba sui calzoni di livello zero. Nove fotogrammi ogni 15 dal 15 al 135 per NPC, stessa neve, moto e matrici. Sugli adulti taglie 2 e 0 coincidono tutti i punti campionati e le statistiche.

Lo scarto misura la variazione assoluta di distanza dal perno rispetto al riposo scalato, prima delle pieghe, su 524 punti con z < −24 mm entro 55 mm dalla quota dello snodo. È un indicatore di compressione, non una misura clinica né un controllo delle collisioni. In ciascuno dei 18 casi infantili calano scarto medio, inversioni al perno e finali, area negativa e compressi finali posteriori. Invariati i conteggi anteriori. Inversioni finali posteriori sommate 1830 → 913, spostamento massimo 7,82 mm rispetto ai 24,32 mm della precedente ipotesi.

| NPC | Fotogramma | Perno | Finale | Scarto radiale mm |
|---|---|---|---|---|
| 5 | 45 | 52 → 30 | 74 → 37 | 5,104 → 4,233 |
| 5 | 90 | 188 → 88 | 240 → 111 | 8,830 → 8,389 |
| 5 | 135 | 76 → 53 | 100 → 65 | 6,010 → 5,228 |
| 11 | 45 | 19 → 14 | 39 → 17 | 3,751 → 2,810 |
| 11 | 90 | 63 → 27 | 86 → 41 | 5,593 → 4,812 |
| 11 | 135 | 63 → 46 | 64 → 46 | 4,694 → 3,837 |

Restano inversioni. Sul 5 aumentano i lati ripidi ai fotogrammi 15, 90 e 105. Al 15 il massimo sale da 1,90 a 3,30 e al 90 da 1,24 a 2,88 con 29 → 54 lati ripidi. Controllare queste viste in movimento prima di qualsiasi integrazione. Esclusi pannelli separati, illuminazione, GPU e costo in gioco.

Superati node prove/mondo-perno-bimbo.mjs --glsl (glslangValidator sul ramo estratto con funzioni esterne simulate), sintassi Node e mondo-ginocchia senza opzioni, --perno, --base, --piega, --confronta e --bimbo. Nessun browser, build o workflow.
