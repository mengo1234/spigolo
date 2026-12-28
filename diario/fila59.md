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

## Controllo sul rilievo di Racines

Nel [collaudo Mac 52395164726](https://github.com/mengo1234/spigolo/actions/runs/52395164726) dopo la modifica alla direzione passano avventura, fiato, salite, comandi e gente-scende. Quest'ultimo usa sagome fittizie in Node. Il caricamento dei corpi vicini segnala un URL relativo e il campionamento ogni 30 quadri a 12 Hz è troppo rado per popolare la voce traccia. Non uso quel campo nullo come esito positivo.

La prova aggiuntiva `node prove/traccia-fila59.mjs` usa lo stesso rilievo, esclude la preparazione grafica delle sagome e misura a ogni aggiornamento dell'allievo la distanza dal punto assegnato dal maestro. Verifica campioni presenti, finiti, 95° percentile sotto il metro e bambini protetti. In un giro a 12 Hz risultano 108.952 campioni, 95° percentile 21,02 cm, massimo 11,11 m. A 60 Hz sono 85.821 campioni, 22,24 cm e 10,69 m. Le classi generate possono variare. I massimi sono ritardi rispetto al punto assegnato o deviazioni, non salti fra due fotogrammi. La causa dei casi estremi resta da isolare. La prova non ricostruisce un volto né dimostra il contatto fra sci e neve in video.

## Ripartenza dopo una frenata a distanza, giro 60

I due estremi sul terreno apparivano dopo un ostacolo con intervalli fra decisioni di 200–250 ms. Quando il disegno ha già anticipato la posizione, il movimento fra due decisioni deve partire dalle ultime coordinate confermate in `n.va[3]` e `n.va[4]`. La prima ipotesi, imporre una mira sempre in avanti senza correggere la posizione di partenza, è stata scartata. Portava i massimi a 52–57 m sul terreno. Nessun suo codice è stato pubblicato.

- `node prove/fila59.mjs` comprende anche sei confronti della stessa frenata con e senza previsione grafica. Prima a 200 e 250 ms il punto deciso si spostava rispettivamente di 35,6 e 102,5 cm. Ora coincide, come già a 66 ms.
- `node prove/traccia-fila59.mjs` sul rilievo, a 12 e 60 Hz. Massimo scarto dal punto assegnato 11,11 → 1,76 m e 10,69 → 1,02 m. Il 95° percentile scende da 21,02 a 20,46 cm e da 22,24 a 21,50 cm. Le classi generate cambiano. Fra allievi il 95° percentile scende da 6,29 a 5,91 m e sale da 6,03 a 6,07 m. A 60 Hz il massimo intervallo in fila sale da 14,86 a 25,52 m. Le serie non sono accoppiate e non dimostrano un miglioramento dei distacchi fra compagni.
- `node prove/fasce-scuola60.mjs` misura la posizione del gruppo grafico su Saxner II. Sei sequenze da 30 s, 60 cambi di fascia complessivi, con frenata forzata da lontano. A qualità media a 12 Hz lo spostamento massimo nel quadro del cambio passa da 84,0 a 50,4 cm. Il picco di velocità passa da 10,32 a 7,38 m/s. A 60 Hz e con intervalli misti lo spostamento massimo al cambio rimane circa 10 e 46 cm. In Ultra i tre massimi restano invariati. Sono spostamenti per quadro, inclusa la normale discesa. La misura del gruppo usa geometrie sostitutive e non valuta la veste grafica. Per ripetere il prima usare `git show 7d16bf23:src/scuola-sci.js | node prove/fila59.mjs --prima` e `node prove/fasce-scuola60.mjs --prima`.
- Voto tecnico indipendente 9,3/10. Resta da verificare sul telefono il rientro ravvicinato in presenza di più ostacoli e il distacco degli ultimi allievi in una fila lunga.

## Verifica dell'arretramento dopo la frenata

La ripresa [52400839557](https://github.com/mengo1234/spigolo/actions/runs/52400839557) della prima revisione mostra che correggere il punto deciso da solo non basta. Quando quel punto è già alle spalle degli sci, la correzione della previsione disegnata tira indietro l'allievo. In gente-pista.js elimino la sola componente negativa lungo gli sci dalla velocità di previsione degli allievi. La correzione laterale rimane attiva.

Su Saxner II la velocità massima all'indietro sulla media scende da 2,19 a 0,00047 m/s a 60 Hz, da 5,36 a meno di 0,00001 m/s a 12 Hz e da 6,49 a 0,00051 m/s con intervalli misti. In Ultra resta zero in tutte e tre le serie. Si può isolare la prima revisione senza quest'ultima correzione con `node prove/fasce-scuola60.mjs --previsione`. I confronti richiedono il commit 7d16bf23 nella cronologia locale.

Sulla versione finale nel giro a 12 Hz, 111.493 passi della scuola, 95° percentile della distanza dal punto assegnato 20,32 cm e massimo 1,74 m. A 60 Hz, 76.287 passi, 19,39 cm e massimo 1,63 m. La distanza fra compagni al 95° percentile è 5,34 e 5,78 m, i massimi 11,67 e 17,89 m. Il voto tecnico indipendente sul raccordo è 9,4/10. Verifiche locali superate con fila59, fasce-scuola60, traccia-fila59, pista56-transiti, pista56-caduta, scontri e build.

[Verifica finale Mac](https://github.com/mengo1234/spigolo/actions/runs/52402062974) superata con avventura, fiato, salite, menu, corpo, pad, tocco e tasti. Nel filmato di studio su media a 150 m, 54 frame a 12 Hz con la stessa posizione della camera, il massimo arretramento lungo Z scende da 3,146 a 0,006 m/s. La prova isola l’allievo e forza un secondo di frenata. La prima serie dei comandi aveva visto una partenza del salto senza combo. La ripetizione del pad da solo e l’intera serie finale hanno superato anche i tre esiti del salto, senza modifiche alla prova o alle regole dei trick.
