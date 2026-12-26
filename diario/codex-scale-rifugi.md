# Dal sentiero alla terrazza

Ramo `codex/scale-rifugi`, base `8724f32`. Lavoro sulle terrazze costruite da `edile.terrazza`. La pedana aperta dell'après-ski ha un proprio bar e percorsi separati.

A rifugi: in `src/edile.js` sostituita la fila di tre blocchi uguali con una chiamata a `src/scale-rifugi.js`. Passano il piano e i materiali esistenti, compreso il cuscino di neve. Conservati sentiero, estremi dei varchi, semi delle tinte e numerazione delle commesse successive.

A rifugi: in `src/rifugi-veri.js` impostate le dieci quote dello sbocco misurate sul terreno di gioco. Specificati tubo metallico alla Waldhütte e attacco ai pilastrini dell'Enzian. Cinque quote iniziali di chi aspetta sono ora sul manto locale. A Malga Calice e Saxner due persone si fermano rispettivamente 33 e 24 cm più avanti sul sentiero per lasciare posto alle punte degli scarponi. `sottoIPiedi` misura la quota centrale in partita. Il passo indietro risolve l'interferenza laterale con l'ultimo gradino. Identità, ordine, orientamento, gesti e battute restano invariati.

## Riscontri

- [Galleria ufficiale di Racines-Giovo](https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/gastronomia.html) e [confronti precedenti con link alle foto](codex-riferimenti.md). Alla Waldhütte si vedono sostegni chiari a gomito, in legno le recinzioni accanto. Sul nuovo Summit prevalgono metallo scuro e vetro. Lo stile delle stanghe delle malghe e della croce alla Stub'n segue i modelli già verificati.
- [Tour panoramico](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano93), in particolare viste 93, 120, 162 e 177. La vista 182 mostra la sistemazione precedente della Rinneralm. Google Maps ha risposto HTTP 429 alla richiesta di Street View. Nessuna immagine di terzi nel gioco.
- Le viste invernali documentano il contesto, lasciano spesso coperti i gradini. Numero, spessore, staffe, ferri e materiali delle singole pedate sono ricostruzioni coerenti con il dislivello e col piano esistente. Le misure sono locali al modello, in millimetri. A Midls il sentiero sale allontanandosi dalla casa. Il primo gradino rientra di 480 mm nella fascia libera del terrazzo. Il pianerottolo raggiunge il sentiero a 960 mm. Il pendio a destra copre parte del legno.

| Rifugio | Luce in m | Sommità, dal terrazzo verso il sentiero | Neve allo sbocco, al centro |
|---|---:|---|---:|
| Malga Calice | 3,2 | 558, 372, 186 | -1 |
| Saxnerhütte | 3,4 | 558, 374, 190 | 6 |
| Waldhütte | 3 | 558, 405, 253 | 103 |
| Midls Kostn | 3 | 967, 1135 | 1131 |
| Wasserfaller Alm | 3 | 558, 459 | 359 |
| Jaufenalm | 2,8 | 558, 409 | 250 |
| Enzianhütte | 2,8 | 558, 422, 286 | 150 |
| Summit | 6 | 558, 405, 253 | 100 |
| Flecknerhütte | 3 | 558, 374 | 192 |
| Ratschingser Stub'n | 3 | 558 | 410 |

## Controlli

- `node prove/scale-rifugi.mjs` costruisce tutti i rifugi con i dati del gioco e misura le quote con `prove/slitte-terra.mjs`. La variante `--solo-forma` salta il terreno. Entrambe controllano normali e triangoli, piedi delle strutture, tre punti per pedata, spazio sgombro rispetto ad arredi e murature, numero di maglie e costo prima e dopo l'occlusione del singolo modello.
- Le due maglie sono quelle di muratura già usate per struttura e dettagli. Viti, collari, nervature e residui di neve seguono la distanza dei particolari del gioco, di base 95 m. La capanna generica d'allenamento usa la quota convenzionale 100 mm. Nessun aggiornamento per fotogramma.
- `PORTA=5420 CHROME=/percorso/chrome node prove/scale-rifugi-studio.mjs prove/uscite/scale-prima kalcher dettaglio saxner wald summit stubn midls` poi lo stesso con `scale-dopo` sul server nuovo. Omettere le mire per includere anche `enzian wasser fleckner jaufen`. `prove/rifugi-studio.mjs` espone lo stesso render per entrambe le versioni. Il piano di neve in studio semplifica la pendenza, le quote in tabella derivano dal DEM e dalle superfici di appoggio del gioco.
- Da provare su Pixel in partita il passaggio dal segno del sentiero alla scala, specialmente Midls e Summit, la visibilità delle strisce antiscivolo a camera bassa e il costo al caricamento del rifugio. Nessun intervento sulle collisioni o sulla risposta dei comandi.

Esito Node sul ramo iniziale. Dieci accessi più la capanna generica superano la prova. Scarto massimo allo sbocco centrale 10 mm. Da 124 a 1.008 triangoli strutturali prima della suddivisione. Dopo occlusione, sul modello isolato, fra 358 e 2.849 triangoli totali inclusi i dettagli. Il preventivo esclude il resto dell'edificio. La luce ambientale dell'edificio può modificare la suddivisione.
