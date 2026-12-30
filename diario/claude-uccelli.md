# Uccelli nuovi

Fabio ha chiesto più uccelli e più specie. Primo gruppo: corvo imperiale, gipeto, pernice bianca d'inverno, cincia dal ciuffo. Secondo gruppo: gallo forcello, picchio nero, nocciolaia, civetta capogrosso; fatto anche quello.

## Dove sta il lavoro
- `strumenti/uccelli.py` e `uccelli_specie.py`: fanno le forme e dipingono le penne. `python strumenti/uccelli.py [specie]`.
- `src/uccelli-specie.js`: numeri di ogni specie. `src/uccelli-volo.js`: il corpo che vola, cammina, becca e stringe il ramo. `src/uccelli-appigli.js`: i rami e le cime degli alberi veri. `src/uccelli.js`: la vita.
- `src/animali-disegno.js` disegna anche loro: chi ha `finito` nel file salta i ritocchi fatti per cervi e aquila, che restano com'erano.
- La neve del posto si attaccava alle piume e ci metteva macchie bianche: ora il materiale degli uccelli sta fuori da quell'effetto (`insieme` in `src/luce.js`).

- `src/uccelli-bosco.js`: la vita del secondo gruppo.

## Come vivono
- **Corvo**: una coppia per zona, attorno ai rifugi. In volo si rincorrono e ogni tanto uno si rovescia sulla schiena. Si posa in cima agli alberi o cammina sulla neve vicino al rifugio.
- **Gipeto**: uno solo in tutta la montagna. Plana, qualche volta porta un osso e lo lascia cadere sulle rocce.
- **Pernice**: gruppi da tre a cinque, sopra il bosco. Sta ferma e si fida del bianco, poi parte tutta insieme a circa dieci metri e si riposa più in là. In bufera e di notte sta nella buca.
- **Cincia**: da due a quattro, sui rami veri delle conifere, in voli corti.
- **Gallo forcello**: da uno a tre al margine alto del bosco. Mangia fuori all'alba e verso sera; il resto del tempo sta in una buca sotto la neve e ne esplode fuori a circa sei metri da te.
- **Picchio nero**: uno per zona, sul fusto vero degli alberi, con la coda che fa da terzo piede. Sale a balzi, scava, tambura; se ti avvicini gira dietro al tronco e poi vola via dritto. A onde non va: lo dicono le fonti.
- **Nocciolaia**: una o due. Vola a onde da una cima all'altra e scende a scavare i pinoli nascosti.
- **Civetta capogrosso**: solo col buio, su un ramo vicino al fusto. Gira la testa, chiama, cambia posto in silenzio.
- In bufera e di notte stanno tutti fermi, tranne la civetta. Versi: quelli della chat audio (`src/uccelli-versi.js`), pochi e al momento giusto. Il becco si apre finché dura il verso.
- Colpi: le armi li vedono (`src/armi.js` chiama `mira`). Chi è colpito porta la ferita di `animali-ferite.js` e cade fino a terra: ci pensa `colpito` di `uccelli.js`, e `animali.js` lascia fare a lui. Prima di questa riga restavano appesi in aria.

## Dopo i voti della regia (corvo 6,5, gipeto e pernice 7,5, cincia 8)
- Piume staccate: fra 80 e 170 linguette per uccello su petto, collo, dorso, ala chiusa e calzoni. Gola del corvo e collo del gipeto più arruffati.
- Il rilievo delle penne sta nell'alfa della trama. L'alfa non buca niente: serve solo alla luce.
- Corvo: nero opaco, blu e viola solo di taglio, becco più grosso e lucido, sei dita aperte, coda a cuneo.
- Gipeto: calzoni più larghi, coda a rombo più lunga. Pernice: zampe più piene e ombre fredde fra le piume.
- In volo le punte delle remiganti hanno un osso loro (`orecchioS` e `orecchioD`, che agli uccelli non servivano): si piegano in su quando l'ala spinge. Zampe più raccolte.
- Sbagli fatti: una graffa di troppo nello shader rendeva gli uccelli invisibili e lo studio diceva lo stesso "0 errori". Ora lì un errore di shader ferma la prova.
- `node prove/uccelli-foto.mjs cartella vicino corvoImperiale`: i dettagli da vicino e la battuta.

## Secondo giro di voti
- Gipeto, pernice, cincia, nocciolaia e civetta: 8. Forcello 7: ora ha la coda a lira aperta anche da posato (`chiudeCoda` in `src/uccelli-specie.js`), il bianco sotto la coda, il blu sul collo e il sopracciglio rosso in rilievo.
- Corvo più nero: pigmento dimezzato e riflessi larghi quasi tolti.
- Una nocciolaia scendendo entrava in una chioma: ora la curva d'arrivo si controlla ogni 30 cm, su tutta la sua larghezza.
- Nelle foto da un metro chi sta su un ramo sembra sospeso: il gioco toglie i rami a meno di 1,8 metri dall'occhio (`src/davanti.js`). I ritratti si fanno da 2,8 metri con lo zoom.
- Troppo pesanti alla prima misura sul PC: sedici schierati a 3-9 metri costavano 9-11 ms di disegno. I gusci del pelo disegnavano tutta la maglia, quattordici volte per ognuno dei quattro più vicini, ma il pelo sta solo sulle zampe. Ora si disegnano solo quei triangoli (`soloPelo` in `src/animali-disegno.js`): foto identiche punto per punto. Chi è alle spalle di chi guarda non muove le ossa. Lo stesso vale ora per aquila, gracchio e mammiferi.
- Misura sul PC di Fabio, Ultra, 1280 × 800, prima e dopo alternati nella stessa corsa (30 dicembre). Caso peggiore, sedici schierati a 3-9 metri di cui otto nell'inquadratura: disegno da 9,25 a 2,05 ms. Caso normale, le pernici vere a dodici metri: sotto il rumore della misura (fra -2,4 e +1,9 ms). Conti: 0,35 ms con dieci uccelli accesi, 0,5 con quindici. Il caso peggiore resta sopra 1 ms, ma nel gioco non capita.
- Da vedere ancora in partita: il picchio posato sul tronco. La prova non trova un punto libero da cui fotografarlo (`occhio` in `prove/spigolo-uccelli.mjs`). Visto nello studio, e in volo in partita.
- Costo: `node strumenti/turno-pc.mjs uccelli --minuti 5 -- node prove/uccelli-costo.mjs`, sedici uccelli schierati, con e senza, alternati.

## Prove
- `node prove/uccelli-vita.mjs`: boschi veri, senza grafica. Zampe sull'appoggio, nessuno sotto terra, nei tronchi o nelle chiome, partenza davanti a chi scia, riparo in bufera. `SEME=7` cambia il caso.
- `prove/uccelli-foto.mjs`: nello studio, forme e foglio delle misure. `prove/spigolo-uccelli.mjs`: in partita, sui Mac, col costo.
