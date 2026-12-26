# La coperta e le giacche delle terrazze

A persone: in `src/persone-cose.js` ho agganciato le quattro vestibilità delle giacche e la coperta con le sue forme intermedie. In `src/persone.js` la posa della coperta segue il calcolo delle ossa di questo fotogramma. In `src/follie.js` il bagnante si avvolge e poi riappende la coperta, in entrambi i casi in 2,45 s.

A rifugi: in `src/terrazza.js` la giacca blu sulla panca con schienale usa il suffisso 1L. Le altre giacche, la traversa, la panca e le posizioni restano dov'erano.

In `src/tessili.js` ho modellato la lana sulle spalle, sul gancio e in due passaggi sopra la testa. La coperta mantiene le tre bande chiare, ha una trama a losanghe, lo sbieco rivoltato e le frange annodate. La presa dei due lembi in `src/gesto-coperta.js` usa le mani, le molle e la cinematica inversa del personaggio. Le giacche hanno falde che si adattano ai bordi della panca, zip, rimbocchi e una manica piegata sull'altra. Tutti i tessuti e le texture sono generati nel gioco.

Una sola chiamata di disegno per il modello dettagliato di ciascun tipo visibile. La coperta conta 12.280 triangoli e 7.463 vertici, con tre variazioni di posizione e normale e pesi per istanza. Le giacche contano 9.976 triangoli ciascuna e condividono un materiale. Le giacche dettagliate si costruiscono all'avvicinamento. Per la coperta la geometria si crea alla prima richiesta. Restano i modelli originali in distanza e sul profilo leggero. Le soglie d'ingresso seguono i copricapi (2,5 m media, 4 m alta, 9 m ultra).

## Controlli

- `node prove/tessili.mjs` usa il copione, le ossa, la presa e le istanze del gioco. Tre cicli di 38 s con semi 1, 53 e 153, rispettivamente a 60, 30 e 20 Hz. Durante il passaggio i vertici della lana restano almeno 110 mm dal punto di controllo del capo e 117 mm da quello del torace (misure arrotondate). Distanza tra punto di presa e bordo sotto 1 mm in ogni fase a mano chiusa. Nessun triangolo attraversa la traversa a coperta ferma. Il vertice più vicino dista 1,89 mm. Le quattro giacche hanno da 338 a 861 vertici entro 2 mm dalla seduta, zero triangoli dentro il piano e zero vertici nelle gambe della panca. Orli più bassi tra 216 e 222 mm dal pavimento.
- Con `PORTA=5420` e `CHROME` configurati, eseguire `node prove/cose-3d.mjs prove/uscite/tessili-prima coperta giacca0 giacca1 giacca2` sulla base. Sul ramo nuovo eseguire `PRIMA=prove/uscite/tessili-prima node prove/cose-3d.mjs prove/uscite/tessili-dopo coperta giacca0 giacca1 giacca2` con le stesse camere.
- Per le pose vere del Ratschingser Stub'n, usare lo script del ramo nuovo `node prove/tessili-studio.mjs prove/uscite/tessili-gesto-prima` sul server della base e poi con destinazione `prove/uscite/tessili-gesto-dopo` sul server nuovo. Le foto usano la fase del gesto. Solo il nuovo copione resta in presa abbastanza a lungo per la vista aggiuntiva `alza`.

Restano da verificare visivamente il passaggio della frangia dietro le spalle, l'assestamento delle dita e lo scambio di livello di dettaglio sul Pixel. Si usano pose d'autore, i punti delle ossa e volumi semplificati per il legno. Il test non certifica la distanza di ogni dito, capello o piega del corpo dalla stoffa.
