# Lo schermo pulito

Scritte, tasti e icone coprivano un terzo dello schermo del telefono, metà quando usciva un messaggio. Foto prima e dopo: `prove/fogli/schermo-pulito.jpg`.

| Sciando | prima | adesso |
|---|---|---|
| telefono in piedi | 33,6% | 12% |
| telefono di traverso | 33,9% | 12,4% |
| computer 1280×800 | 18,5% | 5,8% |

- `src/pulito.css` si carica per ultimo e comanda le misure. Tre casi: telefono in mano (`.leva[data-leva=tocco]`), computer (`.leva:not([data-leva=tocco])`), corpo davanti alla fotocamera (senza `.leva`: si legge da tre metri, resta più grande).
- Sul telefono nel mondo aperto la X e il menu non ci sono più: si tocca la cartina rotonda, e lì c’è «Esci». Nella Scuola la X resta, piccola, perché non c’è cartina.
- `src/pulito.js`: «parla» si vede solo con qualcuno vicino, «mira» con qualcosa in mano, lo zaino se non è vuoto. Chi aggiunge un tasto lo faccia comparire solo quando serve.
- I tasti non scendono sotto 44 punti. Le frasi stanno in alto, mai sopra chi scia.
- Il contatore dei fotogrammi sul telefono parte ridotto a un numerino: un tocco lo riapre.

## Il passo dei fotogrammi

`src/ritmo.js` disegna una parte intera dei fotogrammi dello schermo. Prima si scartava tutto sotto i 10 ms e un monitor da 100 Hz andava a scatti. Sul computer senza fotocamera, con la grafica al massimo e la scheda che riposa, si sale fino a 165 al secondo; se si affatica si torna giù e si aspetta sempre di più prima di riprovare.

Prove: `prove/schermo-pulito.mjs` (superficie coperta), `prove/schermo-momenti.mjs` (foto degli altri momenti e «Esci»), `prove/ritmo.mjs` (a tavolino).

Non provato: telefono vero, e computer con una scheda grafica vera (qui si disegna col processore).
