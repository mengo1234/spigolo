# Giro 63 – costo CPU della festa Ultra

Base `01fb7b9e`, ramo `codex/festa63`. Nel profilo Node su 64 persone, `Corpo.quadro` e `Posa.avanti` risultavano fra le funzioni più costose. Il primo passaggio sullo scheletro preparava anche polsi, dita e viso prima che braccia e gambe fossero nella posizione finale. Il secondo ripercorreva anche il tronco appena calcolato.

A Windows: in `src/movimenti.js` righe 10, 32–44, 132–135 e 150 cambia solo la scelta delle catene in `Corpo.quadro`. Restano invariati i gesti, gli abiti, i materiali e gli accessori, comprese le prese. Se in futuro una mano o un piede in questo punto usano una presa parziale, includere nella prima visita anche la catena fino al giunto di arrivo.

A Claude: in `src/persone-ossa.js` righe 37 e 39, `Posa.avanti(da, ordine)` accetta un ordine opzionale. Le chiamate con zero o un argomento continuano a calcolare l'intera sequenza a partire da `da`. Nessun cambiamento ai dati dello scheletro o alle formule.

La prima visita percorre i 10 giunti dai quali si risolvono mani e piedi. La seconda riprende tutti i 56 giunti che cambiano o mancavano, compresi occhi, labbra, polsi, 30 falangi e punte delle scarpe. Le sei ossa già definitive conservano i risultati. In totale 66 trasformazioni al posto di 124, senza salto di fotogrammi o riduzione di dettaglio. Le due liste derivano dalla parentela reale e sono condivise, calcolate una volta. Caduta e rialzata continuano a usare due visite complete perché possono modificare il bacino.

## Prove

- `node prove/catene-festa63.mjs` confronta tutte le posizioni, le rotazioni locali e globali, gli spostamenti facciali e la riga della texture delle ossa a ogni fotogramma. Nel caso ottimizzato la prova azzera con NaN i risultati del fotogramma precedente prima della prima visita parziale. Nessuna lettura di un giunto non aggiornato. 6.720 fotogrammi identici byte per byte su quattro corporature con tempi irregolari, inclusi ballo, brindisi, pasto, vassoio, caduta e rialzata. Di questi 5.702 usano le visite parziali e 1.018 il percorso integrale.
- `FESTA63=1 node prove/cpu-festa.mjs` esegue 2.400 fotogrammi a 30 Hz per versione, blocchi di 50 alternando AB e BA. 26 vicini e 38 medi, tutte le matrici identiche a fine di ciascun blocco. Negli ultimi 24 blocchi la mediana del tempo CPU per fotogramma è passata da 3,24 a 2,79 ms e la media da 3,93 a 3,69 ms. Il carico della macchina condivisa è variabile. Una prova preliminare di 1.800 fotogrammi con solo 200 di riscaldamento dava mediane di 2,65 e 2,80 ms. Rimane da verificare il guadagno su hardware reale.
- Per la stessa scena nel gioco con Vite, `(await import('/src/movimenti.js')).MOTO_FESTA.prima63 = true` forza le due visite complete. Ripetere il tratto con `false`, il valore normale. Controllare i tempi CPU della folla e del fotogramma su 890M e Pixel. La misura Node esclude il disegno e la GPU.
- Passano anche `node prove/appoggi-ballo.mjs`, `node prove/passi-ballo.mjs` e `node prove/raccordo-folla58.mjs`. Queste prove coprono appoggi, salti, frequenze variabili, oggetti e rientro nel campo della camera.

## Verifica supplementare del sorso

A Windows: nella sola scena simulata di `prove/sorso-festa.mjs`, aggiunto il gestore inattivo di riparo come in `folla58-copione.js`. Senza questa predisposizione il test su main si interrompeva alla chiamata di `riparo.pensa`. Nessun cambio a gesto, bicchiere o soglie.

Con `DETTAGLIO=1 node prove/sorso-festa.mjs` il primo gruppo di misure sulla presa con ansa ora si completa. Resta un errore effettivo a 20 Hz. Nel caso del vino tenuto a sinistra il bordo arriva a 0,548 mm dal labbro, ma durante il consumo c'è un massimo di 10,544 mm rispetto al limite di 10 mm. Risultati identici eseguendo anche i sorgenti di `movimenti.js` e `persone-ossa.js` di `01fb7b9e` nel medesimo test. Il controllo si ferma qui e non certifica le fasi successive.
