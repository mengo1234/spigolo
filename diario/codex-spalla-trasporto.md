# Dal terreno alla spalla

Base di confronto 558b348 (main 5336d15 con gli attacchi integrati). In `src/presa-sci.js` la mano destra solleva gli sci all'esterno, il gomito accompagna il carico verso il fianco e la pronazione si distribuisce lungo la salita. Prima il gomito cambiava lato rispetto alla retta spalla-polso, invertendo la rotazione dell'omero. Si conserva il vincolo alle dita e il limite di piega del polso. Il bordo scende sulla spalla fra puntale e talloniera. La posizione longitudinale tiene conto della larghezza e della sporgenza della leva sugli sci da salita.

La modifica usa le stesse ossa e le stesse traiettorie nei due sensi, senza memoria temporale. Non aggiunge filtri sui comandi né sul corpo letto dalla fotocamera. Nessun cambio alla fisica di discesa, al tempo dello stacco, alle collisioni del mondo o alla telecamera.

## Prove

`node prove/spalla-trasporto.mjs` esegue stacco e riaggancio su 120 intervalli ciascuno, 60 in uscita dalla cabina e 90 durante il passo. Con `MISURA=1` si può usare lo stesso script sulla versione precedente.

| Massimo fra due campioni dello stacco | Prima | Dopo |
| --- | ---: | ---: |
| Clavicola | 13,88° | 5,84° |
| Omero | 159,29° | 9,95° |
| Avambraccio | 47,84° | 9,18° |
| Gomito | 104,30 mm | 53,82 mm |
| Polso | 75,46 mm | 74,06 mm |
| Rotazione mano | 12,71° | 9,61° |

Sui dieci sci montati con gli attacchi aperti, a fine sollevamento, distanza fra i vertici della tuta e le facce degli sci da 1,06 a 7,37 mm, nessuna intersezione di triangoli nella zona della spalla. Due colorazioni di tuta, che condividono la geometria. Su Cresta, nel passo, il distacco dalla sezione nominale scende da 74,3–74,7 a 2,2–2,7 mm. La misura con le ossa non include le pieghe fini dello shader. Lo scarto della presa dalla posizione nominale è inferiore a 0,01 mm da u=0,67 al trasporto completo e fino allo stesso istante nel verso inverso.

`node prove/presa-sci.mjs` e `node prove/freni-appaiati.mjs` passano. A 60 Hz la rotazione della mano per fotogramma scende da 18,74° a 14,20° in salita e da 21,98° a 16,64° in discesa. Il centro degli sci percorre un arco più largo e veloce quando la mano li ribalta, fino a 172 e 201 mm per fotogramma contro 131 e 154 mm. Da verificare sul Pixel in rallentamento e in vista laterale, soprattutto alla deposizione e all'uscita dall'ovovia.

`PORTA=5420 CHROME=… node prove/presa-bastoni-studio.mjs cartella piegato solleva spalla afferra` riprende le pose sul server della versione scelta.

## Limite da coordinare

A Claude: nel passaggio fra lo sgancio e la presa, lo sci sinistro attraversa ancora lo scarpone destro. Nella copia di prova ho preparato `prove/uscite/piede-rientro.patch` fuori dal codice distribuito. Il piede destro rientra verso il sinistro tenendo la suola alzata sino a u=0,68. Simulando la modifica in memoria su Cresta, 21 campioni da u=0,325 a 0,658 senza intersezioni fra le facce degli sci e quelle degli scarponi. `src/stacco.js` resta libero per il lavoro in corso. Ripetere le verifiche di scarponi, ginocchia e braccia prima di integrare la nuova traiettoria.
