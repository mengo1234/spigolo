# Il guanto sulla lamina

Base di lavoro su `3326771`, riallineata a `07d81af`. Il percorso del paio, i tempi di ogni passeggero e l'apertura delle ante rimangono invariati. Durante il passo il polso aveva una posizione assoluta, mentre gli sci oscillavano con il torace. Nel secondo posto il guanto scivolava di oltre 3 cm rispetto al paio.

A oggetti: in `src/folla.js` risolvo il braccio destro dopo la posa del torace, soltanto quando il paio è in spalla. L'ultima posa seduta ha gli sci nell'anta e conserva i vertici della panca. `src/presa-in-spalla.js` dà a camminata e scambio lo stesso punto di presa fra gli attacchi, nella scala del paio.

In `src/imbottiti.js` il pollice e le quattro dita prendono i due bordi opposti. La larghezza dipende dallo sci del passeggero. Una fascia sotto le nocche collega il palmo alle falangi. Il rinforzo aggiunge 192 triangoli alla sola mano destra da vicino. Le quattro maglie complete di pose occupano 8.251 KiB in totale.

In `src/presa-portasci.js` l'avambraccio ruota sul proprio asse, il polso segue il fianco e le dita prendono la scala degli sci mentre la persona esce dalla cabina. Prima del contatto si parte da un riferimento fisso. Interpolare ogni volta dalla rotazione dell'avambraccio faceva cambiare verso alla mano durante l'avvicinamento.

## Verifiche

- `node prove/sci-portasci.mjs` controlla 4.294 campioni della presa, a 90 Hz in entrambe le stazioni e ai livelli alta e ultra. Lo scarto dei vertici di dita e rinforzo rispetto al paio è inferiore a 0,001 mm a presa chiusa. Lo scarto misura lo scorrimento. Il contatto si controlla a parte sui triangoli reali in 316 campioni durante lo scambio, con distanza minima guanto/sci entro 0,1 mm. Non esclude tutte le compenetrazioni. Il pollice ruota fino a 8,8° fra due fotogrammi.
- `node prove/imbarco-npc.mjs`, `node prove/imbottiti.mjs` e `node prove/lineamenti-imbarco.mjs` superate. Verificati anche appoggio sulla panca e convivenza di due cabine.
- `PORTA=5420 PALMO=2 DITA=1 LIVELLO=ultra L=1000 A=710 node prove/imbarco-studio.mjs prove/uscite/dita cabina` mostra il lato interno della presa dal primo contatto al passo successivo. Senza DITA si vede il lato esterno.
- Da verificare sul Pixel il momento in cui subentra la maglia ravvicinata. I guanti lontani hanno ancora il pugno semplificato.
