# Scarponi del giocatore e scarponi esposti

La base prima delle modifiche è `23e9121`. Incorporato anche il successivo aggiornamento di `origin/main` a `7f8bb48`. Verificati i rami Claude ancora aperti. Conservati i modelli, gli snodi, le livree, le scritte, i segni d'uso e la flessione preesistenti.

## Modelli

- Le cinque scarpe da sci hanno leve con finestra passante, spalle piegate, presa scanalata e perno allineato al movimento di apertura. Linguetta, bordo del puntale, nervature e fascia superiore con fibbia seguono il guscio.
- Sui cinque scarponi da tavola i passalacci hanno un foro vero. I lacci si scavalcano con altezze diverse. La rotella ha cavi e boccole. Soffietti, pattina, risvolto cucito alla base della linguetta e imbottitura dell'orlo coprono i raccordi prima visibili.
- `src/scarponi.js`, `src/sagome-scarponi.js` e `src/fibbie-scarponi.js` compongono sempre una sola maglia per scarpa con due ossa. Il rilievo colora i vertici in fase di costruzione. Nessuna nuova trama o modifica allo shader. Al livello lontano restano le sagome leggere.
- La ghetta del pantalone, prima visibile anche sulle scarpe vuote, resta con il giocatore. La scarpa esposta riusa gli attributi, le deformazioni e una porzione degli indici. Le pieghe della ghetta lasciano fisse le sezioni che toccano il pantalone.

A persone: in `src/attrezzi-gente.js` solo `geometriaPaio` chiede il modello senza pantalone. Nessuna modifica al movimento della folla.

A oggetti: in `src/attrezzatura.js` e `src/vetrina.js` la forma esposta si seleziona con l'ultimo parametro di `Scarpa.forma`. In `strumenti/scarponi-posati.mjs` la riduzione per i supporti minuti riguarda solo il modello statico. Rigenerato `public/attrezzi/scarponi-posati.bin`.

## Misure

Triangoli massimi per scarpone indossato con livelli vicino, medio e lontano.

| Sport | Prima | Adesso |
| --- | --- | --- |
| Sci | 25 912 / 13 064 / 5 874 | 28 090 / 13 506 / 5 874 |
| Tavola | 22 726 / 10 958 / 4 682 | 27 934 / 13 220 / 4 682 |

- `node prove/scarponi-giocatore.mjs` controlla 60 combinazioni fra forme, lati e livelli, le aperture con raggi, la quota della suola entro 0,35 mm, l'apertura dei ganci conservata cambiando forma, le coppie esposte e la separazione della ghetta. La scarpa vuota risparmia 640, 480 o 224 triangoli.
- `node prove/attacchi-sci.mjs` verifica 92 appoggi con scarto massimo 0,417 mm. `node prove/attacco-tavola.mjs` copre 105 combinazioni, 7 560 campioni in movimento e 45 gambali piegati senza attraversamenti.
- `node prove/gambe-tavola.mjs` verifica 10 612 gambe e 390 prese. Controlli anche con `node prove/orlo-atleta.mjs` e `node prove/scarponi-design.mjs`.
- Il vecchio generatore con il modello iniziale superava i 350 000 byte e alcune normali non superavano i controlli dopo la quantizzazione. Il nuovo paio statico ha 13 758 triangoli e pesa 343 292 byte contro i 336 212 del vecchio file. Le soglie su ingombro, normale, verso, appoggio, errore e dimensione sono conservate. Rigenerare con `node strumenti/scarponi-posati.mjs`, verificare con `node strumenti/scarponi-posati.mjs --check`.

## Confronti ripetibili

Prima a sinistra e dopo a destra in [sci](../prove/fogli/codex-giocatore-scarponi-sci.jpg), [tavola](../prove/fogli/codex-giocatore-scarponi-tavola.jpg) e [livello medio](../prove/fogli/codex-giocatore-scarponi-medio.jpg). I fogli sono proiezioni CPU delle geometrie, con luce indicativa e senza scritte trasparenti. Il rasterizzatore condiviso in `prove/proiezione-studio.mjs` riproduce la vista `snodo` di `prove/spina-chiosco-studio.mjs` con zero pixel diversi.

Da una copia che contiene lo studio, indicare con SCARPONI il file della copia precedente. Ripetere senza SCARPONI per il nuovo e con LIVELLO=1 per il medio.

```sh
CPU=1 SCARPONI=/percorso/prima/src/scarponi.js node prove/scarponi-giocatore-studio.mjs prove/uscite/stivali-prima s-cresta ganci occhietti m-duna rotella
CPU=1 node prove/scarponi-giocatore-studio.mjs prove/uscite/stivali-dopo s-cresta ganci occhietti m-duna rotella
PORTA=5420 LIVELLO=0 node prove/scarponi-giocatore-studio.mjs prove/uscite/stivali-gl ganci occhietti s-cresta m-duna scarpetta rotella m-gomma s-brace aperto collo
```

Per WebGL usare il server della versione interessata. Restano da verificare la luce sulle leve in moto e le stampe nel gioco. Sul Pixel controllare il primo cambio materiale in negozio e il costo del livello medio con la tavola ai piedi.
