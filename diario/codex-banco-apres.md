# Il banco sulla neve

## Modello

La parete della Stub'n ora forma una nicchia scavata nella neve, con un ripiano ligneo, spalle laterali e una sbarra di ottone. Le quattro bottiglie che entravano nella neve sono appoggiate nella nicchia. Rimangono le nove sopra il banco e le quattro bottiglie sulle tovaglie della Kalcheralm.

Il banco misura 2.880 per 893 mm entro il limite di 2.900 per 900 mm già usato per le collisioni. Il piano è a 1.080 mm, con cinque assi smussate e un sottopiano nel fondo delle fughe. I tappi delle spine raggiungono 1.602 mm. A destra resta libera la superficie di appoggio del bagnante con la magnum. Il legno ha ferramenta agli spigoli e fissaggi a vista. Sulle etichette curvate compaiono un sole e due cime disegnate apposta.

A rifugi: in `src/terrazza.js` le funzioni banco e bottiglia arrivano da `src/banco-apres.js`. In `src/edile.js` è esportato il tornio dei vetri, senza modifiche alla geometria. La colonna della Saxnerhütte da `src/malghe-veranda.js` è in `src/spina-doppia.js`. Sul banco aggiunge le ghiere, i dadi delle valvole, le finiture delle leve e il bordo di metallo della vaschetta. Le parti minute seguono la distanza già prevista per i dettagli.

A mani-bar: gli undici profili di vetro e le palette di `src/chiosco.js` sono passati in `src/profili-bar.js` per condividerli tra bar e festa. Valori e ordine invariati. In terrazza il vetro trasparente comincia dal livello della bevanda come nei boccali dei tavoli. Nessun nuovo atlante o modello da scaricare.

## Prove

- `node prove/banco-apres.mjs` controlla la geometria, il piano e l'ostacolo effettivi del copione, le tredici basi, la nicchia, la zona libera di 82 per 70 cm in corrispondenza dei piedi, le due spine e una bottiglia sul tavolo. Il campionamento delle fughe verifica una profondità massima di 12 mm. La verifica della zona libera usa la posizione del personaggio nel copione, senza simulare la danza.
- `node prove/consolle-festa.mjs` e `node prove/malghe.mjs` superate. Confronto locale prima e dopo sui buffer di bancoSaxner e sugli attributi di 400 bottiglie del chiosco. Le impronte SHA-256 coincidono. Confrontati anche i copioni delle due feste prima e dopo con le operazioni grafiche isolate. Identici piani, ostacoli, ruoli e posizioni della gente, dati del terreno e contatori delle tinte.
- `PORTA=5420 CHROME=/percorso/chrome node prove/palco-festa.mjs prove/uscite/banco-prima banco spina ripiano ghiaccio tavola` poi la stessa prova con `banco-dopo` sul server nuovo. Le viste del palco preesistenti restano la serie predefinita.

## Costi e limiti

Sul banco isolato i triangoli strutturali scendono da 6.332 a 4.956 prima della suddivisione. Dopo occlusione passano da 6.435 a 6.374, con altri 4.296 visibili da vicino. La terrazza dello Stub'n usa gli stessi gruppi di materiali. La Kalcheralm guadagna una maglia per i colli trasparenti sul tavolo. Sulla VM la mediana CPU di trenta costruzioni Node dopo sei di riscaldamento è passata da circa 21 a 26 ms. Il costo è una tantum quando viene creata la festa, con variazioni da verificare sul dispositivo. Nessun aggiornamento per fotogramma.

Resta da provare sul Pixel l'ingresso nella festa e la resa in movimento dei profili di vetro, in particolare la leggibilità controluce e l'ordinamento dei colli sovrapposti. La griglia e i beccucci sono elementi statici. La leva azionata dall'oste resta al chiosco in cui si ordina.
