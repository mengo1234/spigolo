# Vernice (ramo claude/spigolo-vernice) · 29 dicembre

Stato: primo pezzo visto nello studio (giro Mac 52590369858), non in partita e non su main: aspetta il parere della regia. Regole: `armi-regole.md` nelle note della regia.

Che cosa si può riusare, letto in main (bcbc0783):
- `sangue-muri.js`, classe `SangueMuri`: raccoglie le facce vere vicine, segue ogni goccia fino al muro (`segue`), ritaglia la macchia (`scrivi`) e la fa colare. Manca il colore per macchia: ora è scritto nel materiale (`materia`). È la base per muri, legno e vetri.
- `spari.js`, classe `Spari`: pezzi in volo a posti contati, con `LAMINA`, `CORONA` e `GOCCIA` già liquide (`bagnato`). Sono foglietti rivolti a chi guarda: le palle e i fili densi vogliono un volume vero.
- `memoria-neve.js`, classe `Memoria`: anelli che non dimenticano, con la neve nuova (`riempi`) e il gatto (`quota` cambiata) che li coprono. È la base per la scia.
- `granate.js`: `vola` per arco e rimbalzi. File della chat oggetti: la granata di vernice si concorda con loro.
- `armi.js`: file della chat cadute. Da lì serve `protetto()` per bambini, scuola sci e maestri.

Da leggere ancora: `protetto()` e il giro del colpo in `armi.js`, `sangue.js`, `tracce.js`, le trame dei vestiti, i gesti di chi reagisce.
Ordine: getto, macchie, scia, persone sporche con la prova sui bambini, misura (al massimo 1 ms in Ultra), foglio dallo studio.

