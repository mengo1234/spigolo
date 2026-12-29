# Snowpark · box e tubo

Base `53f5d3f`. Nel diario degli oggetti risultava consegnato il secondo passaggio di Claude. Nessuna modifica in attesa sul suo ramo per `src/parco-neve.js`.

A oggetti: in `src/parco-neve.js` ho collegato `src/guide-parco.js` al solo generatore `boxParco`. Restano il Banco, le stampe e i graffi, i colori, le masse di neve, le rampe, i paletti e gli assi dei sostegni. Restano invariate le quote e le regole di scivolamento usate da `sorprese.js`.

Sul tubo il metallo nudo e la vernice ora si incontrano lungo due bordi consumati. Le cinque staffe di zinco lasciano libera la zona su cui passa la lamina. Da vicino si vedono la rondella scura e la testa esagonale sui due lati. Le curve alle estremità rientrano nella neve anche in discesa.

Sul box le tre lastre sono spesse 24 mm e hanno bordi smussati. Nei due giunti si vede il fondo in gomma. Le 27 viti occupano veri fori svasati nel polietilene. I filetti arrotondati arrivano a filo del piano, con profilo scuro di raccordo sotto e montanti arretrati.

## Riscontri

Con pendenza longitudinale del 34% e trasversale del 6%, prima il punto più alto delle parti rigide superava il piano di 15,46 mm sul box e 25,84 mm sul tubo. Ora lo scarto è inferiore a 0,001 mm su un piano inclinato. Il riferimento del tubo è il suo asse. La neve di raccordo alle estremità ha un suo profilo.

`node prove/parco-misure.mjs` controlla 2.904 contatti sui tre livelli e quattro terreni. Sul fondo ondulato dello studio, al livello vicino, lo scarto massimo misurato tra quota teorica e superficie di scorrimento è 0,86 mm per il box e 0,51 mm per il tubo. Sul livello lontano sale rispettivamente a 12,79 e 10,65 mm per la minore suddivisione della superficie.

| Modello | Triangoli vicino | Medio | Lontano |
| --- | ---: | ---: | ---: |
| Box | 14.376 → 13.976 | 2.220 → 2.152 | 484 → 464 |
| Tubo | 11.892 → 11.888 | 2.640 → 2.196 | 540 → 440 |

Nessuna nuova trama o chiamata di disegno. Le discontinuità di materiale e normali aggiungono 15 vertici al box vicino e 270 al tubo vicino. I due livelli più lontani usano meno vertici di prima.

## Confronto

Con la copia precedente servita sulla porta indicata, dalla copia nuova eseguire `PORTA=5420 node prove/parco-studio.mjs prove/uscite/parco-prima`. Ripetere sul server della copia nuova variando la cartella di uscita. Si usa il banco di `prove/oggetti.html`, con quattro angoli per pezzo. `GRADO=1` e `GRADO=0` selezionano gli altri livelli.

Controllati anche i volumi con rasterizzazione software senza trame. Su Pixel verificare la nitidezza dei giunti in movimento, la transizione dei livelli entrando nel parco e il tempo di preparazione dei due modelli vicini. Le misure sono stime di costruzione, senza rilievi meccanici degli ostacoli reali.
