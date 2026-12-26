# Barbe in luce radente

A persone: in `src/capelli.js` e `src/filamenti.js` ho rifinito le barbe lunghe e piene del primo piano. In `src/persone-corpo.js` ho limitato la modifica del materiale al gruppo di tinte 10–14, barba e baffi.

Prima, due radici adiacenti potevano produrre una ciocca di 17 mm e una oltre i 50 mm sulla guancia di Toni. Il passaggio fra basetta, mandibola e mento ora segue una curva continua. Sui peli corti bastano meno segmenti. I triangoli così recuperati permettono un maggior numero di radici e punte più sottili. Al centro i baffi si sollevano e divergono, alle estremità piegano in basso. Gli agganci alla mandibola, le espressioni del viso e le sagome lontane sono quelli precedenti.

Quando più peli ricadono nello stesso pixel, la variazione della tinta segue il fascio. Nei riflessi più chiari si attenua il picco di luminosità mantenendo il colore. La copertura ai bordi e alle estremità si attenua con la grana della barba. Nessuna nuova texture o chiamata di disegno.

## Verifiche Node

`node prove/barbe-luce.mjs` cerca il triangolo della testa più vicino a ogni radice prima della deformazione del viso. Le misure di partenza sono quelle di c4d89ba.

| Misura | Toni prima | Toni dopo | Sepp prima | Sepp dopo |
|---|---:|---:|---:|---:|
| Radici sulle guance | 1.141 | 1.631 | 1.266 | 1.398 |
| Distanza massima fra radice e pelle | 0,79 mm | 0,38 mm | 0,80 mm | 0,36 mm |
| Larghezza massima alla punta | 0,28 mm | 0,15 mm | 0,16 mm | 0,15 mm |
| Triangoli della sola barba | 24.920 | 25.696 | 18.466 | 17.300 |

La prova controlla anche che i baffi non attraversino il centro della bocca e che il filtro interessi soltanto il gruppo della barba. Passano `node prove/ciocche-dialoghi.mjs` con massimo 34.960 triangoli su 36.000, `node prove/capelli-vicini.mjs` e `node prove/chioma-lunga.mjs`. Le variazioni del sorriso e della mandibola restano misurate in `ciocche-dialoghi`.

## Riprese

Avviare `PORTA=5420 node prove/barbe-luce-studio.mjs prove/uscite/barbe` sui due rami con lo stesso Chrome. Il copione usa la scena di dialogo in Ultra e produce `fronte.jpg` e `controluce.jpg`. Confrontare guancia, profilo e apertura della bocca di entrambi gli attori. Sul Pixel va controllata in particolare la stabilità delle punte bianche mentre la testa gira.
