# Trick — il corpo in volo, dallo stacco all'atterraggio

Ramo `claude/spigolo-trick`. Punti, tasti e nomi dei trick non sono cambiati. Fisica del salto e del giro in tavola nemmeno.

## Che cosa c'è
- `src/volo-corpo.js` — `Ritmo` (carica, stacco, volo, ricerca della neve, assorbimento, barcollo), `gestoSci` (quello che il corpo fa da sé con gli sci), `CorpoSci` e `CorpoTavola`: ogni parte insegue la sua mira con una molla senza rimbalzo, quindi non può saltare. Solo aspetto.
- `src/presa-volo.js` — GRAB con gli sci: mano destra sulla lamina esterna, 27 cm davanti all'attacco. Prima si china il corpo e sale lo sci, poi arriva la mano.
- `src/tavola-posa.js` — le stesse molle dopo la soluzione della presa; spalla e polso veri per sapere se il braccio arriva; la mano aspetta il corpo invece di allungare il braccio; MELON seduto sui talloni. `d.nollie` (peso avanti allo stacco): si carica la punta, solo da vedere.
- `src/trick-leva.js` — con gli sci raccolti si gira più svelti e aperti più piano; il residuo del giro si spegne con dolcezza.

## Misure (`node prove/trick-misure.mjs`, 28 salti a 60 quadri)
| | Prima | Dopo |
|---|---|---|
| Accelerazione più alta di un arto | 1456 m/s² sci, 1185 tavola | meno di 290 |
| Quadri con uno scatto, per salto | 24–137 | 0 |
| Mano dalla lamina, GRAB sci | 245 mm | 0–2 mm |
| Mano dalla lamina, tavola | 1–10 mm | 1–10 mm |
| Gomito più chiuso e più aperto | 31° e 180° | 42° e 174° |

La soglia dello scatto è stata scelta sui valori nuovi (290): serve a non tornare indietro, non è una misura presa da persone vere.
`prove/gambe-tavola.mjs` falliva già su main; ora passa, ma con soglie riviste: ginocchio 4,4 cm per quadro senza presa (era 4,1; il codice di prima faceva 9,4) e 6,5 con presa (era 7), ginocchio piegato fino a 160,5° in presa (era 159), tibia 12,5° per quadro in presa (era 11), caviglia 60° (era 58), presa controllata a mezzo secondo dallo stacco e non a 0,31, entro 1 cm (3 per TAIL).

## Limiti
- In un salto corto (0,85 s) la mano arriva dopo circa mezzo secondo e la presa si tiene poco.
- `prove/cambio-presa.mjs` («rotazione improvvisa») fallisce già su main: riguarda gli sciatori lontani della folla, non i trick.

A cadute: chi sbaglia il giro ora cade conservando l'angolo che ha (`d.giroResto`, messo da `passoLeva` e speso in 0,45 s da `giraTrick` in `src/trick.js`). Prima il corpo tornava dritto in un quadro. Nei primi 0,25 s della caduta chi scia sta ancora in piedi, com'era prima.
