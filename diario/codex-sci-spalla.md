# La presa degli sci nel salto dal tetto

Il personaggio della festa usa `dalTetto` in `src/follie.js` e la coppia `scio` della rastrelliera. Camminatori e passeggeri degli impianti hanno un altro modello in `folla.js`. Questo intervento riguarda soltanto il tetto, compreso il recupero degli sci dopo l'atterraggio.

- `src/sci-spalla.js` fa appoggiare le solette l'una contro l'altra. La destra tiene i due sci fra puntale e talloniera e il pollice resta aperto. All'alzata delle code il guanto scorre di circa 34 mm verso lo spigolo. La sinistra prende il secondo sci. Le mani ruotano con i pattini e si aprono prima che gli scarponi occupino gli attacchi.
- `src/follie.js` coordina flessione delle ginocchia, arretramento del bacino e inclinazione del busto con questi passaggi. Al ritorno il personaggio si gira prima di ripartire, per evitare una rotazione istantanea con gli sci sulla spalla. Restano le fasi di partenza, volo e caduta.
A persone: in `src/persone.js` un import e un ramo di `posaCose` riservato a `X/scio` spostano l'ultimo allineamento al polso subito dopo `Corpo.quadro`. Il punto della spalla usato per la guida viene portato nel riferimento corrente. La mano segue la spalla e lo sci segue la mano anche quando l'IK arriva al limite di estensione.

## Prove

`node prove/sci-spalla.mjs`, `node prove/salto-tetto.mjs` e `node prove/rastrelliera.mjs`. Per ripetere la misura iniziale, copiare il solo primo test nella revisione 3326771 e usare `PRIMA=1 node prove/sci-spalla.mjs`. Lo studio usa tre sciatori, semi 91, 7 e 51, con guanti o mani nude, a 20, 30 e 60 Hz. Il test esegue tutto il trasferimento in entrambi i versi. Per il contatto considera la destra fino al 79,5% del trasferimento e la sinistra dal 36,5% al 79,5%, invertendo le frazioni per il recupero da terra. Sono le finestre di presa piena del gesto nuovo applicate anche al tempo normalizzato della versione precedente. Il ritorno dura 1,69 s contro 1,51 s.

| Misura | Calza, prima | Calza, dopo | Recupera, prima | Recupera, dopo |
|---|---:|---:|---:|---:|
| Campioni mano/sci entro 2 mm | 202/801 | 801/801 | 0/627 | 726/726 |
| Distanza massima fra la maglia della mano e la zona di presa | 510 mm | 1,13 mm | 678 mm | 1,16 mm |
| Angolo massimo fra asse della mano e avambraccio | 106,7° | 55,7° | 93,2° | 61,9° |
| Velocità massima centro sci | 2,64 m/s | 2,12 m/s | 4,20 m/s | 2,37 m/s |
| Velocità massima polso | 3,63 m/s | 4,03 m/s | 9,20 m/s | 3,55 m/s |
| Velocità massima gomito | 4,94 m/s | 3,47 m/s | 8,50 m/s | 4,29 m/s |
| Distanza minima centro del capo / asse dello sci | 80 mm | 173 mm | 74 mm | 145 mm |

Il test applica ai vertici della mano vestita i pesi reali dello scheletro. Cerca il punto più vicino sui triangoli dello sci fra gli attacchi, con precisione sufficiente a discriminare 2 mm. Al massimo l'1,72% dei vertici della mano entra nella zona centrale di controllo, larga 68 mm e spessa 10 mm. Può restare una piccola compenetrazione del tessuto, soprattutto sul mignolo. Il controllo casco usa asse e centro, non una collisione esatta delle due superfici. Sulla pendenza di prova le irregolarità della falda al colmo lasciano circa 2,75 mm di intersezione della soletta a riposo, come prima. La velocità di picco al polso cresce di 0,40 m/s quando entra la seconda mano.

## Riprese

Con la stessa copia di `prove/sci-spalla.studio` su entrambi i server, eseguire una volta per versione, cambiando il suffisso di uscita.

```sh
PORTA=5420 L=830 A=680 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/sci-spalla.studio prove/uscite/sci-spalla-dopo.jpg 3
```

Le prime due foto mostrano carico e pollice da vicino. Le successive quattro fermano separazione, flessione e sgancio. Le ultime tre seguono il recupero. Sul Pixel provare anche il ciclo completo in terrazza, il passaggio fra livelli di dettaglio e la ripresa del movimento dopo un calo di frequenza.

## Verifica delle anomalie viste nelle fotografie

Nella sesta vista si vedevano due punte tagliate. Il pavimento piano della sala di posa nascondeva gli sci sulla falda inclinata del 18%. Il copione di studio ora ricostruisce la stessa pendenza fin sotto i piedi e torna al piano orizzontale per il recupero. Il test sugli sci misura il terreno del copione, indipendentemente dallo sfondo della foto.

L'anello dietro il fianco nell'ottava vista era la ghetta dei pantaloni. Proiettando i vertici dal punto di vista della foto a 1,23 s ho trovato 339 vertici degli inserti dei calzoni finiti nel riquadro a sinistra della gamba. Il codice che evita alla giacca di alzarsi insieme al braccio agiva anche sugli inserti dello strato 13. La deformazione spostava alcuni punti di 17–96 cm secondo la posa e la taglia.

A persone: in `src/persone-corpo.js` la funzione GLSL `capoBase` riconosce le cuciture dei pantaloni dal posto della tinta. Sia `snoda` sia `orla` in `src/orli.js` usano la parte del corpo corrispondente. Colore e ombra condividono la correzione. Restano le pieghe vive del ginocchio e il movimento del fondo dei calzoni.

Durante il recupero, il personaggio con seme 7 alzava uno scarpone di 26 mm in un passo automatico di riequilibrio. Ora entrambi i piedi restano piantati fino alla svolta. `node prove/ghette-festa.mjs` controlla per le tre taglie i 2.528 vertici degli inserti a ogni quadro a 60 Hz. Verifica gli shader, riproduce il contributo della vecchia correzione del braccio e misura le quote delle suole rispetto ai piedi. Il massimo sollevamento della suola in appoggio è inferiore a 1 µm prima della svolta. La prova non ricostruisce ogni singola ondulazione del tessuto.
