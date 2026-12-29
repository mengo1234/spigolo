# Stazioni · tema D · Saxner a valle

Stato: codice pronto e provato con Node. **Non ancora visto in partita**: mancano le foto prima/dopo sul Mac, le lancia la regia.

## Quale stazione e dove
Saxner, partenza a valle (seggiovia a 6 posti). È l'impianto da cui parte il gioco (`src/main.js`). Punto valle nel mondo: x −758, z 296,8; base circa 1802 m. La pista Saxner II (rossa) ci arriva da sinistra. Coordinate sotto: quelle della stazione, linea verso z negativa, pista da z positiva.

## Censimento del tragitto, dalla pista all'imbarco
Triangoli a livello ultra. Voto severo di partenza e voto stimato ora, dato su immagini fatte con un piccolo disegnatore Node: senza materiali, neve e luce del gioco.

| Oggetto | Chi lo genera davvero | Difetto trovato | Si nota da | Triangoli prima → ora | Voto prima → ora |
|---|---|---|---|---|---|
| Striscione, cartina, bollo pista | `cartelli.js` `piantaCartelli` | già con spessore, guide e piede | – | invariati | 7 |
| Tabellone LED | `cartelli.js` `quadro` | il cavo finiva a 20 cm da terra | 3 m | invariati | 6 → 7 |
| Portale, insegna, faretti | era `arredo.js` `portale`, ora `portaleSaxner` | scatola con la stessa insegna davanti e dietro, pali senza base, nessuna linea elettrica | 40 m | circa 1.000 → 20.500 (coi quattro cartelli) | 3 → 7 |
| Pittogrammi sul portale | `arredo.js` `pittogramma` | figure povere, stampate anche sui lati, senza testo | 15 m | compresi sopra | 2 → 7 |
| Corsie della coda | era `imbarco`, ora `corsie` | tre tubi rossi tagliati a metà, senza collisione | 15 m | circa 1.150 → 4.800 (col cartello della tessera) | 3 → 7 |
| Varchi e lettori | `varchi-skipass.js` | dettagliati; alcune bande sembrano sullo stesso piano dei corrimano | 1 m | 18.570 invariati | 7, giro dopo |
| Colonnina skipass | `totem` e `finisciCassa` | scritta trasparente su una tela tutta sua | 3 m | 1.640 → 1.700 | 5 → 6 |
| Nastro e linea d'attesa | `imbarco` | la linea dove fermarsi era grigia come le altre | 8 m | invariati | 6 → 7 |
| Colonne sotto il guscio | `sax` | cilindri infilati nel plinto, senza base né linee | 10 m | +3.300 (col cartello d'imbarco) | 4 → 7 |
| Nome sui fianchi | era `carena.nome` | decalcomania; a destra la condotta la attraversava | 30 m | circa 80 → 12.200 | 3 → 7 |
| Condotta bianca | era `gomiti` in `sax`, ora `condotta` | un tubo liscio senza giunti, sostegno né ingresso nel tetto | 30 m | circa 600 → 8.850 (con «Saxner SA6») | 3 → 7 |
| «Saxner SA6» | era `scritta` | pannello davanti ai vetri della casetta | 15 m | compreso sopra | 4 → 7 |
| Pluviali e guaine | `casetta`, `casotto` | tubi dritti senza gronda, guaine senza capi | 6 m | +4.100 | 3 → 7 |
| Avvisi 55-58 | era `arredo.js` `quadretti` | fogli senza spessore; lo stop staccato dal tamburo | 3 m | – | 4 → 6 |
| Travi all'uscita, palo | `uscita`, ora anche `traviUscita` | travi a pezzi con vuoti fra l'uno e l'altro | 20 m | 3.100 → 12.600 | 4 → 7 |
| Transenne e rete arancio | `transenne`, `arredo.js` `rete` | transenne buone, rete semplice | 5 m | invariati | 7 e 5 |
| Tubi sulla facciata della casetta | `finiture.js` `rivesti` | dritti, senza pressacavi | 3 m | invariati | 5 |

## Com'è fatto
- `src/tubi-stazione.js`: tubi con curve ad arco o a spicchi, flange, cordoni, collari, piastre, guaine, pressacavi. Ogni tubo dichiara i suoi due capi.
- `src/cartelli-stazione.js`: il davanti è la stampa, poi bordo, retro, guide e fascette. Le stampe stanno in una tela sola da 2048 × 1024 (metà sui livelli leggeri).
- `src/stazione-saxner.js`: i pezzi di questa stazione. In `stazioni.js` `C.vera` si accende solo qui; le altre stazioni, e Saxner a monte, fanno il giro di prima.
- Collisioni nuove: i due pali del portale, il palo della sella e le tre corsie. **Cambia il gioco**: chi arriva forte contro una corsia cade. Fra una corsia e l'altra restano circa 1,3 m utili.

## Costo (tutta la stazione, stesso suolo)
| Livello | Triangoli | Chiamate di disegno |
|---|---|---|
| media | 187.980 → 228.380 (+21%) | 33 → 22 |
| ultra | 198.446 → 258.940 (+30%) | 33 → 22 |

Le chiamate sono maglie contate in Node, non misurate nel gioco. Le minuterie spariscono oltre la solita distanza, i pezzi grossi no.

## Prove
- `node prove/stazione-saxner.mjs` (circa 10 s): passa. 39 tubi e 30 cartelli a media e ultra: capi collegati, appoggi, retro, quota, stampe diritte, facce coincidenti, collisioni, costo. Le facce coincidenti si cercano solo fra i pezzi nuovi e tutto il resto, e solo fra colori diversi. Guastata apposta (tubo staccato, cartelli spostati, stampa specchiata) se ne accorge.
- Passano `urti`, `urti-angoli`, `imbarco-npc`, `protezioni-cartelli`, `facciate-impianti`; quest'ultima dà gli stessi triangoli di prima per le altre stazioni.
- `varchi-skipass` **fallisce**: `estrema 11528`. Falliva allo stesso modo prima di questo lavoro, e dura più di un minuto.
- `barriere` **non eseguita**: vuole server e browser.
- `prove/spigolo-stazioni.mjs prima|dopo`: controllata solo la sintassi. Foto in `USCITE/prima` e `USCITE/dopo`.

## Stimato
Diametri (48, 140 mm e simili), numero dei bulloni, forma del traliccio, sella e conversa della condotta, posizione dei cartelli e loro testi. Disegni e pittogrammi sono nostri. Nessuna foto nuova guardata in questo giro.

## Da guardare in partita
Sfarfallio da lontano, leggibilità con neve e di sera, corsie urtate arrivando veloci, fila dei personaggi accanto al palo della tessera, neve sul tetto attorno alla condotta, fluidità.

## Agganci
Nessuno necessario per far funzionare questo pezzo.
- A regia: giro Mac di confronto col tema `stazioni`, versione vecchia `2c4c3504`.
- A chi tiene `varchi-skipass.mjs`: decidere se «estrema» deve costare più di «ultra» o correggere l'attesa.

## Dopo
Tornelli e lettori, pedane e parapetti di Saxner; poi le altre stazioni riusando i due moduli.

# Secondo giro (29 dicembre)
Da guardare nelle foto del Mac: niente di questo è ancora visto in partita.

- **Tessera**: palo fuori dalla corsia di sinistra (x −5,42, z 14,7), non più in mezzo. Bordo basso del cartello a 2,18 m. Il palo si urta. La fila dei personaggi, per conto fatto sulla formula di `figuranti.js`, non passa oltre x −4,2. Disegno nuovo: persona, tessera, lettore a sinistra.
- **Imbarco**: palo suo di fianco al tappeto (x −0,02, z 7,95), fuori dal giro delle seggiole; dalla fila si vede per almeno il 90% dei punti provati (raggi in Node).
- **Divieto**: quello rosso di `portale()` in `arredo.js` era andato perso. È tornato come «non dondolarsi», sopra l'imbarco.
- **Neve ai plinti**: più larga e bassa; le orme svaniscono dove arriva la neve riportata, davanti alle porte è calpestata. Nello studio il terreno vicino è ora a 1,25 m.
- **Pareti** di casetta e casotto: tono diverso per pannello, colature sotto gronda, davanzale e griglie, schizzo in basso; porta di servizio con zoccolo, feritoie, cerniere. Tolti panchina e cestino dietro il casotto: lì c'è il muro del deposito.
- **Camere**: `nome-sinistra` e `casotto-dietro` stavano dentro il muro del deposito (raggio fermo a 0,43 e 0,47 m). Spostate e ricontrollate.
- **Corsie**: 540 arrivi in Node con la classe `Barriere` vera, sci e tavola: nessuna caduta sotto i 15 km/h, nessun attraversamento, 108 cadute a 45 km/h.
- **Costo** in Node: media 234.998 triangoli, ultra 267.970, 22 chiamate.
- `spigolo-stazioni.mjs` ha dieci viste `vero-*` nel gioco intero; il giro fallisce se il livello non è quello chiesto.
- **Tornelli, cassa, casotto**: tolte tutte le facce coincidenti di colore diverso (erano 14 gruppi sui pannelli e sulla cassa); bande più staccate dal pannello. Vale per tutte le stazioni. Restano alcune facce di testa coincidenti nella sala macchine, in alto e al buio.
- **Pedana d'imbarco** di Saxner: scivoli di gomma fino alla neve, pettini, bulloni, bordo giallo, gomma a coste. Tetto della prova alzato a 236.000 e 271.000 triangoli per questo pezzo.

**Chiusura (29 dicembre)**
- Fatto: Saxner punti 1-7, pedana, tornelli; Rinneralm a valle con portale di larice. Prove Node a posto; foto di studio di Saxner (e74e8dfb) guardate in parte: cartelli, divieto, casetta e fianco buoni, neve del plinto migliore ma col bordo ancora un po' visibile.
- Visto in partita sul PC, ultra, otto foto: coda, varchi, imbarco, arrivo sciando, sera, nevicata, casetta, Rinneralm. Montagne, bosco e gente ci sono; cartelli di lato e leggibili; attorno ai plinti il bordo della neve non si nota più (resta appena nello studio).
- Giro Mac 52407605374: la prima scena mandava in NaN velocità e camera per una posa sbagliata della prova; foto nere anche nella versione vecchia, quindi colpa della prova e non della stazione. Corretta la posa, sul PC le stesse viste vengono. Sul Mac non è stata rilanciata: l'errore Metal è probabilmente una conseguenza, non è dimostrato. Ora la prova fallisce se il contesto è perso o non si disegna niente.
- Corretto dopo le foto e non rivisto: sulla gomma davanti al nastro la neve faceva strisce bianche da passaggio pedonale.
- Prossimo passo: un giro Mac `dopo` per confermare, e guardare quella gomma. Rete arancio non toccata.
