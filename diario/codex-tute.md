# Codex · sartoria delle tute

## Modelli e integrazione

A mani-bar: in `src/atleta.js` la tuta del giocatore e del maestro integra i pannelli nello stesso oggetto del modello Blender. Restano le misure di ogni giuntura, i pesi originali e le pieghe generate dal movimento.

A persone: in `src/persone-corpo.js` il caricamento aggiunge i particolari al dettaglio più vicino. In `src/sartoria.js` un argomento facoltativo di `cuciCapo` permette al generatore di lavorare sul taglio esistente, prima di convertire i vertici in interi. Manteniamo il lavoro di Claude su pieghe, trapunta, lampo, linguette e cursori. Le patte antineve seguono le stesse coordinate delle tasche.

- Il giocatore e il maestro hanno quattro lampo in rilievo, cursori con ponticello e asola passante, paramonture e coperture delle tasche. Polsini a spessore con linguetta di regolazione anche su giacca e piumino degli altri sciatori.
- Ai calzoni di entrambi si aggiungono tasche a soffietto con patta sporgente, tre fasce arrotondate per ogni ginocchio e rinforzi antitaglio più alti sul lato interno, verso le lamine. Il maglione resta invariato.
- Ogni pezzo prende i pesi delle ossa per interpolazione sul triangolo sottostante. Il taglio controlla anche il centro dei lati e delle diagonali e solleva localmente il tessuto dove la piega lo attraverserebbe. Gli assi delle due maniche dell'atleta sono asimmetrici.
- `src/tute-tessuto.js` è il tessuto comune dei materiali di `src/atleta.js` e `src/persone-corpo.js`. Le coordinate di cucitura distinguono la patta e la linguetta dalla stoffa sottostante. I pezzi condividono la chiamata di disegno del corpo. Nessun aggiornamento dello scheletro aggiunto per fotogramma.

## Generazione e caricamento

Eseguire `node strumenti/tute-paramenti.mjs` quando cambia la tuta, la sartoria, lo scheletro o l'atlante di partenza. Il generatore usa `strumenti/tute-officina.mjs` per leggere i modelli e `strumenti/tute-taglio.mjs` per proiettare e cucire. I binari di origine restano intatti.

`src/tute-dettagli.js` scarica due file gzip in parallelo ai relativi capi. Il giocatore e il maestro condividono `public/atleti/paramenti.bin` (159.533 byte). La gente usa `public/gente/paramenti.bin` (97.257 byte) quando serve il livello 0. I due percorsi rientrano nella lista offline generata da `vite.config.js`. Il lettore usa DecompressionStream oppure fflate di Three.js. Se manca il supplemento, arriva troncato o cambia il numero dei vertici di partenza, conserva il vestito senza le aggiunte. Un cambio di forma a parità di vertici richiede comunque la rigenerazione e la prova.

## Verifiche

`node prove/tute-officina.mjs` confronta il taglio diretto con i due file che finiscono nel gioco. Misura l'errore delle posizioni dell'atleta (meno di 0,031 mm per asse), i pesi delle ossa, le normali, la simmetria dei conteggi e gli indici. Prova il caricamento locale con i due decompressori e il recupero con file assente o troncato. Assembla tre corporature con e senza i nuovi particolari. Il numero di triangoli ai livelli 1, 2 e 3 resta uguale. Per la posa seduta calcola gli spostamenti dalle matrici effettive di `Posa.scrivi` dei tre scheletri.

Una prova Node in cloud condiviso con `process.cpuUsage()` ha misurato questi costi delle sole aggiunte. Il taglio diretto ricostruisce i pezzi a ogni caricamento. Nel gioco si fa solo il montaggio. Il tempo CPU può oscillare molto con il carico della macchina, la compilazione di V8 e le sue attività in parallelo.

| Modello | Vertici in più | Triangoli in più | Lato massimo a riposo, mm | Taglio diretto, ms CPU | Montaggio, ms CPU |
|---|---:|---:|---:|---:|---:|
| Atleta | 5.408 | 9.124 | 30,19 | 4.345,95 | 112,77 |
| Giacca | 1.197 | 2.016 | 26,83 | 343,37 | 34,08 |
| Piumino | 1.044 | 1.760 | 33,11 | 632,42 | 5,56 |
| Calzoni | 2.528 | 4.368 | 34,60 | 244,98 | 0,50 |

Per i tre capi della gente il lavoro aggiuntivo misurato scende da 1.220,77 a 40,14 ms CPU. La lettura e decompressione dei due file locali insieme ha usato altri 165,74 ms CPU. Sono esclusi rete, disegno e sartoria già presente. Nella posa seduta l'arco più lungo di un triangolo dei pannelli misura 47,7 mm. La verifica geometrica evidenzia strappi importanti, mentre le piccole sovrapposizioni vanno giudicate nelle riprese.

## Riprese e limiti

Con Vite attivo sulla 5420, `PORTA=5420 node prove/tute-studio.mjs prove/uscite/tute-studio petto giacca gambe curva schiena maestro` riprende la tuta vera. Sul petto guardare che la cintura passi davanti alle tasche, i cursori e le asole restino sul tessuto. Sulle gambe verificare cuciture all'orlo e tre fasce in curva. Per gli altri sciatori riprendere da un metro giacca e piumino, dal lato e davanti, in piedi e sulla panca. Nelle immagini diagnostiche a colori piatti sono state corrette la piega che copriva una lampo e quella che emergeva sopra il ginocchio. Le pieghe estreme, la leggibilità delle impunture in movimento e il contatto con gli spallacci restano i punti più delicati.

Sul Pixel 10 Pro XL servono ancora prove del primo caricamento, riapertura con cache offline, cambi di livello a bordo pista e fluidità in mezzo a più persone vicine. Verificare anche la risposta ai movimenti della telecamera in curva.
