# L'attesa su iPhone in «Preparo Racines» (2 gennaio 2027)

Ramo `claude/fluido-avvio-iphone`, base `main-yrl1j3` (4e1d6973b).

## La causa

Su iPhone i programmi della scheda grafica si preparano cinque alla volta, in una fila sola (`src/avvio-iphone.js`). Entrando in montagna i primi della fila erano quelli della gente: sono i più pesanti, e il commento diceva «non li aspetta nessuno». Invece li aspettava tutto il caricamento, che stava dietro; e dopo il primo si infilavano di nuovo fra un gruppo e l'altro. Lo schermo andava a 60 al secondo e non succedeva niente.

## Cosa cambia

- `src/avvio-iphone.js`: due corsie, sempre un gruppo solo sulla scheda. `subito(fa)`: finché dura, chi non è urgente sta fermo; riparte da solo, anche se il caricamento sbaglia.
- `src/scena.js`, `arreda`: su iPhone la montagna e chi gioca sono urgenti, la gente comincia subito dopo. Stessi programmi, stessa qualità. Sugli altri computer l'ordine resta quello di prima.

## Misure

iPhone simulato (Mac di GitHub, `prove/iphone-nuvola.txt`: `qui` e `qui-prima`, cioè lo stesso ramo con l'ordine vecchio). I secondi del simulatore non sono quelli di un telefono vero: vale il confronto.

Secondi da «Preparo Racines» alla pista, giri 53289900135 e 53293626349:

| | prove arrivate in pista | non arrivate nel tempo della prova |
| --- | --- | --- |
| adesso | 238, 280, 431 | oltre 272 |
| prima | 404, 475 | oltre 311, oltre 331 |

Circa un terzo in meno (media 316 contro 440), ma i Mac in prestito vanno a velocità molto diverse: la prova da 431 ha anche perso la scheda una volta e ha impiegato 305 secondi per gli stessi programmi che un altro ha fatto in 116. Quello che è sicuro è l'ordine: gli urgenti aspettano 1 ms, prima stavano dietro alla gente fino a 43 secondi alla volta.

## Non visto e difetti

- Un iPhone vero.
- La gente compare qualche secondo dopo l'ingresso invece che insieme: nel simulatore in due prove su tre quando si era ancora dietro al sipario.
- Restano 432 pezzi da preparare prima di entrare, anche lontani. Si potrebbero preparare prima quelli vicini: da decidere, perché i lontani comparirebbero dopo.
- Nel simulatore la scheda cade fino a due volte durante il caricamento, con l'ordine vecchio e con quello nuovo; il gioco riparte da solo.

Prove: `prove/avvio-iphone.mjs` (nuova parte: la montagna passa davanti, la gente riparte), `prove/iphone-servi.mjs` racconta attese e lavori lunghi.

Online, unito a main-yrl1j3 (giro 53297166096): costruzione, protetti-urti, bambini-salvi, avvio-iphone, guardia, una-copia, gente-compila su Windows: verdi.
