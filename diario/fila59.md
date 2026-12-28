# Rientro in fila della scuola sci

A incontri e storia: modifica solo al limite di spostamento in `Classe.segue` in `src/scuola-sci.js`. Base 09c0057d, stessa ripartizione del cantiere.

Quando un allievo ripartiva lontano dalla traccia, il limite valido fino a 2,5 m smetteva di agire. Ora lo spostamento massimo per passo resta pari alla velocità dell'allievo più il margine di recupero di 1,5 m/s, moltiplicati per il tempo trascorso. Invariati guida del maestro, distanze della fila, spazzaneve, frenata e protezioni dei bambini.

## Misure

`node prove/fila59.mjs` ripete 66 discese da 30 s su rettilineo con maestro e quattro allievi. Il secondo riparte a 1,5 m/s, il limite previsto al rialzo in `gente-pista.js`. Scarti laterali su entrambi i lati di 2,40, 2,49, 2,50, 2,51 e 4 m. Una sequenza aggiuntiva per classe e frequenza controlla la frenata con la strada occupata dal giocatore e la ripartenza. Per confrontare la revisione precedente senza cambiare checkout eseguire `git show 09c0057d:src/scuola-sci.js | node prove/fila59.mjs --prima`.

Spostamento del primo fotogramma in centimetri, da 2,51 m fuori traccia. Il valore finale coincide con quello che si otteneva da 2,49 m. Per la cadenza irregolare gli intervalli variano tra 12 e 90 ms e il primo vale 16 ms.

| Cadenza | Bambini prima → dopo | Adulti prima → dopo |
| --- | ---: | ---: |
| 12 Hz | 251,38 → 26,26 | 251,44 → 27,39 |
| 60 Hz | 251,01 → 5,04 | 251,01 → 5,09 |
| Irregolare | 251,01 → 4,84 | 251,01 → 4,88 |

La fila si ricompone sempre, con distanze minime in movimento di 2,30 m per i bambini e 3,48 m per gli adulti. La fermata più vicina al giocatore resta a 1,297 m. Superata anche `node prove/scontri.mjs`, inclusi i 1.800 urti protetti.

La prova forza lo scostamento iniziale e isola il movimento lungo la traccia. Restano da vedere sul telefono il rientro reale dopo una caduta in curva e l'interazione con il cambio di dettaglio a distanza.

## Direzione degli sci al rientro

La prima correzione 3e3bbcc8 eliminava il salto ma, in una serpentina di ampiezza 4 m, chi si rialzava a lato della traccia poteva traslare con gli sci quasi perpendicolari alla traiettoria per 2,78–2,93 m. Allora il voto tecnico indipendente si fermava a 8,8. In 0d71d4fe la mira anticipa la traccia di 0,35 s, il rientro curva con una velocità angolare limitata e la spinta di recupero diminuisce negli ultimi centimetri. Ostacoli e contatti mantengono la precedenza.

Alle 66 prove iniziali si aggiungono 24 serpentine da 30 s, da entrambi i lati a 2,51 e 4 m, bambini e adulti, a 12 e 60 Hz e con intervalli misti. Il massimo scarto fra orientamento e traiettoria scende da 90,13° a 22,66° in curva, con zero metri oltre 60°. Il nuovo voto tecnico indipendente è 9,4/10. La prova inizia con lo scostamento già avvenuto. Da controllare a schermo il rialzo in curva con un ostacolo contemporaneo.
