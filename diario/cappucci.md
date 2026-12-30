# Cappucci (29 dicembre 2026)

- Giù: calcolati in Blender sul nostro corpo, quattro stoffe (guscio, piumino, felpa, giaccone). Partono già piegati a sacco: lasciati cadere da alzati si accartocciano.
- Su: tre forme per stoffa (testa nuda, berretto, casco). Dietro scendono dritti dalla nuca alla cucitura. I capelli si tagliano alla distanza vera della stoffa.
- Le mani tengono l'orlo (massimo 3,1 cm di distanza) e la stoffa segue le dita.
- Col vento forte del posto e con la neve si copre un po' di gente, non tutta insieme. Mai i bambini, mai al chiuso.
- `prove/cappucci-giacca.mjs` era rossa su main: ora è verde coi limiti di prima (punte a 97,7 mm su 100, sagoma 9,1 su 10).
- Foto: su Linux con `strumenti/giro-nuvola.sh cappucci linux:giu="bash prove/spigolo-cappucci.sh giu"`. Istruzioni della simulazione in `strumenti/gente/cappuccio/LEGGIMI.md`.

- 30 dicembre: la stoffa era rovesciata (il diritto stava dentro): da lì le ombre strappate. Raddrizzata, e la prova adesso lo controlla. Alzato si chiude attorno al colletto con la cima tonda; giù non ha più ali né cornetti; mentre sale le punte vanno dritte, senza strappi, e i ricci non bucano. Cordino con occhiello e fermacorda, fodera di un altro tono.
- In paese quasi nessuno si copriva, perché chi segue un copione era escluso. Adesso con neve e vento si coprono anche loro: solo adulti, a mani libere, fuori dalle scenette.
- Visto nello studio: giù, su, gesto. Visto in partita (Linux, qualità alta): giù col sole, su con la neve posata sopra. Prova: `bash prove/spigolo-cappucci.sh gioco`.
- Triangoli: 7862 da vicino (erano 7616), 536 a media distanza (504).

- Chi ha gli sci in spalla se lo tira su con la mano libera. Visto in partita sotto la neve: 8 persone coperte dopo un minuto e mezzo, nessun bambino.
- Difetto visto in partita: macchie scure sul cappuccio alzato. Al vento fodera e fuori ondeggiavano in versi opposti e la fodera passava attraverso: ora si muovono insieme (`src/orli.js`). Rivisto in partita sotto la neve (Linux, alta, 77fa25f9): macchie sparite.

## Millisecondi (30 dicembre, PC di Fabio, studio 1920×1080, otto persone vicine col cappuccio, senza MISURA=1: valgono solo le differenze)
- Rispetto a nessun cappuccio, due passaggi: giù +4,4 e +3,2 ms, su +1,3 e +2,0 ms in tutto. Il cappuccio di prima non è stato misurato: i triangoli in più sono il 3%.
- Giacca simulata, oltre al cappuccio giù: +3,7 e +4,4 ms per otto persone, mezzo millisecondo a testa. Troppo.

## Giacca simulata: non è qui
- Sta sul ramo `claude/spigolo-giacca-simulata` (38c8ed35), vista in partita. Torna quando costa meno: per esempio solo ai più vicini, sfumando con la distanza, e meno letture per vertice.

## Resta
- Difetto piccolo, visto in partita: col cappuccio su, a qualcuno spunta qualche punta di capelli alla nuca, sotto la cucitura.
- Felpa e giaccone sono pronti ma nessun vestito li usa ancora.
- Gli escursionisti dei sentieri possono avere insieme cappuccio e zaino: da guardare. Tutti gli altri mai.
- Millisecondi sul PC: `node prove/cappucci-studio.mjs costo dopo uomo donna piumino` (senza cappuccio, giù, su).
- Prove già rosse su main, non di questo pezzo: `mondo-abiti-moto`, `mondo-dorso-43`, `mondo-fianchi-guscio`, `mondo-fodera-vicina`, `mondo-maniche-famiglia`, `mondo-orlo-giacche-vicine`, `mondo-vestiti-personale`; `gente-viva paese` con SEC=40 segna «strappi» (lì il riparo è finto).
