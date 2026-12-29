# Uccelli nuovi

Fabio ha chiesto più uccelli e più specie. Primo gruppo: corvo imperiale, gipeto, pernice bianca d'inverno, cincia dal ciuffo. Secondo gruppo dopo il voto: gallo forcello, picchio nero, nocciolaia, civetta capogrosso.

## Dove sta il lavoro
- `strumenti/uccelli.py` e `uccelli_specie.py`: fanno le forme e dipingono le penne. `python strumenti/uccelli.py [specie]`.
- `src/uccelli-specie.js`: numeri di ogni specie. `src/uccelli-volo.js`: il corpo che vola, cammina, becca e stringe il ramo. `src/uccelli-appigli.js`: i rami e le cime degli alberi veri. `src/uccelli.js`: la vita.
- `src/animali-disegno.js` disegna anche loro: chi ha `finito` nel file salta i ritocchi fatti per cervi e aquila, che restano com'erano.

## Come vivono
- **Corvo**: una coppia per zona, attorno ai rifugi. In volo si rincorrono e ogni tanto uno si rovescia sulla schiena. Si posa in cima agli alberi o cammina sulla neve vicino al rifugio.
- **Gipeto**: uno solo in tutta la montagna. Plana, qualche volta porta un osso e lo lascia cadere sulle rocce.
- **Pernice**: gruppi da tre a cinque, sopra il bosco. Sta ferma e si fida del bianco, poi parte tutta insieme a circa dieci metri e si riposa più in là. In bufera e di notte sta nella buca.
- **Cincia**: da due a quattro, sui rami veri delle conifere, in voli corti.
- In bufera e di notte stanno tutti fermi. Versi: quelli della chat audio (`src/uccelli-versi.js`), pochi e al momento giusto. Il becco si apre finché dura il verso.
- Colpi: `mira` e `colpito` hanno la stessa forma di quelli degli animali, ma le armi non li chiamano ancora.

## Prove
- `node prove/uccelli-vita.mjs`: boschi veri, senza grafica. Zampe sull'appoggio, nessuno sotto terra, nei tronchi o nelle chiome, partenza davanti a chi scia, riparo in bufera. `SEME=7` cambia il caso.
- `prove/uccelli-foto.mjs`: nello studio, forme e foglio delle misure. `prove/spigolo-uccelli.mjs`: in partita, sui Mac, col costo.
