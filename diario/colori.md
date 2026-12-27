# I colori dell'interfaccia sono quelli della tuta

Chi scia e i tasti sono dello stesso mondo: arancione della giacca (`#f08a12`), ardesia dei pantaloni (`#27354a`), blu notte delle spalle (`#17222f`), bianco del filo.

- **Variabili** in `src/spigolo.css` e `src/stile.css`: `--brace` arancione pieno, `--stoffa` arancione scuro per icone e numeri sul bianco, `--notte` per testi e fondi.
- **Blocchi**: tinte in `strumenti/blocchi.py`, che riscrive `src/blocchi.css` (`python3 -I strumenti/blocchi.py src/blocchi.css`). Non toccare a mano il foglio.
- **Scritte scolpite**: le tavolozze sono in `strumenti/scolpito.py` e nel carattere. Sull'arancione si usa `--f-tuta`, tutta scura: il bianco lì si legge male.
- **Restano com'erano** perché dicono qualcosa: rosso (pericolo, no), verde (bene, sì), oro (monete, medaglie), blu, rosso e nero delle piste (`--blu`, `--rossa`, `--nera`). `--blu` non si usa più per le icone.

La cartina e la pausa si vedono anche se si aprono mentre qualcuno parla: prima restavano invisibili sotto il dialogo (`src/dialogo.css`).
