# Occhielli, rotelle e fibbie

Da `5b685fb`, foto WebGL ravvicinate di Cresta, Duna e Gomma. I punti di contatto restavano luminosi, così come i centri piatti dei due avvolgicavo.

A oggetti: `src/scarponi.js`, `src/sagome-scarponi.js`, `src/fibbie-scarponi.js`, `src/ghiere-scarponi.js`, `src/ombre-scarponi.js`. I profili di gomma e la ghiera sono torniti, la vite centrale riusa la brugola cava degli attacchi. Gli occhielli hanno foro e labbro scurito, i lacci entrano nella svasatura e si ombreggiano negli incroci. La luce sul dorso della leva si distingue dalle coste e dai fianchi interni. I vertici dei tessuti prendono ombra attorno ai fissaggi. Nessun nuovo shader, materiale o passaggio di disegno. Aggiornati i colori del paio in `public/attrezzi/scarponi-posati.bin`.

`node prove/scarponi-giocatore.mjs` controlla 60 combinazioni e verifica con raggi l'apertura degli occhielli e delle leve. Massimi per la tavola 28 442, 13 652 e 4 682 triangoli, entro le soglie. Verifiche con `node strumenti/scarponi-posati.mjs --check` e `node prove/attacco-tavola.mjs`. Ripetere le viste con `CPU=1 node prove/scarponi-giocatore-studio.mjs prove/uscite/occhielli occhietti rotella ganci`. Sul Pixel verificare la luce in movimento e la leggibilità dei cavi scuri.
