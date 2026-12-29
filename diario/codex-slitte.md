# Slitte in legno dei rifugi

Base di confronto `f407b67`, ramo `codex/slitte-3d`.

A rifugi: in `src/edile.js` la vecchia funzione `slitta` delega il modello a `src/slitta-legno.js`. In `src/rifugi-veri.js` ho corretto le sole quattro pose con problemi misurati. Nessun ritocco a terrazze, muri, urti, giocatore o persone.

La slitta usa le proporzioni dell’arredo con l’avantreno rastremato, i cinque listelli, la fune rossa e la ferramenta dello slittino in movimento di `src/macchine.js`. Il banco di quel veicolo usa altri materiali e un altro sistema di coordinate per gli appoggi. L’arredo usa le maglie e le trame della baita, incluse le venature che seguono la piega del pattino. La lamina in acciaio da 4,5 mm prosegue fino al naso. Le gambe inclinate entrano in due traverse sotto la seduta. Alle staffe e alle viti si aggiungono un timone tondo, due anelli di traino e piccoli accumuli. Fune, neve e ombre di contatto seguono la posizione.

## Appoggi

Ho misurato i vertici più bassi, compreso lo scarto di 47,62 mm fra origine e coda nella vecchia posa verticale. Valori positivi sopra il terreno, negativi dentro. Ho ripetuto i raggi sulla vecchia geometria e sulle vecchie posizioni della base di confronto.

| Luogo | Prima, mm | Dopo, mm | Intervento |
|---|---:|---:|---|
| Kalcheralm, Saxnerhütte, Jaufenalm, Flecknerhütte | +47,62 | 0 | Coda tagliata a 0,12 di pendenza e rotazione rigida |
| Waldhütte | 0 | 0 | Slitta orizzontale, ora entrambe le lamine corrono sul piano |
| Midls Kostn | +47,62 | 0 | Arretrata da z 8,75 a 8,58 per lasciare libero il basamento del fungo riscaldante |
| Enzianhütte | +32,22 … +47,62 | 0 | Avanzata da z 0,10 a 0,30 oltre un cumulo che invadeva la nuova seduta |
| Wasserfaller Alm | +411,91 … +418,55 | −1,43 … +0,30 | Origine da 0,57 a 0,203 m, pendenze locali −0,015 e −0,008 |
| Panorama-Hütte | −84,76 … −70,53 | −0,29 … −0,10 | Origine da 0,05 a 0,1714 m, pendenze locali −0,03312 e +0,0108 |

`node prove/slitte.mjs` controlla su Node 24 normali, aree, quattro strati di materiale, ingombri, gruppi, trasformazioni, colori successivi e numero di triangoli. Con `--solo-forma` si ferma qui. La verifica completa intercetta le chiamate delle baite, toglie la sola slitta per lanciare i raggi contro il resto del fabbricato e cerca intersezioni fra triangoli con gli arredi. Controlla 34 punti per ogni slitta verticale e 8 per quella in piano. La fascia più bassa di 12 mm attorno alla quota nominale è riservata alla verifica di appoggio. `prove/slitte-terra.mjs` carica il DEM locale e le maglie di neve e del piazzale del gioco, neutralizzando il caricamento grafico. Se cambia il terreno, rifare le misure. Le case procedurali di `casa.js` usano la stessa forma ridotta, verificata isolatamente.

## Costo e riprese

Nel rifugio, 972 triangoli nel gruppo arredi e 1.128 nel gruppo particolari. Negli isolati 356 di base e 1.128 vicini. Le ombre aggiungono 4 o 6 triangoli al materiale condiviso. La versione precedente aveva 168 triangoli. Nessuna elaborazione per fotogramma, trame esterne o nuova animazione. Il lavoratore riusa le forme della fune, degli anelli e della neve. Misure in piano 442 × 326 × 1.143 mm. In piedi 442 × 1.085 × 450 mm.

Dal ramo aggiornato usare il medesimo script contro i due server, uno alla volta.

```sh
PORTA=5420 CHROME=/percorso/chrome node prove/slitte-studio.mjs prove/uscite/slitte-prima kalcher kalcher-fune wald wald-zoccolo wasser panorama
PORTA=5420 CHROME=/percorso/chrome node prove/slitte-studio.mjs prove/uscite/slitte-dopo kalcher kalcher-fune wald wald-zoccolo wasser panorama
```

Altre viste disponibili sono `kalcher-piede`, `wald-seduta`, `enzian`, `midls`, `saxner`, `jaufen`, `fleckner`. Lo studio mostra i veri edifici e usa due piani tangenti per simulare il terreno misurato. Le foto WebGL e il controllo sul Pixel restano al coordinatore. Da verificare soprattutto la leggibilità delle lamine a luce radente, la scomparsa della fune a distanza e il costo degli isolati. La fune resta in posa statica.
