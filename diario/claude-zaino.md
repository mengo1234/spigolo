# Zaino di chi scia: spallacci e cintura (chiesto da Fabio con una foto)

**Difetto.** «Quello a destra ha zaino e sui agganci fatti male»: spallacci come due ganci staccati dal sacco, cintura a pezzetti. Gli zaini sono due: quello dei corpi veri (i più vicini) e quello delle sagome semplici, che in qualità leggera si vedono anche da vicino. Quello della foto è il secondo.

**Corretto.**
- Corpi veri (`src/zaino-gente.js`, `src/corpi-pista.js`): cinghie cucite sulla giacca di chi lo porta, coi pesi delle sue ossa; il sacco resta rigido e prende la pendenza della schiena. Cinghie sotto la stoffa, media delle tre parti della misura: 31/33/19% → 3,6/4,3/4,6%.
- Sagome (`zaino` in `src/folla.js`): sacco appeso fra le scapole, spallacci che nascono dietro il sacco, fettuccia e cintura che ci tornano.

**Visto nello studio (Mac, giro 52605328309, prima e dopo):** i ganci staccati c'erano sullo zaino `lampo`, ora arrivano al sacco. La cintura che esce da dietro il sacco è stata vista nel giro 52615711247.
**Visto in partita (Mac, dal menu, leggera, giro 52622483448):** lo stesso snowboarder blu e arancio della foto, con spallacci, sacco e fettuccia interi. A media finezza la fettuccia affondava nel fianco (tre tratti): ora nove. Non visto in partita: Ultra, la lite, le cadute con lo zaino.

**Prove Node dopo l'unione con main:** folla-corta, figurante-pista, corpi-buttati, protetti-urti, zaino-gente-misure (tre parti).

**Resta.** Cucire uno zaino costa 0,1–1,9 s in tutto, a pezzetti: da guardare se si sente. `src/persone.js`: chi sta al rifugio usa ancora lo zaino rigido, possibile stesso difetto.

**Ramo.** Le foto dei giri sopra vengono da `claude/spigolo-zaino`, che partiva dalla consegna. Per main c'è `claude/spigolo-zaini`: gli stessi pezzi rifatti da main, senza i lavori della consegna che main non ha ancora. La correzione della tavola invisibile resta nella consegna; qui c'è solo la sua prova, che su main fallisce apposta finché la correzione non arriva.
