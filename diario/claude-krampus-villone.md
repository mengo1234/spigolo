# Il villone del re dei Krampus

- `src/krampus-villone.js`: maso di sassi, tronchi, assi, lamiere e porte vecchie, con addosso il lusso rubato: portone intagliato rosso e oro, due colonne di marmo spaiate (una su tre gomme), lampadario di cristallo sotto il portico, tappeto rosso su una scala di pallet, ringhiera mezza di marmo e mezza di sci e catene, vasca coi piedini piena di brace, due statue da giardino con le corna legate, ritratto e specchio, cupola d'oro storta su una vecchia cabina di funivia. Non si entra: finestre e tende sono luce dipinta, l'ombra del re sta dietro la portafinestra del balcone.
- Posto: x 198,5 z 1351,5 giro 2,66, in cima alla salita in fondo al vicolo fra «capo» e «lunga». Provato anche x 192 z 1356 giro 2,42: con questa pianta l'angolo entra nella rincorsa della Lingua; da qui ci sono 5,2 m.
- I dati stanno in `krampus-posti.js`, `VILLONE` (anche `POSTI.villone`): `guardie`, `guardieGiu`, `arrivo`, `soglia`, `interno`, `portone`, `balcone`, `trono`, `corpi`, `piano`.
- La cima è a 12,1 m apposta: con 13,3 il villaggio si vedeva da più dell'1% di piste in più (`krampus-nascosto`). Così passa da 5,7% a 6,6%.
- `prove/krampus-villone.mjs`: piede dei muri, scala a piedi, posti delle guardie, portone chiuso, urti di chi scia, distanza dalla Lingua, peso.
- Studio: viste `villone-*`; `sera: true` fa il tramonto (solo nello studio, i colori veri li dà `cielo.js`).
- Di pomeriggio il sole sta dietro la casa: la facciata è in ombra per tutto il giorno del gioco, luccicano le corna, la cupola e i fianchi.
- `src/krampus-tenda.js`: la tenda del balcone. `G.userData.tenda()` (sul gruppo del villaggio e su quello del villone) la scosta per 2,8 s, l'ombra del re passa e la tenda ricade. È un doppione piccolo davanti alla portafinestra, spento quando è fermo; si muovono solo i pezzi, nessun vertice rifatto. `tenda(0.36)` la blocca a metà per le foto.
- Le copie leggere sbriciolano i fogli a due facce coincidenti (`duefacce`): tappeto, tende, stendardo, sci e lamiere del villone sono a una faccia o pieni. Le finestre hanno il rosso sopra 0,8: sotto, `luce.js` di notte le spegne.
- Peso (`prove/krampus-villone-peso.mjs`, davanti alla facciata, col giro «prima la forma» del villaggio). Colore: 10 m 16 disegni e 143 mila triangoli, 40 m 2 e 35 mila, 90 m 2 e 9 mila. Ombra (`src/krampus-villone-ombra.js`): un disegno solo, 35 mila triangoli fino a 25 m, poi una sagoma da 2 mila, niente oltre 150 m. Prima erano 9 disegni e 79 mila.
- `prove/krampus-forme.mjs` apre un browser: si lancia solo col turno.
