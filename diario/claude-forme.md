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
