# Imbarco, giacche e guanti da vicino

A persone: in `src/folla.js` ho agganciato il taglio ravvicinato per i soli passeggeri in movimento. Restano gli stessi corpi, le stesse pose e gli stessi indici delle mani e degli sci. L'aggancio facoltativo di `testaImbarco` riguarda solo la cabina ed è predisposto per il lavoro parallelo sui volti.

A oggetti: in `src/figuranti.js`, `src/imbarco-npc.js`, `src/portasci-npc.js` e `src/presa-portasci.js` ho mantenuto i tempi e gli incastri di imbarco, i punti di presa e le stesse matrici delle file. Gli sci vengono estratti sempre dal modello di riferimento.

## Modello effettivo

Anche in Ultra la persona che consegnava gli sci aveva una giacca di dieci lati e maniche di sei. Il corpo con ossa di `corpi-pista.js` serve per chi scia. All'imbarco il movimento è invece precalcolato in sette pose oltre a quella di partenza, con una correzione della mano destra e un passaggio preciso alla persona già seduta.

In `src/imbottiti.js` la giacca ha 24 lati, pannelli che mantengono le cuciture e le bande dell'atlante, sette camere in rilievo sui piumini, colletto sagomato, zip, tasche con tiretti e orlo che contiene i calzoni durante il passo. Le maniche hanno 14 lati, pieghe sul gomito e un asse che segue la curva. I guanti hanno manicotto, passante, chiusura, dorso, quattro dita piegate e pollice. Le tinte e la foggia seguono il guardaroba esistente. Ho controllato fronte, fianco e schiena in quattro pose con un rasterizzatore software locale per correggere le cosce che bucavano l'orlo.

La superficie leggera resta come riferimento dei movimenti. I suoi triangoli corrispondenti agli indumenti sono esclusi dal disegno vicino. Solo nella posa finale l'operaio proietta ogni vertice del nuovo capo sulla parte giusta del modello leggero e interpola le normali. La mano segue la stessa soluzione a due segmenti del portasci con un secondo intervallo di vertici aggiornato solo durante la presa.

## Caricamento e costo

- Per la cabina, Leggera mantiene il modello base. Raggio di dettaglio di 2,2 m in Media, 3,8 m in Alta, 5,2 m in Ultra, con margine di uscita di 58 cm. Si preparano i modelli 3 m prima e si condividono fra le cabine consecutive. Nessuna chiamata di disegno in più per il passeggero.
- I quattro corpi vicini completi, prima del lavoro sui volti, passano rispettivamente da 1.604, 1.778, 1.662 e 1.636 triangoli a 6.968, 7.142, 6.466 e 6.440. Le nuove superfici vestite contano 5.336 o 5.896 triangoli. Sono 5.372 KiB per attributi, indici e pose dei quattro modelli. La cifra esclude copie dinamiche per la presa, memoria del motore e della GPU.
- Per le seggiovie `src/fila-imbottita.js` sposta una sola fila vicina su una seconda maglia istanziata entro 3,8 m in Alta e 5,6 m in Ultra. Si mantengono gli stessi materiali, ombre, attributi e ritardi individuali. Tutte le altre file e i profili Media e Leggera rimangono sulla geometria leggera. La fila completa costa 12.916 triangoli a Blosegg, 19.366 a Malga Calice, 26.772 a Saxner e 39.672 a Enzian.
- Il gioco prepara solo il modello di base all'avvio. Se il browser perde il worker durante il lavoro aggiuntivo, resta visibile la persona leggera. Gli stampi già caricati sono condivisi per variante o per tipo di fila e nastro.

## Verifiche

```sh
node prove/imbottiti.mjs
node prove/imbarco-npc.mjs
node prove/sci-portasci.mjs
```

- Il primo controlla gli indici, i vertici di riferimento e le normali di tutte le pose, la sostituzione delle superfici, il costo, il passaggio al sedile e le file. Scarto massimo dei nuovi vertici del vestito da un triangolo del modello seduto sotto 0,1 micrometri. Il controllo riguarda le posizioni dei vertici, non la coincidenza di ogni frammento di texture.
- La prova dell'imbarco originale resta invariata. In cabina controlla 5.723 vertici al passaggio, a valle e a monte. Rimangono i test delle traiettorie e delle distanze.
- La prova del portasci confronta anche i vertici della mano visibile con le facce degli sci. Nei 316 campioni in Alta e Ultra durante la presa piena lo scarto minimo fra guanto e sci resta sotto 0,45 mm. Questa misura assicura il contatto. Non esclude piccoli attraversamenti delle dita nello spessore dell'attrezzo.

Per confrontare i due rami usare lo stesso `prove/imbarco-studio.mjs`, un solo Vite e un solo Chrome alla volta, cambiando la cartella di uscita fra prima e dopo.

```sh
PORTA=5420 CHROME="$CHROME" LIVELLO=ultra PALMO=2 node prove/imbarco-studio.mjs prove/uscite/imbottiti-dopo cabina
PORTA=5420 CHROME="$CHROME" LIVELLO=ultra node prove/imbarco-studio.mjs prove/uscite/imbottiti-file blosegg enzian
```

`PALMO=1` fino a `4` segue ciascuna presa a valle e a monte. `SCAMBIO=1` conserva la vista di gruppo. I JSON registrano `imbottiti` e `filaVicina`. L'attesa dello stampo nella prova rende ripetibile la foto. In partita il movimento prosegue mentre l'operaio lavora.

Il controllo WebGL e le foto finali sono affidati al giro di pubblicazione. Su Pixel verificare tempi al primo arrivo vicino alle ante e alle file, passaggio di livello al variare della distanza, pollice e gomito in movimento e ritorno al modello leggero sul sedile, soprattutto per le differenze di tinta degli accessori.
