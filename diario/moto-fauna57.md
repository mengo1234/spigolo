# Fauna in movimento

Base di misura `1e204c16`, riallineata a `452690c9`. Voto iniziale per la continuità del movimento a 150 m, 3/10 per il cervo e 4/10 per l'aquila. La valutazione finale spetta a chi rivede il filmato.

A oggetti: in `src/animali.js` l'aggiornamento delle ossa di chi è visibile segue il tempo trascorso a ogni quadro. Restano i modelli, gli appoggi di `animali-corpo.js`, il battito di `animali-volo.js`, il numero di animali e le distanze di disegno. Nessun intervento sulle decisioni del branco o sui moduli del gruppo locale.

Prima si calcolava la posizione dell'animale a ogni passo ma il corpo restava fermo per due, quattro o sette passi a seconda della distanza. L'aquila e il gracchio oltre 120 metri cambiavano posa un fotogramma su tre. Se l'intervallo accumulato superava 120 ms il quadrupede perdeva parte del tempo. A 150 metri e 12 fps il cervo muoveva le zampe per appena 10,8 secondi su 30.

Ora i volatili muovono le ali insieme al corpo e i mammiferi in campo calcolano la posa direttamente sul terreno. Lontano, fuori dal campo visivo, si possono diradare gli appoggi ogni 60–100 ms, con cadenza individuale. L'intervallo è recuperato prima di superare 120 ms, rientrare nella zona delle impronte, disegnare la prima posa o iniziare una caduta. Entro 75 m e per i lupi del finale si calcolano tutti i passi anche dietro la camera.

## Misure

Eseguire `node prove/moto-fauna57.mjs`, per il prima aggiungere come argomento la cartella della vecchia versione. In una copia sparsa `DATI` può indicare il checkout che contiene i .dat. `prove/fauna57-copione.js` impone solo l'intenzione di corsa e un terreno piano. Il cervo a 12,5 m/s curva nei due sensi, l'aquila segue la sua traiettoria di volo. Il test esegue un secondo di avvio e poi 30 secondi per ogni combinazione a 60 fps, 12 fps e intervalli irregolari di 12–90 ms. Conta sia le pose completamente ferme nelle 32 matrici inviate alla scheda sia le pose con tutti i giunti fermi rispetto al corpo. I due conteggi coincidono. Le colonne riportano i picchi per quadro prima → dopo. I centimetri dei giunti escludono lo spostamento e la rotazione del corpo.

| Specie e frequenza | m | Pose ferme | Spostamento cm | Rotazione ° | Giunti cm |
|---|---:|---:|---:|---:|---:|
| Cervo 60 | 5 e 20 | 0 → 0 | 20,8 → 20,8 | 0,67 → 0,67 | 20,9 → 20,9 |
| Cervo 60 | 60 | 900 → 0 | 41,7 → 20,8 | 1,35 → 0,67 | 41,8 → 20,9 |
| Cervo 60 | 150 | 1350 → 0 | 83,3 → 20,8 | 2,70 → 0,67 | 76,0 → 20,9 |
| Cervo 12 | 150 | 270 → 0 | 416,7 → 104,2 | 13,30 → 3,34 | 86,6 → 81,8 |
| Cervo irregolare | 150 | 634 → 0 | 217,5 → 112,5 | 7,40 → 4,12 | 84,2 → 83,2 |
| Aquila 60 | 5, 20 e 60 | 0 → 0 | 21,1 → 21,1 | 0,48 → 0,48 | 4,15 → 4,15 |
| Aquila 60 | 150 | 1200 → 0 | 63,4 → 21,1 | 1,44 → 0,48 | 12,3 → 4,15 |
| Aquila 12 | 150 | 240 → 0 | 317,5 → 105,8 | 6,93 → 2,32 | 44,9 → 20,1 |
| Aquila irregolare | 150 | 563 → 0 | 189,1 → 114,2 | 4,02 → 2,52 | 27,9 → 20,5 |

A tutte le frequenze e per entrambe le specie il risultato a 20, 60 e 150 m ora coincide con quello a 5 m. Anche avvicinandosi e allontanandosi fra 5 e 240 m le pose ferme sono zero. A 12 fps, durante questi passaggi, il salto massimo del cervo scende da 7,29 a 1,04 metri. Il limite fisico resta un metro per quadro quando un animale percorre 12,5 m/s e lo schermo mostra 12 immagini al secondo.

Verificati inoltre i cambi di distanza per tutte le 11 specie, sosta, ripartenza, ingresso nel campo, impronte e caduta con una posa pendente. Superate `animali-fuga`, `animali-ali`, `animali-contatto` e `passaggio-fauna`.

## Costo e verifica visiva

Mandria di 46 cervi a 150 m, mediana di 240 passi Node a caldo, piano, senza disegno né ricerca del percorso. Prima circa 0,08 ms e 92 richieste di altezza per quadro. Dopo 0,08 ms e 72 richieste tutti fuori campo, 0,16 ms e 146 richieste con 12 in campo, 0,33 ms e 353 richieste con tutti in campo. I tempi variano con la macchina. Sulla montagna il calcolo della quota è più costoso. Da misurare sul telefono vero con una mandria in fuga, anche ruotando rapidamente la camera, insieme agli altri carichi del gioco.

In una copia di prova affiancare il file temporaneo `git show 1e204c16:src/animali.js > src/fauna57-prima.js`. Con Vite acceso, `PORTA=5410 CHROME=… METRI=150 SPECIE=cervo node prove/fauna57-film.mjs` usa la pagina `prove/animali.html`. Ripetere per aquila e per 5, 20 e 60 metri. Salva in `prove/uscite/fluido/fauna-cervo-150` 120 immagini per variante, un passo a 60 Hz per immagine, con lo stesso livello di dettaglio e la stessa camera verificata nei JSON. La distanza indicata pilota il gioco e il modello usato. La camera di studio inquadra da vicino il percorso logico, così è leggibile lo scarto fra l'animale e il punto in cui dovrebbe trovarsi. Il filmato di due secondi è un estratto, i trenta secondi completi sono nella prova numerica.

## Controllo indipendente della ripresa su Mac

[Quattro scene e prove di gioco](https://github.com/mengo1234/spigolo/actions/runs/52382396265). Sia per il cervo sia per l’aquila la camera e il dettaglio coincidono prima e dopo, a 60 e 150 metri. Sono viste di studio ingrandite. Due secondi simulati a 60 Hz per scena, visione a metà velocità. Nelle 119 coppie successive le posizioni duplicate del cervo passano da 59 a zero a 60 metri e da 89 a zero a 150 metri. Per l’aquila da zero a zero e da 79 a zero. Avventura, fiato, salite e comandi superati nella stessa esecuzione. Ripetuti anche i controlli in Node per ali, contatto, fuga, passaggio e cambio di fascia.

Voti del coordinatore per la continuità del movimento a 150 m, cervo 3 → 7, aquila 4 → 7,5. Il movimento adesso avanza a ogni fotogramma, ma il modello lontano, ingrandito, ha parti di zampa mancanti e cuciture UV alterate già da fermo. Lo stesso problema è visibile anche nella versione precedente. Vedi diario/verifica-fauna57.md per la diagnosi e per il gruppo Windows che segue i modelli. Nessun aumento della geometria né cambio delle distanze. Resta da controllare il tempo CPU su telefono con molte specie insieme.
