# Cambio di lamina, battuta e pattinata

Nel gesto a tasto il busto e le ginocchia aspettavano l'impulso fisico per flettersi, aggiungendo 30° e 14° in un fotogramma. Adesso `src/anima.js` usa il tempo di preparazione della remata per accompagnare la discesa delle mani. La forza fisica, la risposta al tasto e la sincronizzazione dei passi sono invariate. In pattinata la rotazione della mano per piantare il bastone comincia durante il richiamo del braccio.

In `src/presa-bastoni.js` il polso, arrivato a fine corsa, poteva ribaltare il bastone dall'altro lato per raggiungere la neve. Per la remata automatica ora il pugno ruota anche attorno all'avambraccio. L'asta passa all'esterno, senza invertire la piega del polso. Il vincolo contro la coscia diminuisce mentre la mano la supera. `src/sciatore.js` inoltra il segnale degli automatismi. Il calcolo usa la posa corrente, senza filtri temporali. Il ramo automatico riguarda levette, tastiera, gamepad e pose dimostrative durante la sciata.

## Prove

`node prove/snodi-discesa.mjs` misura gli scarti massimi tra due fotogrammi a 60 e 120 Hz. Riproduce anche la battuta a tasto attraverso `Racchette.batti()` e `passo()`. Confronto a 120 Hz con la base 34e3ba5.

| Movimento e misura | Prima | Dopo |
|---|---:|---:|
| Cambio di lamina, rotazione del guanto | 32,09° | 5,55° |
| Battuta, spostamento del gomito | 238,26 mm | 35,81 mm |
| Battuta, spostamento del polso | 241,81 mm | 78,35 mm |
| Battuta, spostamento del ginocchio | 53,04 mm | 3,67 mm |
| Ripartenza contemporanea alla pattinata, rotazione del guanto | 64,52° | 12,34° |
| Ripartenza, spostamento del puntale | 1.224,39 mm | 282,43 mm |
| Pattinata, rotazione del guanto | 13,94° | 9,71° |

La prova usa le registrazioni `braccia`, `curve_ferme` e `misto` del progetto passate attraverso Corpo e Tubo, sia in lezione sia in gioco. Con lo stesso script su due versioni, prima impostare `PRIMA=/tmp/letture.json` e poi `DOPO=/tmp/letture.json`. Le 4.186 pose hanno prodotto 133.952 valori identici di gomiti, polsi, ginocchia, puntali e rotazioni dei guanti, verificati fotogramma per fotogramma.

Resta veloce la ripartenza a pattino con spinta simultanea. Il picco a 60 Hz è 23,76° per il guanto. Da osservare al rallentatore, anche a frequenze inferiori. La macchina di prova è priva di webcam. Verificare su PC e Pixel il ritardo complessivo della ripresa e la risposta ai cambi rapidi di direzione.