## 29 dicembre 2026 — il primo pezzo
File: `vernice-pelle.js` (colori, lucido, macchie sui corpi, tuta di chi gioca), `vernice.js` (getto, neve, muri), `vernice-scia.js` (striscia in discesa), `vernice-addosso.js` (gente con le ossa), `vernice-gioco.js` (chi c'è, chi non si tocca, reazioni, sci che passano). Aggancio in `azione.js`: `azione.vernice`. Finché nessuno spara non si costruisce niente.

A cadute: l'arma chiama `azione.vernice.spruzza(da, dt, forza, colore)` a ogni quadro col grilletto premuto e `azione.vernice.lascia()` quando si alza il dito. `da` = `{ x, y, z, dx, dy, dz, vx, vy, vz }`: bocca, verso unitario, velocità di chi scia. Un colpo solo: `azione.vernice.palla(da, colore)`. Torna falso se davanti c'è un bambino, la scuola o un maestro: allora niente suono e niente rinculo. Colori: nomi di `TINTE` o numero 0-7.
A oggetti: la granata chiama `azione.vernice.scoppio({ x, y, z }, colore)` al posto di `botto`: niente paura, niente danni.
A rifugi: per la gente dei rifugi mandiamo `ricordo` «spavento»; il gesto (pulirsi, arrabbiarsi) lo può mettere `persone.js` con `azione.vernice.rifugi = (rif, parte, volte) => …`.

Prove: `node prove/vernice-protetti.mjs` (bambini, scuola, maestri, reazioni), `node prove/vernice-conti.mjs` (tempo del processore), `prove/vernice-studio.mjs` (foto).
Il segno «ha vernice addosso» è la casella 224 della riga delle ossa: la riga è diventata larga 225.

Manca: auto, reti e vetri dei mezzi non si sporcano; il tempo della scheda grafica in Ultra con e senza non è misurato (solo il processore: 0,1-0,3 ms di media) e nemmeno quanto allunga la prima compilazione dei vestiti (ne parla anche fluido-45); nel gioco intero non è ancora stata vista; la mano e il grilletto veri.

## Agganci fatti (29 dicembre, sera)
- `armi.getto` (cadute, ramo spigolo-armi-mano) → `azione.vernice.getto(q)`; null spegne. Finché quel ramo non è su main nel gioco non spara nessuno.
- Suoni (già su main): getto, spiaccica su neve, legno, giacca e maschera. Non ancora ascoltati in partita.
- Granata (oggetti): `granate.vernice({ x, y, z, vx, vz, colore, raggio })`, la imposta azione.js. Tinta più vicina al colore dato. Prove dei protetti comprese.
- Limite di peso: 2 ms in Ultra (Fabio, dalla regia). Scheda grafica ancora da misurare.

## Dopo il parere della regia (29 dicembre, notte)
- Getto rifatto: più sottile e veloce, si spezza in fili e gocce di misura diversa, capi a punta, orli trasparenti. Da guardare.
- Addosso rifatto: il taglio dritto era l'inizio di una colatura troppo larga, non una cucitura. Ora la macchia è misurata lungo la stoffa, cola in tre righe, le pieghe si vedono sotto, asciugando scurisce di più sull'orlo. Da guardare.
- **Su Windows il programma dei vestiti può usare 16 immagini e nello studio ne usa già 15.** La prima versione ne aggiungeva due e non si compilava (X4510): sui Mac non si vedeva. Adesso i dati stanno nella riga delle ossa (caselle 224-242) e la forma è calcolata.
- Compilazione su Windows di GitHub, un giro solo: 80,4 s senza, 81,3 s con; tuta di chi gioca 6,1 s in tutto. Prova: `node prove/vernice-peso.mjs hlsl cronometra`.
- Millisecondi della scheda: `node prove/vernice-peso.mjs scheda` e `gente`, sul PC col turno. Non ancora misurati (PC occupato).
- In partita: `node prove/vernice-partita.mjs`, sui Mac dentro spigolo-vernice.

## 29 dicembre, sera: getto e macchie addosso rivisti
- Foto dello studio su Linux di GitHub, in un paio di minuti: `bash strumenti/giro-nuvola.sh vernice "linux:foto-giacca=bash prove/vernice-nuvola.sh giacca"` (scene: volo, neve, muro, giacca, tuta, scia).
- Getto raccolto e spezzato in gocce con la coda sottile. Macchie addosso: orlo irregolare, dita corte, tre colature che escono dalla macchia e scavalcano tasche e cerniere, colore che scurisce asciugando. Visto nello studio, non ancora in partita.
- Compilazione su Windows, un giro solo, prima dell'ultimo ritocco: 78,2 s senza, 82,8 s con.
- A metà: arma vera in mano e scia in discesa in partita (giro Mac 52614079403), millisecondi della scheda sul PC, vernice su auto, reti e vetri.

## 29 dicembre, notte: fascia unica sul muro
- src/vernice-fascia.js: i colpi vicini del getto fanno una fascia sola (bordo solo fuori, spessore che cambia, colature rade di lunghezza diversa). Addosso: una colatura lunga e due corte, che serpeggiano e scansano pieghe e cerniere. Visto nello studio.
- Il giro Mac 52614079403 diceva tutto ok, ma nelle foto la vernice non si vedeva: il gioco nasconde un materiale finche la scheda non lo ha preparato, e la prova disegnava una volta sola. Ora la vernice si prepara appena si prende l arma (azione.js) e la prova conta i punti di colore nella foto. Da rivedere in partita prima di main.
- Scheda grafica, PC, Ultra 1920x1080: getto, neve e scia insieme 1,30 ms (nello studio). Muro e persone da misurare.

## 30 dicembre: vista in partita la scia, e perche prima no
- PC, Ultra: scia sulla neve e macchie sui muri del paese si vedono. Prima no perche la guardia prepara un materiale per fotogramma (22 s e 96 fotogrammi al caricamento) e la prova ne disegnava pochissimi. Nel gioco si disegna sempre: basta prepararla quando si prende l arma, gia fatto.
- Ancora da vedere in partita: getto dall arma in mano, fascia sul muro, macchia nuova sulle persone.
- A cadute (consiglio, non urgente): in src/armi.js `qLocale` nasce solo in passo(); se `dai()` arriva fuori dal passo, tieni() da errore a ogni quadro. Basta `this.qLocale ??= this.q` in equipaggia().
- Il gioco intero su Linux (SwiftShader) non finisce: usarlo solo per lo studio.
- Partita delle 01:32: sulla neve ripida la scia aveva un bordo bianco a spigoli e pezzi storti. Riprodotto nello studio (`fermo`, `ripido`). Cause in vernice-scia.js: le gocce sparse davano zero invece di niente (si tingeva tutto il nastro) e chi spruzza da fermo legava palle cadute a caso. Ora la striscia nasce solo dopo tre palle in fila e si chiude se gira piu stretto della sua larghezza; il resto fa macchie. Corretto nel codice, da rivedere in foto e in partita.
- L arma non sparava nella prova perche lo sciatore era entrato in gara (Giganti di Pietra): in gara le armi stanno ferme, per scelta del gioco. La riga chiesta a cadute per `qLocale` non e piu necessaria: nel gioco l arma si raccoglie dentro al passo.

## 30 dicembre, consegna
- Visto in partita (Ultra, sulla 890M): lanciavernice in mano, getto unito dalla bocca fino a terra a 15,7 m/s, striscia densa sulla neve, verso i bambini non parte niente.
- Il getto era rado perché il filo si misurava con una palla già mossa e l'altra ferma, e la velocità di chi scia era contata due volte: corretto, prova `vernice-getto.mjs`.
- Parete sepolta nella neve: la vernice resta sulla neve invece di stare sospesa. Prove Node verdi, non ancora vista in gioco.
- Persona sporca: vista nello studio e in partita (Mac, 12:00), foto con e senza macchia. Alle 10:40 non si vedeva perche la foto era presa prima che arrivasse il programma della gente con le ferite, dove stanno le macchie: nei primi momenti di gioco la macchia compare quando arriva quello.
- Auto (lamiera e vetri), autobus, spazzaneve, gatti, motoslitte e reti: `src/vernice-mezzi.js`, prova `vernice-mezzi.mjs`. Le macchie stanno nelle coordinate del mezzo e lo seguono, anche se l'auto viene rubata; al massimo 5 mezzi sporchi insieme in Ultra, poi si lava il più vecchio. Sulla rete la vernice resta sui fili e la segue quando si piega. Un mezzo con un bambino a bordo (seggiolino in un'auto in marcia, bambino seduto in autobus) non si sporca e non fa schizzi. Processore: 0,5-0,8 ms col getto fisso su un'auto (solo Node; la scheda grafica non è misurata). Limite: da dentro la macchia sul vetro non si vede. Da vedere in foto.
- Pesi noti: getto, neve e scia +1,30 ms; persone sporche mai misurate.
