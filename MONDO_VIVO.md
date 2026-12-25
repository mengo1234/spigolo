# Mondo vivo: regole comuni

Racines diventa un gioco a mondo aperto, come i grandi giochi d'azione ma sugli sci: incontri, armi, animali, carabinieri, stanchezza, storia. Chi impara a sciare continua ad avere la Scuola, che resta com'è.

## Dove vale
- Solo nel mondo aperto (`S.giro`), mai nella Scuola, nel giro senza fotocamera (`S.demo`), nei primi passi (`S.passi`) e in gara (`gare.attiva`, `gare.griglia`).
- Il telefono sta lontano: tutto si comanda col corpo, mai toccando lo schermo. Poco testo, figure grandi.
- Ogni sistema sta nei suoi file. In `main.js`, `avventura.js`, `giochi.js`, `index.html` solo agganci di una riga.

## Fatti (`import { vivo } from './vivo.js'`, `vivo.manda(tipo, dati)`, `vivo.su(tipo, f)`)
| fatto | dati | chi lo manda |
|---|---|---|
| `sparo` | `{ x, y, z, dx, dy, dz, da: 'tu' o 'carabiniere' }` | armi |
| `colpito` | `{ chi: 'gente', 'animale', 'carabiniere' o 'tu', rif, x, y, z, vx, vz, come: 'sparo', 'palla' o 'scontro', giu }` | armi, incontri |
| `paura` | `{ x, z, r, perche }` | armi, animali |
| `reato` | `{ tipo: 'sparo', 'ferito', 'animale' o 'rissa', x, z, gravita: 1..3 }` | armi, incontri |
| `ricercato` | `{ stelle: 0..5 }` | carabinieri |
| `arresto` | `{ multa }` | carabinieri |
| `incontro` | `{ tipo, chi, scelta, esito }` | incontri |
| `rifugio` | `{ nome, dentro }` | rifugio |
| `acquisto`, `consuma` | `{ id, prezzo }` | rifugio, zaino |
| `energia` | `{ quanta: 0..1, livello: 'piena', 'media', 'bassa' o 'finita' }` (solo ai cambi di livello) | stanchezza |
| `fine` | `{ come: 'lupi' }` | finale |
| `missione` | `{ id, stato: 'parte', 'passo', 'fatta' o 'persa' }` | storia |

## Una scena per volta
`vivo.occupa(nome, peso)` prima di prendersi schermo, voce o camera; `vivo.lascia(nome)` alla fine. Pesi: incontro 1, rifugio 2, missione 2, arresto 3, finale 4.

## Memoria (in `io`, salvata con `memoria`)
`io.monete` c'è già: si paga con quelle. Nuovi: `io.vita = { energia, zaino: { id: quanti } }`, `io.trama` (missioni; `io.storia` è già lo storico delle discese, non toccarlo), `io.sangue` (acceso; interruttore nel menu).

## Misura
- Scorre sangue, ma i bambini e i gruppi della scuola di sci non si possono mirare né colpire: se si spara, escono di scena. Nessuna tortura, nessuno smembramento.
- Niente stemmi, marchi o persone vere. I carabinieri si capiscono dalla divisa blu con la banda rossa.
- Nessun vicolo cieco: senza monete, senza forze o in arresto si riparte sempre, da un rifugio, con la guida che dice dove andare.
- Il quadro resta entro i 60 al secondo del Pixel 10 Pro XL: poche animazioni vicine, il resto semplificato, niente memoria nuova a ogni quadro.
