# Porte, cancelletto e fotocellule

A oggetti: in `src/porte-gara.js` ho rifinito il modello e i quattro rinforzi della stampa, mantenendo l'area della tipografia, la fascia chiara, il marchio inventato, le tinte, le fascette, le pieghe e il vento. In `src/archi.js` ho collegato `src/cronometro-gara.js` solo al cancelletto, alle bacchette e alle fotocellule.

A urti: il telaio mantiene i due perni a ±395 mm. Il peso di ciascun lembo si arresta nella guaina corrispondente e l'attacco del piede destro segue il suo palo. Sono rimasti gli stessi urti, la molla, il colpo di frusta, gli sganci e il calcolo dei passaggi.

## Intervento

- Il telo arriva alle guaine con un risvolto sopra e sotto. Ciascun angolo ha una pezza triangolare con cucitura diagonale. Le guaine hanno i labbri ripiegati e il solco delle fascette. La molla avvolge un perno con boccole sagomate alle estremità. Anche il modello lontano entra nella neve, prima si fermava a 20 cm dalla base.
- Il cancelletto di partenza ha ora i supporti dell'asse, spie in rilievo, viti e una guarnizione. Il punto di rotazione segue la stessa quota del terreno usata per l'asta. Ciascun terminale arancione è arrotondato e ha una banda rifrangente. Le punte a riposo distano 11 mm.
- Ho completato i treppiedi delle fotocellule con tre piedini sulla neve, guide telescopiche, fermi, testa orientabile e slitta. Le due lenti da vicino hanno profili e colori diversi, con ghiera e guarnizione. Il cavo scende nella neve. Le cifre del cronometro, l'animazione delle aste e la logica della gara sono quelle della base.

## Costi e verifiche

Triangoli per modello misurati con il Banco reale. Ogni cella indica prima → dopo.

| Pezzo | Lontano | Medio | Vicino |
|---|---:|---:|---:|
| Porta | 72 → 72 | 700 → 684 | 7.400 → 7.480 |
| Cancelletto fisso | 364 → 364 | 638 → 638 | 1.360 → 2.704 |
| Una fotocellula | 90 → 90 | 184 → 184 | 578 → 1.540 |
| Una bacchetta | 20 → 20 | 44 → 44 | 76 → 264 |

Le aste in gara usano sempre la geometria vicina e vengono nascoste oltre la soglia già prevista di 70 m. Le altre minuterie aggiunte sono solo sul livello vicino. Le porte restano in una sola maglia per livello con gli stessi limiti di istanze. Recuperati triangoli riducendo le suddivisioni del cumulo, mantenendo la sagoma irregolare e i grumi. Nessuna nuova texture, richiesta di rete o elaborazione a ogni fotogramma. I quattro archi completi di prova restano sotto 65.536 vertici ciascuno.

- `node prove/gara-misure.mjs` superato. Controlla geometrie, ingombri, colori della fascia, pesi ai lembi, vento e conteggi. Nove attraversamenti a 4, 12 e 20 m/s colpiscono il lato sinistro, il centro e il lato destro. Ogni volta c'è un solo evento d'urto, i pali si piegano e tornano a riposo. Su tre pendenze la rotazione completa delle due aste si chiude con le punte separate e nessun vertice nei volumi di controllo del sensore e dei paletti. Verificati i due versi delle fotocellule e gli archi con traliccio e gonfiabili.
- `node prove/urti.mjs`, `node --check prove/gara-studio.mjs` e `git diff --check` superati.

## Foto e gioco

Con `PORTA=5420` e `CHROME` configurati, usare lo stesso script del ramo nuovo contro i server della base e della versione aggiornata, uno alla volta.

```sh
node prove/gara-studio.mjs prove/uscite/gara-prima
node prove/gara-studio.mjs prove/uscite/gara-dopo
```

Per limitare le riprese aggiungere `porta`, `partenza` o `arrivo` dopo la cartella. Sono 13 viste, tra cui il telo, la base, la guaina, i due colori, la piega sei fotogrammi dopo il colpo, la partenza aperta e chiusa, la fotocellula e il treppiede. Le inquadrature di pista e lontana forzano i livelli medio e basso per osservare la sagoma.

Da verificare con WebGL sulla pista e su Pixel il passaggio fra i tre livelli, la leggibilità del telo in corsa, le ombre sullo snodo e l'impatto sul tempo per fotogramma. Per urti, sgancio e conteggio in partita eseguire anche `PORTA=5420 node prove/gara-pali.mjs`. Le prove Node usano volumi semplificati per gli ingombri e misurano il costo in triangoli.
