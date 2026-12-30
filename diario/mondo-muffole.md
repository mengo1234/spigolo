# Muffole vicine con bastoncino

Copia codex/mondo-muffole da 0eae5bc4 con origin/main 01fb7b9e già incluso.
Novita, PR e sovrapposizioni controllate prima del lavoro e prima della consegna.
Nelle foto 52432982516 della 43 a -55° e +55° il dorso appare quasi piano e i
bordi squadrati. Nel frontale a 2 m il pollice resta molto diritto contro il manico.

In src/guanti-sagome.js cambiano solo i cinque campioni esterni delle quattro
sezioni centrali della muffola vicina con presa e la curva finale del pollice
corto. Le sezioni si allargano dal polso e si stringono prima sul mignolo.
I due rilievi hanno raggi e avanzamenti diversi. Il pollice si piega verso la
chiusura. Identici aggancio, appoggi interni, anelli iniziali del pollice,
posa, livelli lontani, mani libere e guanto della fila. Nessuna griglia, richiesta
o materiale aggiunto. Per mano col manicotto restano 127 vertici e 164 triangoli
da vicino. Costo temporale non misurato.

## Node 24

- node prove/guanti-sagome.mjs prima e dopo, 182 prese, 429 movimenti,
  206896 facce e zero inversioni. Massimi invariati di contatto 1,501 mm,
  pollice 1,820 mm, errore punta sotto 0,0001 mm. Nella variante intermedia
  il bordo finale invertiva una faccia. Spostati i rilievi dell'ultima sezione
  verso i lati, minimo prodotto delle normali 0,104 contro 0,070 della base.
- node prove/mondo-nocche-leggere.mjs e variante --base superate. 15 maglie,
  435 pose, 28536 facce. La variante usa il suo riferimento storico 6a9b2a08.
- node prove/mondo-muffole.mjs confronta direttamente 0eae5bc4 con git show.
  Verifica chiusura, simmetria della muffola, due lati, tre quote del polso,
  una o due aste, appoggi invariati e livello intermedio identico. A presa
  singola centrata, larghezze in mm 62, 81, 88, 81, 74, 64. Minimo dislivello
  radiale delle due imbottiture rispetto al centro sulla sezione 3 da 2 a 5 mm.
  Angolo fra gli ultimi due tratti del pollice da 40,0 a 53,5 gradi.

Da confrontare sul Mac con gli stessi scatti presa-43--55, presa-43-55 e
leggera-43-2. Controllare il passaggio dal manicotto al dorso, le nocche dal
lato in ombra e il pollice attorno alla manopola. Rimane una muffola a volume
unico per le quattro dita. Nessuna ripresa locale, build o workflow.
