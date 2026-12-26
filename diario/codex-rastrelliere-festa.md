# Cavalletti e appoggi degli sci

A rifugi: `src/terrazza.js` e `src/edile.js` chiamano entrambi `src/cavalletto-sci.js`. Restano il gruppo di arredi 2, i quattro contatti nella neve, l'ingombro, la registrazione di un solo mobile per cavalletto e le attrezzature separate. In edile conservo `C.sci`, la scelta delle livree e i vuoti nella fila.

A persone: in `src/persone-cose.js` cambia solo il laccio semplificato di tre coppie di bastoncini. I due anelli sono speculari e inclinati secondo il modello da vicino, ancora 16 × 5 segmenti. Restano le maglie di `rastrelliera-vicina.js`, gli otto sci, le quattro tavole, i colori e il cambio di dettaglio di Cose.

## Cosa ho misurato e cambiato

Sulla base 2a9e55d ho trovato cinque tavole `snow` con una posa separata. A Saxnerhütte la loro fila arrivava 45 cm oltre la fine della traversa. Le impugnature dei bastoncini entravano nel tronco di circa 34 mm nella vista vicina.

- Nel modulo `src/appoggio-rastrelliera.js` il calcolo di `appoggiaAsse` ora vale sui due lati. Le tavole aggiuntive si appoggiano dall'interno, con gli attacchi verso la festa. Entrambe le file sono più verticali dove le punte si fronteggiano. La coda e la punta del bastoncino seguono il terreno della festa.
- Sugli altri rifugi gli sci accoppiati appoggiano di fianco. Per la tavola il profilo della soletta vicino alla punta viene dalla faccia reale di `attrezzi-gente.js`. Lo si calcola una volta per modello.
- Il cavalletto conserva la traversa di diametro 130 mm a 980 mm da terra. Quattro montanti incavati la sostengono sotto due collari con risvolto, rondelle e dadi. La vena segue l'asse e le estremità smussate leggono gli anelli dell'atlante dei rifugi. Il piede è più scuro nel tratto umido. In proiezione software ho rivisto la piega dei ferri che inizialmente lasciava aria sotto le staffe.
- Il mobile passa da 164 triangoli alle feste e 124 nei rifugi a 584 triangoli, in una sola maglia già esistente. Nessuna nuova trama o commessa al lavoratore. La chitarra di sci è solo una funzione senza chiamanti in questo ramo.

## Prove

`node prove/cavalletto.mjs` usa le tre terrazze vere, i quattro cavalletti, due pendenze, entrambi i livelli di Cose e dieci misure e disposizioni dei rifugi. La distanza al legno si misura sui lati dei triangoli rispetto alla sezione circolare nominale. Il segno negativo indica che la superficie entra nel legno.

| Campione | Pose misurate | Scarto in mm |
| --- | ---: | ---: |
| Altri rifugi | 94 | da −3,25 a +0,86 |
| Tavole alle feste | 20 | da −4,75 a +3,83 |
| Sci alle feste | 280 | da −4,93 a +3,44 |
| Coppie di bastoncini | 36 | da −0,90 a +4,52 |

Sopra la traversa 4.356 sezioni trasversali confrontate ogni 4 mm, con almeno 33,06 mm di luce fra le punte contrapposte. Verificati anche i due lacci di ciascun colore contro le impugnature e l'estrazione completa del cavalletto con `Mobili.estrai`. Passano anche `node prove/rastrelliera.mjs`, `node prove/sfuse-accessori.mjs`, `node prove/pedana-festa.mjs` e `node prove/tinozza.mjs`.

Cambiando porta e cartella si scattano le stesse viste sulle due versioni.

```sh
PORTA=5420 LIVELLO=ultra node prove/cavalletto-studio.mjs prove/uscite/cavalletto-dopo sella trave sci bastoni tavole piedi rovescio fila
```

Per la verifica del profilo leggero usare `LIVELLO=leggera` e le viste bastoni, tavole e fila. In partita e sul Pixel fisico restano da osservare l'arrivo della maglia a distanza ravvicinata, gli urti sul cavalletto e l'appoggio sui terreni veri, soprattutto con la neve spostata.
