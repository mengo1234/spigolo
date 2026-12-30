# Giro manica della 43

Base 0eae5bc4, main 01fb7b9e già inclusa. Novità e sovrapposizioni controllate prima e alla consegna. Nessuna modifica diretta a sartoria.js.

## Diagnosi
Giro 52430598683, dopo-turchese-corpo-taglio-lato-45, retro-90 e retro-135. Di lato il lembo turchese sotto la spalla chiude quasi in orizzontale, da dietro si vedono tacche più piccole. Già a riposo ci sono facce quasi ripiegate al fondo della manica, anche sul davanti. Ad esempio lo spigolo 2176–2177 sul retro arriva a circa 179°, il 644–642 davanti a circa 172°. Questo localizza una causa geometrica possibile. Dal solo fotogramma non si può attribuire ogni pixel a quelle facce.

## Proposta
Applicare con git apply prove/mondo-ascella.patch sul ramo di integrazione. Due passaggi di media sull’anello dei vicini, attenuati al margine di un ellissoide per lato. Solo giacca, dopo raccorda e prima dei bordi. Si ricalcolano le normali locali. 572 punti mossi, massimo 11,50 mm sul capo prima della corporatura. Indici del capo, UV, ossa, pesi e strati identici. Nessun lavoro per fotogramma. L’operazione aggiunge due scansioni degli indici a blocchi nella cucitura. Tempo di caricamento non misurato.

## Riproduzione
Node 24 dalla radice con node prove/mondo-ascella.mjs e, per il pendio registrato, node prove/mondo-ascella.mjs percorso/dopo-turchese-corpo.json. Entrambe superate. Il test carica le due versioni in memoria usando i due inserimenti della patch. Esegue muovi e anima della 43 e confronta le stesse matrici nei due casi. Conteggi su 4393 spigoli indicizzati della giacca piena, entrambi i lati, angolo fra normali geometriche. Con il JSON del Mac si ottiene

| quadro | oltre 90° | oltre 140° | oltre 165° |
|---|---|---|---|
| riposo | 36 → 17 | 15 → 4 | 6 → 1 |
| 45 | 52 → 40 | 20 → 3 | 9 → 0 |
| 90 | 55 → 37 | 20 → 4 | 10 → 1 |
| 135 | 48 → 31 | 19 → 2 | 10 → 0 |

Il JSON fornisce quota e orientamento, non le matrici originali. Senza JSON il test usa terreno piano. Skinning CPU con correzione del fianco, senza simulare tutte le deformazioni GPU né pezze aggiuntive. Restano ripiegamenti e va verificata in gioco la silhouette, soprattutto davanti e nel passaggio al quadro 90. Confrontare le stesse tre viste sulla stessa posa dopo aver applicato la patch. Nessun render, browser o workflow.
