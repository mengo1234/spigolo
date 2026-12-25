# Rifugi: case del paese, rifugi, terrazze, stazioni
- 25/12: comincio dalle case del paese (`casa.js`, `edile.js`, `pezzi.js`): cornici dipinte, meridiane, balconi, numeri civici, parabole, auto e vialetti. Poi vetrate e intonaci, neve a gradini, tavoli, stazioni, passata sui quattordici rifugi.
- 25/12, fatto (1) case del paese: `src/facciate.js` dipinge cornici, cantonali, fasce fra i piani, meridiane, numeri civici, cassette, contatori, parabole, persiane chiuse e avvolgibili; chi li ha lo dice `dipinta` in `case-segni.js`. Il `caso(seme, k)` di `casa.js` ignorava il secondo numero: tutte le case pescavano le stesse sorti, adesso no.
  Vialetti fino alla strada (`allaStrada`), solchi e macchine davanti ai garage (`sosta`, `Paese.sottoCasa`). `prove/scatta.mjs` fa foto veloci di case, rifugi e stazioni. Google Street View da qui è bloccato.
- 25/12, comincio le macchine: le vogliamo molto meno spigolose, cerco un modello libero e senza marchi da mettere in `src/auto.js`.
