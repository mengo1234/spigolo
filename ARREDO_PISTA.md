# Arredo di pista: come sono fatte le cose

Archi, porte, cartelli, reti, macchine, snowpark, monete: tutto quello che sta sulle piste e non è un impianto o un edificio.

## I pezzi

| Modulo | Che cosa fa |
|---|---|
| `src/sostanze.js` | **Un materiale solo** per tutto: 16 sostanze (vernice, alluminio, zincato, legno, gomma, tela, PVC, corda, neve, rifrangente…) in `public/attrezzi/sostanze.webp`, una tela comune per le stampe (`tipografia()`), usura, brina, neve sulle facce in alto, tela che si muove col vento. `ARREDO` ha i numeri dei livelli di qualità |
| `src/banco.js` | Il banco da officina: tubi, torniti, lastre smussate, carene, griglie, bulloni, cuciture, cumuli di neve; lo stesso disegno esce in tre dettagli (`grado` 2, 1, 0) |
| `src/scorta.js` | Chi si vede e con che dettaglio: pezzi unici montati a fette avvicinandosi, serie in istanze, ostacoli tondi (`urto(x, z)`) |
| `src/archi.js` | Archi gonfiabili con soffiante, tiranti e zavorre, tralicci delle discese, casetta di partenza, tabellone dei tempi, podio, materassi, transenne |
| `src/porte-gara.js` | Porte snodate: palo, cerniera, telo che si piega e torna su |
| `src/recinti.js` | Reti a maglia vera, corde lente, bandierine |
| `src/cartelli.js` | Bolli, frecce, bivi, avvisi, insegne di legno, cartina, tabellone luminoso, striscioni |
| `src/macchine.js`, `src/arredo-pista.js` | Cannoni a ventola e a lancia, gatto, motoslitta, akja, slittini, rastrelliere, cestini, panchine, webcam, e dove stanno |
| `src/parco-neve.js` | Trampolini, box, tubo, porta dello snowpark. Forma e fisica leggono la stessa funzione (`profiloSalto`, `profiloBox`) |
| `src/monete.js` | Monete d'oro e vetro d'ambra; quando le prendi scoppiano di colore e suonano una nota che sale con la fila |
| `src/premi.js` | Cubo di ghiaccio col pacchetto, stella alpina, pupazzo, telaio e maniche delle Folate |

## Aggiungere un oggetto

`function* mio(B, …) { B.con('#b8281c', 'vernice', 0.3).tubo([[0, 0, 0], [0, 2, 0]], 0.03); … yield }`, poi `scorta(scena).modello('mio', mio)` e `.metti({ x, z, y, giro })`, oppure `scorta.unico({…, fa, piedi })`. Un `yield` ogni pochi millisecondi di lavoro. Gli ostacoli sono cerchi nelle coordinate dell'oggetto: vanno dove l'oggetto tocca terra.

## Livelli di qualità

Tutti i numeri sono in `ARREDO` (`src/sostanze.js`): distanze a cui cambia il dettaglio, distanza a cui le cose piccole spariscono, millisecondi per fotogramma spesi a montare. Per i telefoni lenti si abbassano quelle.

## Prove

- `node prove/arredo.mjs`: partenze ad almeno 62 m dagli arrivi degli impianti, passaggio libero sotto gli archi, gambe che fermano, nessun ostacolo senza oggetto, niente oggetti staccati dalla neve, trampolini uguali alla fisica, spazio sulla tela delle stampe, triangoli per modello.
- `node prove/oggetti.mjs foto cartella nomi`: ogni oggetto nel mondo a 2, 8 e 40 m. `node prove/oggetti.mjs banco file.jpg modulo:nome "giro,distanza,altezza,mira"`: un oggetto solo in studio.
- Prima e dopo: `prove/fogli/`.

## Giri di foto e correzioni

**Primo giro** (2, 8 e 40 m, ogni oggetto):

- Cannoni, gatto e motoslitta sembravano fatti di scatole: carene continue scolpite dalle sezioni, ruote gommate con mozzi e bulloni, tubi idraulici, molle, feritoie, neve appoggiata sopra.
- Centro delle monete e sfere con macchie nere: normali sbagliate ai poli delle griglie, corrette nel banco.
- Cumuli di neve scuri al piede dei pali: facce rovesciate.
- La fresa del gatto finiva con due dischi rossi: fiancate vere e motori idraulici.
- Stampe finite fuori dalla tela comune (scritte mancanti): impaccatore nuovo, che riempie i buchi, e zone più piccole per cartina e tabellone.
- Piste senza numero con sigle inventate: ora hanno solo le frecce verso valle.

**Secondo giro**:

- La motoslitta aveva il muso a punta, da razzo: muso largo con la griglia, fari, prese d'aria, molle e doppi triangoli.
- Il retro del gatto era una parete rossa vuota: griglia del radiatore, sportelli, fanali, strisce d'ingombro, fari da lavoro.
- La scritta sull'arco di partenza non si leggeva a 40 m: una riga sola, più alta.
- L'akja mancava in cima agli impianti: il posto accanto alla motoslitta era troppo ripido, ora ne prova sei.
- Il fascio delle stelle era un tubo: è un chiarore che sfuma ai lati e quando ci sei accanto.
- L'alone sotto le monete era un disco pieno: più morbido. La plastica del tubo nello snowpark ha preso colore e una riga d'acciaio consumata in cima.
- Arrivando di colpo in un posto nuovo tutto si costruiva in un fotogramma solo (57 ms): ora si parte dal più vicino, con un tetto per fotogramma.

## Quanto costa

`prove/costi.mjs`, salti continui da un impianto all'altro, scheda video finta (SwiftShader), prima → dopo. I millisecondi valgono solo per il confronto: sul telefono vero questi numeri non sono ancora stati presi.

| | prima | dopo |
|---|---|---|
| triangoli in vista (media) | 753 mila | 921 mila |
| chiamate di disegno (media) | 391 | 391 |
| `disegna` (media) | 19,4 ms | 22,2 ms |
| costruire e scegliere l'arredo | – | 4,2 ms, al massimo 9 |

Da scaricare in più: 458 KB di trame e 52 KB di codice compresso.
