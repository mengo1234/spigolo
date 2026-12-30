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

## Giacca simulata (30 dicembre)
- `src/giacca-piega.js` + `public/gente/giacca-pose.bin` (276 KB): cinque pose di Blender come differenza sulla giacca di sempre. Triangoli uguali, niente da lontano. Le mappe le fa `strumenti/gente/giacca/mappe.py`.
- Vale per busto e braccio fino al gomito. Sotto il gomito resta la manica di prima: piegata, quella simulata faceva punte.
- Non ce l'hanno: bambini, piumini, chi ha lo zaino, la gente sulle piste e i passeggeri.

## Resta
- Difetto piccolo, visto in partita: col cappuccio su, a qualcuno spunta qualche punta di capelli alla nuca, sotto la cucitura.
- Felpa e giaccone sono pronti ma nessun vestito li usa ancora.
- Gli escursionisti dei sentieri possono avere insieme cappuccio e zaino: da guardare. Tutti gli altri mai.
- Millisecondi sul PC: `node prove/cappucci-studio.mjs costo dopo uomo donna piumino` (senza cappuccio, giù, su).
- Prove già rosse su main, non di questo pezzo: `mondo-abiti-moto`, `mondo-dorso-43`, `mondo-fianchi-guscio`, `mondo-fodera-vicina`, `mondo-maniche-famiglia`, `mondo-orlo-giacche-vicine`, `mondo-vestiti-personale`; `gente-viva paese` con SEC=40 segna «strappi» (lì il riparo è finto).
