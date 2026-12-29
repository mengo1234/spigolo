# Gente a media distanza (10–60 m)

**Perché si vedeva male.** Oltre pochi metri il gioco non mostrava la stessa persona più piccola, ma un'altra figura: giacca con i colori divisi in un altro modo, calzoni senza tagli, scarponi di un altro colore, posa più accovacciata, viso povero, bastoni a trattini. Oltre i 40 m conta soprattutto quanti punti dello schermo restano: a 1080p una persona è alta 278 punti a 8 m, 148 a 15, 89 a 25, 56 a 40, 37 a 60.

**Fatto** (`src/gente-media.js`). Una figura intermedia ricavata dal corpo e dai vestiti veri di ognuno, ridotta in tre finezze (circa 4500, 1800 e 650 triangoli) e disegnata per tutti in un colpo solo più uno per le ombre. Caselle fisse: 160 persone, la memoria non cresce. Posa ricalcolata più di rado per chi è piccolo, con le ossa interpolate a ogni quadro. Le distanze seguono lo zoom della cinepresa. In Ultra il corpo vero entra a 26 m invece che a 40.

**Corretto guardando il disegno fatto in Node.** Sci e bastoni si riducono uno per volta e si copiano: insieme si univano fra loro in grandi triangoli. Casco, lente e cappuccio si riducono a parte: il casco lontano non si buca più.

**Numeri in Node.** Posa circa 50–75 µs a persona a regime, scrittura delle ossa 1,8 µs, cucitura 0,35–1,5 s a persona a pezzetti.

**Non ancora.** Code, seggiole, cabine e gente ferma delle stazioni usano ancora la figura vecchia.
