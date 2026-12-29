# Ghetta vicina della sciatrice 43

Ramo codex/mondo-ghetta-vicina da da295061 con origin/main 01fb7b9e. Incarico e CANTIERE gestiti dal coordinatore. Confrontato 1732c20d, che modifica fibbie, suole e scarponi del giocatore. La 43 usa calzaturaPista e la geometria della gente. I file del giocatore restano intatti.

## Diagnosi e raccordo

Nei JPG dopo del Mac 52424513993, retro 90, retro 135 e diritta a 2 m, due parti scure affiorano sul bordo posteriore sopra gli scarponi. La prova geometrica riproduce uno scafo più arretrato della tela. In taglioCalzoni di src/sartoria.js il restringimento in profondità del 18% coinvolgeva anche il tallone. Un solo richiamo a src/ghetta-vicina.js nella chiusura esistente sotto 152 mm, oltre all'import. Il restringimento scende gradualmente fino all'1% sul retro tra z -25 e -80 mm. Invariati davanti, larghezza, pesi e triangoli. Preservare il richiamo quando si riuniscono ginocchio e giacca. Nessuna modifica alle loro funzioni o agli shader. Il taglio vicino è comune anche agli altri calzoni che passano dalla sartoria.

## Riproduzione Node 24

- node prove/mondo-ghetta-vicina.mjs --prima sostituisce in memoria soltanto la formula della chiusura con quella di da295061. Scafo oltre la tela in tutti i 12 casi, fino a 9,22 mm.
- node prove/mondo-ghetta-vicina.mjs verifica i due lati con curva 0 e ±0,7, con e senza angolazione del bacino dopo 30 passi a 60 Hz. Zero raggi con scafo oltre la tela. Margine minimo 1,92 mm nel riferimento della tibia. Griglia posteriore ogni millimetro, |x| 60–170 e y 80–152 mm nelle zone coperte da entrambe le superfici. Figurante 43, seme guardaroba 304, sciatrice e scala di pista. Si confrontano i triangoli della tela e della scarpa deformati con le matrici delle ossa.
- Passano anche mondo-taglio, mondo-anatomia, mondo-cosce-moto e mondo-cosce. Nella prova cosce il fondo resta largo 145 mm e il rapporto massimo di stiramento dell'orlo passa da 1,794 a 1,801, entro 1,85.

## Verifica ancora necessaria

La misura locale precede le correzioni GPU e non certifica la visibilità o il colore dei punti nei JPG. Non copre tutto il moto, altri corpi o scarponi morbidi. Sul Mac ripetere a posa bloccata turchese-corpo-taglio-retro-90, retro-135, lato-45 e turchese-corpo-12-diritta-2m. Controllare il tallone in flessione e il passaggio al dettaglio successivo. Nessun browser, workflow, build o voto locale.
