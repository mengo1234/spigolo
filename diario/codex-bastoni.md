# I cinque bastoni

Base `c32d5e8`. Ho controllato le assegnazioni di `CANTIERE.md`, il profilo di presa della mano e i punti in cui entrano gli stampi nel gioco. L'asta di Claude aveva già un profilo conico, i colori dello sci, i solchi per le dita e un puntale alla quota usata nella spinta. Nel confronto iniziale quattro rotelle avevano la stessa forma circolare con raggi diritti. La chiusura del modello telescopico era un blocchetto. Alcuni rilievi laterali dell'impugnatura rimanevano fuori dalla gomma nei punti più stretti.

A oggetti: in `src/attacchi.js` ho conservato catalogo, identificatori e funzione pubblica. Il nuovo `src/bastoni-forme.js` lavora con la stessa Officina e gli strati di `attrezzi-materia.js`. Nessun altro gruppo di oggetti modificato.

A mani-bar: conservati il profilo di `PRESE.bastone`, l'origine nel pugno, la quota della punta a −1,113 m, il polso e le due pose del laccio di `mani-addosso.js`. La rastrelliera continua ad aggiungere il proprio laccio. Nessun aggiornamento per fotogramma e nessuna modifica al tracciamento.

A persone: giocatore, sciatori vicini, aste in spalla e coppie della rastrelliera condividono la geometria generata a richiesta. Le sagome semplificate della folla distanti restano come prima. Nessun archivio precalcolato da rigenerare.

## Modelli

Il bordo delle rotelle ha spessore, spigoli smussati e un profilo diverso per ogni impiego. Al livello vicino una nervatura collega il mozzo alle razze. Il puntale termina con una bussola esagonale e un dente in metallo. La vernice segue la conicità del tubo. La testa dell'impugnatura ha il vano per la fettuccia, la paletta colorata con vite e sede scura. Gli inserti laterali seguono le onde delle dita. Le quote della presa, i diametri nominali e le livree sono quelli di Spigolo. Le sagome sono originali.

| Modello | Sci | Forma | Triangoli vicini prima → dopo | Medi | Leggeri |
|---|---|---|---:|---:|---:|
| Gara | cresta, brace, cristallo | Coppetta asimmetrica con tre rinforzi e bordo in gomma | 1868 → 2528 | 1252 → 1054 | 598 → 586 |
| Pista | laguna, viola | Quattro razze a sezione variabile e anello sagomato | 2384 → 2680 | 1768 → 1278 | 796 → 730 |
| Carbonio | nerofumo | Tre razze ricurve, tubo e paletta stretti | 2384 → 2552 | 1768 → 1198 | 796 → 682 |
| Fresca | fuorivia, larice, nuvola | Sei lobi, tubo sfilabile, collare, leva, perno e scala ogni 5 mm | 2620 → 3416 | 2004 → 1758 | 954 → 898 |
| Bimbo | folletto | Cinque lobi con bordo colorato | 2384 → 2808 | 1768 → 1358 | 796 → 778 |

Una maglia per bastone, cinque attributi per vertice, nessuna nuova trama. Il massimo da vicino passa da 1733 a 2488 vertici. Ai due livelli ridotti diminuiscono vertici e triangoli di tutte e cinque le famiglie.

## Prove

- `node prove/bastoni.mjs` verifica le dieci livree a tre risoluzioni, entrambi i guanti articolati, i punti del laccio, il limite di spesa di ogni stampo, la quota del puntale, il carico in spalla e i passaggi tra le razze con 120 raggi verticali. Ai sette livelli di presa campionati lo scarto massimo dal profilo teorico è di 1,05 mm da vicino sui rilievi di gomma, 0,86 mm al livello medio e 1,34 mm sul profilo ottagonale leggero.
- `node prove/rastrelliera.mjs` ha verificato 17 modelli e 108 appoggi. Scarto massimo di 3 mm sull'insieme degli attrezzi.
- `node prove/passo-pista.mjs` ha verificato il passo a 30, 60 e 90 Hz. Scarto massimo dei puntali appoggiati di 0,13 mm.
- `node prove/gesti-pista.mjs` ha verificato presa, dita, salti, curve, stati incompatibili e tavola. Superato anche `git diff --check`.

## Foto ripetibili

La vetrina delle attrezzature era già presente. `prove/bastoni-foto.mjs` la inquadra quattro volte per ogni stampo. Eseguire lo script aggiornato verso la Vite della copia di confronto, poi cambiarne la destinazione ed eseguire verso la copia nuova. Si può selezionare un gruppo aggiungendo `fuorivia cresta laguna` in fondo. Il parametro `FINE` accetta 0, 1 e 2 come nel selettore del gioco.

```sh
PORTA=5420 node prove/bastoni-foto.mjs prove/uscite/bastoni-prima
PORTA=5420 node prove/bastoni-foto.mjs prove/uscite/bastoni-dopo
PORTA=5420 ID=fuorivia,cresta,laguna,nerofumo,folletto node prove/attrezzi.mjs bastoni-in-mano bastone rotella
```

Il raster software locale controlla le sagome. La luce WebGL e la neve sul materiale richiedono la verifica in movimento. Sul Pixel 10 Pro XL controllare la fluidità accanto a più sciatori e alle rastrelliere, il tremolio dei bordi sottili e il passaggio alle versioni semplificate. La scala di regolazione e la leva sono dettagli fissi. La lunghezza resta quella usata per l'appoggio e la spinta.
