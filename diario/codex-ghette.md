# Fondo dei pantaloni sugli scarponi

Confronto con `e495bf6` sul ramo `codex/contatto-ghette`, aggiornato a `origin/main` `7f8bb48`. Verificati i rami Claude in arrivo. La forma della tuta, l'assetto del corpo, le caviglie e le letture della fotocamera restano quelli del giocatore.

## Problema e intervento

In piega sulla tavola il gambale segue lo spoiler, mentre la stoffa segue la tibia. Il lembo posteriore nero e il tirante dello scarpone attraversavano il pantalone. Anche in posizione neutra la sporgenza arrivava a 20,03 mm sulla tavola e a 4,45 mm sugli sci.

In `src/orlo-gambale.js` il fondo scorre verso il centro effettivo del collare e si appoggia sull'anello posteriore. La posizione del tirante viene letta dal modello e dai suoi pesi di flessione, senza attesa fra due pose. Il centro dell'orlo scorre di 11,66 mm al massimo nella posa neutra della tavola e di 22,39 mm al massimo nel giro. La variazione massima fra due fotogrammi della sequenza di curva campionata a 60 Hz è 2,29 mm sul lato sinistro. Togliendo la tavola si azzera la correzione.

A persone: in `src/giunti.js` l'aggancio del vertice è condiviso fra la tuta e la sua ombra. Solo il fondo del pantalone sfrutta lo scorrimento. Sei vettori per giocatore, senza nuove maglie, copie di vertici a ogni fotogramma, nuovi attributi o passate di disegno.

A oggetti: in `src/tavola-3d.js` si usano le due pose già calcolate. In `src/scarponi.js` la ghetta rientra sotto l'orlo e il lembo interno del rigido scende sotto lo snodo per coprire lo spazio durante il passo. Identico conteggio dei triangoli di tutte le scarpe indossate.

A oggetti: `strumenti/scarponi-posati.mjs` passa al semplificatore solo gli attributi delle parti esposte. Prima la misura di scala includeva anche i vertici della ghetta già esclusi dagli indici. `public/attrezzi/scarponi-posati.bin` rigenerato con 13 760 triangoli e 343 160 byte. Verificata anche l'identità byte per byte rigenerando con la vecchia ghetta.

## Risultati sulle geometrie in posa

Ogni livello misura 114 gambe, in 53 piani a distanza di 4 mm per 96 direzioni. I 580 032 raggi per livello coprono la zona da 20 mm sotto lo snodo fino a 188 mm sopra. Dove i tessuti si sovrappongono oltre i primi 4 cm, misuriamo quanto la ghetta e il gambale sporgono in direzione radiale. La punta della scarpa che si alza nel passo è esclusa dal confronto con il gambale. Il controllo dei vuoti include tutta la scarpa.

| Movimento | Sporgenza massima prima, mm | Raggi a vuoto prima | Sporgenza dopo, mm | Raggi a vuoto dopo |
| --- | ---: | ---: | ---: | ---: |
| Sci, diritto e piega a ±55° | 12,58 | 7 | 0 | 0 |
| Tavola regular fino a ±50° | 31,14 | 0 | 0 | 0 |
| Tavola goofy fino a ±50° | 39,94 | 0 | 0 | 0 |
| Cammino in fresca, scarponi rigidi | 13,86 | 18 | 0 | 0 |
| Cammino in fresca, scarponi morbidi | 32,11 | 0 | 0 | 0 |
| Cammino su battuta, scarponi rigidi | 19,42 | 17 | 0 | 0 |
| Cammino su battuta, scarponi morbidi | 19,47 | 0 | 0 | 0 |

Il prima è misurato al livello vicino. I tre livelli dopo hanno superato le stesse verifiche. Si tratta di campioni su tessuti asciutti, senza vento e neve accumulata. La misura verifica le direzioni indicate e non tutte le possibili pose. [Sci](../prove/fogli/codex-ghette-sci.jpg) e [tavola](../prove/fogli/codex-ghette-tavola.jpg) mostrano il prima a sinistra e il dopo a destra, con pieghe e illuminazione simulate sulla CPU. Sul Pixel controllare in particolare la luce sotto l'orlo e l'ombra in fase di sgancio. La prova verifica il codice prodotto per materiale e profondità, la compilazione WebGL resta da collaudare in gioco.

## Ripetere

`prove/ghette.mjs` carica il giocatore, i suoi abiti e l'attrezzatura effettiva. `prove/sezioni-ghette.mjs` effettua le sezioni, `prove/ghette-posa.mjs` riusa il calcolo della stoffa già in `prove/orlo-atleta.mjs`, conservando il precedente controllo sul taglio a riposo.

```sh
mkdir -p prove/uscite/ghette-pre/src
for f in giunti scarponi tavola-3d; do git show "e495bf6:src/$f.js" > "prove/uscite/ghette-pre/src/$f.js"; done
PRIMA=prove/uscite/ghette-pre node prove/ghette.mjs prove/uscite/ghette-prima
node prove/ghette.mjs prove/uscite/ghette-dopo
LIVELLO=1 node prove/ghette.mjs
LIVELLO=2 node prove/ghette.mjs
```

Per le sole misure omettere il percorso di uscita. Altre prove superate con Node su `orlo-atleta`, `scarponi-giocatore`, `attacco-tavola`, `attacchi-sci` e con `node strumenti/scarponi-posati.mjs --check`.
