# Forme in memoria: chi le trattiene (29 dicembre)

Giro Mac 52510159655 (`claude/spigolo-forme`, dieci minuti, tre passate): ogni forma è segnata col punto dove nasce, finché non viene buttata.
**Limite del giro**: la scheda grafica risulta persa in tutte e tre le passate (il conto di three.js si ferma a circa 2400 dal quinto minuto). I nomi valgono, i totali no.

| Chi | Quante in più | Stato |
|---|---|---|
| `src/anticipo.js`: rimandava alla scheda forme già buttate | circa 500 | già corretto su main (0f05414f, chat mezzi); il 2516→4644 era misurato prima |
| Caschi, occhiali e visiere degli sciatori: `CorpiPista.libera` buttava solo i berretti | circa 330 in dieci minuti, senza tetto | corretto qui |
| `src/sci-lasciati.js`: due bastoni nuovi per ogni paio piantato | 14-16 | corretto qui: una forma per modello |
| Neve, case, sentieri, cumuli, gente delle feste | crescono visitando posti nuovi | riserve o cose in scena, non toccate |

Prova: `node prove/corpi-buttati.mjs` cuce e butta due volte le stesse 24 persone. Codice vecchio: 224 forme rimaste, poi 408. Codice nuovo: 40 e 40, solo riserve condivise.
Non ancora misurato in partita dopo la correzione.

Visto e non toccato: `capoGente` in `src/corpi-pista.js` ripiega su `F.corporatura`, che in `sarto` non esiste; si romperebbe con uno sciatore senza `stoffa`.

## Dopo la correzione
- **PC, Ultra, gioco intero** (misura della chat fluido-45, main 1f6efaca, tre giri negli stessi quattro posti): alla festa 2604, 2707, 2771; alla stazione 2135, 2662, 2665. Il conto quasi si ferma; nessuna forma che non si possa più buttare.
- **Mac, giro 52525689495: confronto non valido.** Il codice di prima (f1c03a86) ha perso la scheda grafica in tutte e tre le passate, dal terzo minuto circa; quello corretto è stato interrotto dal tempo massimo a metà. Un calo in dieci minuti sui Mac quindi non è misurato.
- Cresce la memoria JavaScript (festa 2282, 2535, 2763 MB): la cerca fluido-45.
- **Riaperta e richiusa lo stesso giorno**: con `scostaDavanti` la riserva degli zaini in `src/corpi-pista.js` salvava `undefined` (mancava `, q` in fondo), e ogni sciatore con lo zaino ne cuciva uno nuovo che restava. L'ha trovata `prove/corpi-buttati.mjs`: 42 forme poi 52; ora 40 e 40. Chi tocca `src/corpi-pista.js` la lanci.
