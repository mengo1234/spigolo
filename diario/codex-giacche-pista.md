# Giacche degli sciatori in discesa

A persone: in `src/persone-corpo.js` ho collegato la riparazione delle UV del piumino alla lettura del modello e la finitura del tessuto allo shader esistente. In `src/folla.js` ho aggiunto le velature all'atlante e la risposta della stoffa alla luce della sagoma animata. Il ramo trusting-cray lavora ancora su `src/corpi-pista.js`, lasciato intatto.

## Cosa si vede

La saia del guscio, il nylon e la trapunta ora hanno ruvidità e luce radente diverse. Il bordo sotto il carré, le impunture doppie e le coste elastiche sfumano appena il punto scende sotto un pixel. Da lontano le pieghe partono da ascelle, vita, gomito e polso. I rinforzi si disegnano nell'atlante esistente, una volta per riempimento. La sagoma usa l'attributo di lucentezza e le zone esistenti. Nessuna nuova mappa, chiamata di disegno o geometria. Le macchie seguono ancora il vertice a riposo e la neve mantiene il proprio contributo.

`src/giacche-pista.js` concentra le modifiche. Le giacche dello stesso taglio sono condivise con gli altri NPC. Il nuovo materiale ravvicinato si applica al posto della giacca, strati del guscio e piumino, solo disegni liscio e trapunta. Rimangono indipendenti viso, capelli, cappelli, inserti della sartoria, zip 3D e divise.

Nel file delle persone la tasca del piumino, sotto 95,1 cm nella posa di riposo, aveva preso le coordinate della manica che scende fino a 100,5 cm. Al caricamento ora si riproietta sul fianco. Nel livello medio sono 43 vertici. Nella verifica dei due lati che partono dal primo indice di ogni triangolo, i passaggi tra cartamodelli scendono da 24 a 0. I triangoli restano 26.635 e 2.063 per il guscio, 30.003 e 2.922 per il piumino rispettivamente da vicino e a media distanza, comprese le cerniere.

## Integrazione dei colori ancora in attesa

In 151 delle 997 tavolozze mancava almeno un colore del busto nel campione ricevuto dal modello vicino. `coloriPista` trasferisce i tre colori di partenza e il numero della fantasia nel quarto canale del marchio. Lo shader li usa solo se presenti. Fino alla consegna del ramo concorrente i colori nel gioco restano quelli ricevuti oggi, con possibili cambi di fascia sulle maniche. Per completare questa parte, importare `coloriPista` da `./giacche-pista.js` in `src/corpi-pista.js` e chiamare `coloriPista(s, P, S)` alla fine di `abito`, dopo le tinte e prima di restituire la specifica. Le due righe sono anche nella patch locale `prove/uscite/giacche-colori.patch`. Ricontrollare le sette fantasie e il contrasto dei marchi dopo l'aggancio.

## Controlli

- `node prove/giacche-pista.mjs` controlla sagome, shader, ferite, UV, 997 tavolozze e tutte e sette le fantasie. Prova la funzione di trasferimento in isolamento. I due programmi completi generati da Three, con una luce direzionale e una emisferica, compilano e si collegano su EGL/GLES 3 Mesa. Il compilatore segnala una possibile inizializzazione mancante di uFerT nel codice esistente delle ferite.
- `PORTA=5420 CHROME=… node prove/giacche-pista-studio.mjs cartella` sul server precedente e sul nuovo. Tre fogli degli sciatori 6, 12 e 8 nella stessa posa e con l'illuminazione della pista. Prima colonna a 1,54 m, poi a 6 m la maglia media e la sagoma leggera con lo stesso obiettivo.
- Sul Pixel e su PC verificare scorrimento delle cuciture durante la curva e costo nelle partenze affollate. In qualità leggera la maglia media arriva a 9 m. In Ultra i due cambi nominali sono a 14 e 40 m, con isteresi e posti limitati. Le misure Node non sostituiscono il controllo di fluidità.
