# Pollice e tessuti del guanto di pista

Ramo `codex/mondo-pollice-guanto`, prima `31238c815a5fda5a7473d2d5631eabdb8aec3207`. Main 01fb7b9e compreso. Controllati novita.sh, PR, sovrapposizioni, CANTIERE e rami recenti di Claude. Unico file di gioco modificato `src/guanti-sagome.js`. Nessun intervento su pose, attacchi, aste o presaSagoma.

Nel confronto Mac 52445417062 la muffola vicina della 43 aveva il pollice poco distinto e una superficie quasi uniforme. Sul terzo anello del pollice corto ho esteso e allargato l’imbottitura verso l’unghia, lasciando fermi lato interno, base e punta. Il dorso della muffola usa la risposta del tessuto opaco già presente nel materiale della folla. La seconda tinta del guanto copre la superficie interna del palmo e arriva sul risvolto delle dita. Il pollice usa la finitura satinata. Restano le nocche di Pascal, con dita raccolte. Nessun nuovo vertice o triangolo. Nessun cambio ai modelli lontani o alla mano articolata della fila.

## Prove Node 24, una alla volta

- `node prove/mondo-pollice-guanto.mjs` confronta il modulo su disco con git show 31238c81. 131 pose in cinque maglie, 165 campioni intermedi su 15 passaggi, 11880 facce dei pollici interpolate senza inversioni. Concordano le cuciture, gli indici e le UV. Posizioni e delta identici fuori dai campioni esterni del pollice, compresi attacchi, punte e manici. Spostamento massimo 3,580 mm. Nei quadri senza presa la mano libera ricostruita resta entro 0,001 mm dalla base.
- `node prove/guanti-sagome.mjs` supera i controlli di appoggio e orientamento. Zero inversioni. Scarti massimi di contatto 1,501 mm e pollice 1,820 mm, come nel diario di Pascal. Scarto alla punta del bastone sotto 0,0001 mm. Margine minimo del manicotto 7,478 mm.
- `node prove/mondo-muffole.mjs` supera i controlli su entrambi i lati, tre quote, manico singolo e doppio. Larghezze invariate.
- `node prove/mondo-nocche-leggere.mjs` supera 435 pose in 15 maglie, 28536 facce. I confronti storici mondo-nocche-leggere --base e mondo-muffola-frontale presuppongono le vecchie zone colore identiche. Per questo intervento la prova nuova controlla esplicitamente le sole differenze previste di tinta e finitura.

## Verifica indipendente da fare

Riprendere leggera-43-2 e presa-43 a ±55° contro 31238c81, in luce e ombra, poi la spinta in movimento. Controllare se il rinforzo delle dita rimane leggibile senza formare una banda troppo scura e se il pollice mantiene continuità con il palmo. In caduta la mano aperta condivide i colori della maglia iniziale. Verificare anche il cambio di dettaglio. Le prove locali controllano gli attributi, non l’aspetto renderizzato. Nessun browser, workflow o voto.
