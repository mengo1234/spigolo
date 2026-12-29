# Pulegge, rulli e trasmissione delle stazioni

A impianti: in `src/meccanica.js` ho conservato gli otto raggi alleggeriti, i rapporti di trasmissione, il tempo della linea, il materiale di metallo e gomma e la singola maglia animata della stazione. Non ho cambiato traiettorie, quote, collisioni o il modo di salire a bordo. I nuovi moduli sono `src/freni-puleggia.js`, `src/cerchi-stazione.js` e `src/cinghie.js`.

Nel [tour ufficiale del comprensorio](https://www.racines-giovo.it/it/impianti-di-risalita/live/webcam.html) le viste [40 all’imbarco](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano40), [159 a monte di Rinneralm](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano159) e [177 sopra la Malga Calice](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano177) permettono di verificare le coperture e gli ingombri esterni. Sotto il soffitto di Racines-Giovo e le cupole delle seggiovie i componenti meccanici restano in parte nascosti. I dettagli interni sono stime geometriche a partire dai pezzi già presenti e dalle velocità del gioco. Non ho importato immagini, scritte o loghi.

## Interventi visibili

- La piastra superiore e i montanti delle vecchie pinze attraversavano il volume spazzato dalle razze. Il nuovo attacco arriva dal collare inferiore. Il disco passa fra i pattini con 2,5 mm di gioco minimo sui punti controllati. I distanziali interni lasciano libera la pista frenante. Raccordi, piattabande, dadi e tacche di riscontro seguono il moto della puleggia.
- Le cinghie adesso chiudono il giro in entrambe le gole. Il dorso è tangente alle ruote, segue la pendenza in rampa e si torce in curva per raccordare gli assi. La lunghezza di ciascun giro contiene un numero intero di denti. Il movimento si legge lungo tutta la cinghia, con lo stesso tempo della linea. Sul motore a terra ho raccordato l’albero alla doppia gola e appoggiato la carcassa sul basamento.
- L’albero delle gomme passa nella sede fissa delle staffe anche sulla rampa. Nelle gomme che accelerano i veicoli e nei rulli guidafune le aperture sono passanti. A distanza restano le stesse flange e i cerchi con meno facce. I denti della corona e del pignone sono rastremati, mantenendo il rapporto 84 a 12.

## Controlli

`node prove/pulegge.mjs` controlla la linea a 0, 2,3, 4,6 e 5,5 m/s, 181 fasi sul passo dei denti, il gioco dei pattini, i rapporti e il raccordo delle cinghie. A fune ferma non si divide più zero per zero. La prova verifica indici da 16 e 32 bit, valori finiti, sei distanze di disegno e il ritorno al dettaglio vicino.

La maglia conserva i vertici comuni, con colori e assi normalizzati a 16 bit. La prova assembla motrice, rotaia, venti rulli e sala macchine, escludendo edificio e parti statiche. Distanze e soglia dei 7 metri sono quelle ricevute da `sfoltisci` dopo la correzione della stazione per ingombro e qualità.

| Maglia mobile | KiB prima → dopo | Triangoli vicino | A 8 m | A 65 m |
| --- | ---: | ---: | ---: | ---: |
| Seggiovia | 11.074 → 4.083 | 55.588 → 56.604 | 55.588 → 38.966 | 40.340 → 29.920 |
| Cabinovia | 15.052 → 6.072 | 75.556 → 75.548 | 75.556 → 51.702 | 54.932 → 40.032 |

Sotto la prima soglia la seggiovia disegna l’1,8% di triangoli in più per la meccanica. La cabinovia ne disegna otto in meno. La memoria dei buffer è scesa di oltre metà. Il tempo effettivo per fotogramma, soprattutto durante l’imbarco su Pixel, rimane da misurare sul dispositivo.

Per il confronto da stazione in `prove/stazioni-studio.mjs` ho aggiunto otto inquadrature locali. Usare lo stesso script su entrambe le revisioni, un server alla volta.

```sh
PORTA=5420 node prove/stazioni-studio.mjs prove/uscite/pulegge puleggia pinze rinvio gomme rulli motore cinghie disco
```

## Controllo delle stazioni complete

La prova `node prove/facciate-impianti.mjs` sommava gli indici del dettaglio vicino a quelli di riserva per il lontano. Per Malga Calice contava 143.780 triangoli, di cui 104.316 realmente attivi da vicino. Anche la sola passata vicina superava il limite di 91.000. Ho eliminato le superfici incassate nei mozzi, le pareti delle cinghie coperte dalle flange e le suddivisioni inutili nei tubi. Le gole a V mantengono dieci meridiani e il dorso della cinghia rimane continuo. I rulli guidafune tornano ai 14 meridiani di partenza con i nuovi fori passanti.

La prova ora controlla separatamente tutti gli indici, la copertura esatta del buffer da parte dei due intervalli, i gradini di dettaglio e la passata maggiore. I limiti sono invariati. Passano Malga Calice con 90.236 triangoli su 91.000, Enzian con 14.170 su 14.500, Rinneralm con 10.262 su 10.500 e Racines-Giovo con 137.226 su 145.000. Passano anche `node prove/garitta-rinneralm.mjs` e `node prove/pulegge.mjs`. La prova `prove/meccanica.mjs` richiede Chrome e un server.
