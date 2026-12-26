# Stoffe sulla neve

A persone: in src/persone-corpo.js e src/folla.js il filato attenua il riflesso bianco e conserva una componente diffusa radente proporzionata alla luce che riceve. Una maschera delle zone dell'atlante copre busto, braccia e gambe nelle sagome di servizio e di pista. La banda catarifrangente e la stampa sulla giacca dei carabinieri restano distinte dal tessuto. Sulla banda si vedono la ribattitura e i punti ravvicinati.

A atleta: in src/atleta.js e src/tute-tessuto.js la tuta di chi gioca e del maestro non riceve più il bordo azzurro e una luce fissa dalla visuale. La stoffa ha una risposta comune con gli NPC, senza schiarite indipendenti dalla scena. La neve, i denti della zip e il tiretto restano separati. Le tinte dell'armadio e dei premi restano quelle di main.

Il modulo src/luce-stoffa.js non carica immagini e non aggiunge passate. Le prove giacche-pista e luce-stoffa controllano shader e selezione delle dodici tute, tre divise e sei abiti di figuranti. Le versioni compilate per giocatore normale e leggero, folla e corpi vicini si collegano in OpenGL ES 3 su Mesa. È da verificare la luminosità dei capi scuri nel bosco con il Pixel e la stabilità del filo in corsa.
