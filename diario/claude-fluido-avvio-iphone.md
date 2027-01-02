# L'attesa su iPhone in «Preparo Racines» (2 gennaio 2027)

Ramo `claude/fluido-avvio-iphone`, base `main-yrl1j3` (4e1d6973b).

## La causa

Su iPhone i programmi della scheda grafica si preparano cinque alla volta, in una fila sola (`src/avvio-iphone.js`). Entrando in montagna i primi della fila erano quelli della gente: sono i più pesanti, e il commento diceva «non li aspetta nessuno». Invece li aspettava tutto il caricamento, che stava dietro; e dopo il primo si infilavano di nuovo fra un gruppo e l'altro. Lo schermo andava a 60 al secondo e non succedeva niente.

## Cosa cambia

- `src/avvio-iphone.js`: due corsie, sempre un gruppo solo sulla scheda. `subito(fa)`: finché dura, chi non è urgente sta fermo; riparte da solo, anche se il caricamento sbaglia.
- `src/scena.js`, `arreda`: su iPhone la montagna e chi gioca sono urgenti, la gente comincia subito dopo. Stessi programmi, stessa qualità. Sugli altri computer l'ordine resta quello di prima.

## Misure

iPhone simulato (Mac di GitHub, `prove/iphone-nuvola.txt`: `qui` e `qui-prima`, cioè lo stesso ramo con l'ordine vecchio). I secondi del simulatore non sono quelli di un telefono vero: vale il confronto.

Giro 53289900135: TABELLA

## Non visto e difetti

- Un iPhone vero.
- La gente compare qualche secondo dopo l'ingresso invece che insieme: nel simulatore ancora dietro al sipario.
- Restano 432 pezzi da preparare prima di entrare, anche lontani. Si potrebbero preparare prima quelli vicini: da decidere, perché i lontani comparirebbero dopo.
- Nel simulatore la scheda cade una volta prima della montagna, sia prima sia dopo questa modifica; il gioco riparte da solo.

Prove: `prove/avvio-iphone.mjs` (nuova parte: la montagna passa davanti, la gente riparte), `prove/iphone-servi.mjs` racconta attese e lavori lunghi.
