# Volti nei dialoghi

A persone: in `src/volti.js` ho conservato le due teste Rocketbox, le nove deformazioni di chi parla e il collegamento ai gesti e all'ampiezza della voce di `attori.js`. L'occhio segue la larghezza della faccia. Il bordo della palpebra segue la trama anche nell'angolo esterno e scende in funzione della taglia del bulbo. I tre punti interni alla bocca che cadevano nello spazio della trama dell'occhio ora seguono la mandibola. Le modifiche riguardano gli otto personaggi e i sei passanti con dialoghi. La folla e la scuola sci usano ancora la testa separata di `persone-corpo.js`.

A mani-bar: il giocatore continua a usare `conBocca` e la stessa arcata visibile durante il sorso. Cambia la forma condivisa di denti e lingua. Il contorno aggiuntivo delle labbra è riservato ai dialoghi. Nessuna modifica alle pose, ai tempi del gesto, alla fotocamera e al riconoscimento del corpo.

## Modelli e costo

- `src/labbra.js` raccorda i sedici segmenti delle labbra con una curva cubica ripetuta su ogni espressione. La luce a bocca chiusa non passa più tra i denti. La parete interna usa la tinta della gola di entrambi gli atlanti, segue la giunzione e copre lo sfondo dietro ai denti anche di tre quarti. Ciascuna testa dei dialoghi ha 97 vertici e 112 triangoli in più.
- `src/arcate.js` forma venti corone visibili, più larghe al centro nell'arcata superiore, con spessore al margine, smalto e rientro verso la gengiva. Il dorso della lingua segue anche le vocali arrotondate. La bocca comune passa da 2.329 a 2.193 triangoli. In totale un volto dei dialoghi usa 24 triangoli in meno. Conserva gli stessi materiali, texture e chiamate di disegno.
- [Confronto fra Toni, Greta e Milo](../prove/fogli/codex-volti-vicini.jpg) con gli stessi pesi delle espressioni e la stessa camera. Le due righe centrali mostrano lo sguardo di lato a palpebra chiusa al 98%. La prima riga mostra lo stesso sguardo con l'occhio aperto.

## Verifiche

`node prove/volti-vicini.mjs` carica i due glTF del gioco. Controlla le 14 facce, i nove movimenti, l'attacco all'osso della testa, la rotazione della mandibola, la posizione delle due iridi durante lo sguardo e la copertura al battito. Su immagini software da 360 × 144, sommando tutti i personaggi nelle due pose di chiusura frontale e laterale, i pixel del bulbo ancora esposti scendono da 5.177 a zero. I pixel di smalto visibile a bocca chiusa passano da 1.804 a zero. Il controllo aggiuntivo di chiusura al 96% copre quattro combinazioni estreme di vista e direzione delle pupille.

Per ripetere il confronto servono Node e ImageMagick 7. Prima sul modello precedente eseguire `node prove/volti-vicini.mjs prove/uscite/visi-prima`. Poi sul nuovo `node prove/volti-vicini.mjs prove/uscite/visi-dopo prove/uscite/visi-prima`. Il disegno software isola la superficie con la trama di base e luce fissa. Non simula il colore individuale degli occhi, la barba, gli accessori, le ombre o il materiale della pelle sotto WebGL.

Per la verifica in partita con Vite attivo usare `PORTA=5420 node prove/facce.mjs espressioni occhi bocca risata passanti`. Sul Pixel resta da controllare il battito tra fotogrammi durante una saccade, il contatto fra labbra e bicchiere e l'ombreggiatura dello smalto. Rimangono tratti angolosi agli angoli della bocca in apertura massima. Lo stampo dei denti è comune a tutte le età.

## Ciocche dei personaggi e profili dei passanti

A persone: in `src/capelli.js` ho tenuto le guide, i nastri, i livelli di dettaglio, le maschere nella barba e il vento già presenti. `src/pettine.js` dà alle ciocche lunghe un'onda comune, disegna una curva a S davanti all'orecchio, varia le basette e separa le punte della nuca. I tre capi della treccia fanno giri più larghi e arrotondati. La barba sul mento si raccoglie in ciuffi su un fondo più corto e il vento agisce in proporzione alla lunghezza. Si usano meno radici per i capelli sciolti, con più punti in ogni curva. I capelli corti degli attori col berretto si fermano sotto la calotta nascosta. I tagli condivisi con la gente dei rifugi conservano i gusci di distanza.

A persone: `src/corpo-attore.js` applica i contorni aggiuntivi ai soli attori con capelli. Le radici dei baffi seguono i pesi interpolati del triangolo e salgono col sorriso tramite le ossa già presenti. In `src/volti.js` il berretto da marinaio ha un taglio più alto per chiudere la fessura visibile dietro la nuca.

[Profili prima e dopo](../prove/fogli/codex-ciocche-dialoghi.jpg) a posa, luce e distanza costanti. Con Marta si vede anche il raccordo interno delle labbra. I triangoli di soli capelli e barba sono i seguenti.

| Personaggio | Primo piano prima → dopo | Distanza media prima → dopo |
|---|---:|---:|
| Marta | 10.218 → 10.950 | 700 → 764 |
| Luca | 10.162 → 9.264 | 604 → 608 |
| Greta | 11.428 → 12.716 | 1.396 → 1.476 |
| Toni | 35.298 → 34.088 | 1.522 → 1.526 |
| Jonas | 28.178 → 28.838 | 2.106 → 2.170 |
| Otto | 14.914 → 14.016 | 784 → 788 |

`node prove/ciocche-dialoghi.mjs` controlla su tutti i 14 interpreti i due livelli di dettaglio, l'integrità dei pesi, l'ampiezza massima di vento codificata nella barba, le radici al sorriso e la discesa della barba con la mandibola. Le due prove usano `prove/volti-modello.mjs` per caricare le stesse geometrie locali. Per gli scatti usare `node prove/ciocche-dialoghi.mjs prove/uscite/ciocche-prima` sul modello precedente e poi `node prove/ciocche-dialoghi.mjs prove/uscite/ciocche-dopo prove/uscite/ciocche-prima` sul nuovo. Per le immagini serve ImageMagick 7. Le prove senza cartelle usano solo Node.

Limiti del confronto software. La luce fissa usa i colori dei nastri e il disegno base della maglia. Non riproduce le tinte della pelle e dei capelli dipinti, il vento o la brina degli shader. Alcuni ciuffi restano leggibili come strisce, soprattutto nella barba grigia e intorno all'orecchio. In partita e sul Pixel occorre osservare anche il passaggio tra le due distanze mentre Marta gira la testa, il contatto fra trecce e copriorecchie, il comportamento della barba al vento e il costo in una terrazza affollata.
