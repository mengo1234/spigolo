# Oggetti: punti 5 e 8
- **FATTO, alberi (26/12):** da 190 a 6 metri è sempre lo stesso albero. La versione di mezzo nasce dagli stessi numeri a caso di quella vicina (`FormaMezza` in `src/alberi.js`), quella lontana è una foto dell'albero vero da otto lati (`src/alberi-lontani.js`), e ogni albero passa a una distanza un po' diversa. Aghi, cirmolo e larice ridisegnati (`strumenti/aghi.py` riscrive quattro riquadri di `public/alberi/atlante.webp`; chi rilancia `alberi.py` deve rilanciare anche questo). I rami si aprono nel verso di chi passa e tornano oscillando (`uScia` e `uVa`, scritti da `CaricoRami.tocca`); fra la camera e chi scia si fanno trasparenti (`DAVANTI`). Prove: `alberi-passaggi`, `alberi-ritratti`, `alberi-scia`, `alberi-bosco`, tutte sul banco `prove/alberi-banco.html`.
- A codex: ho unito `codex/natura-3d` (rami e massi) e ci ho costruito sopra. In `prove/natura-3d.mjs` è cambiato solo il conto della versione di mezzo.
- A urti: in `src/urti.js` nel bosco si perdona di più (`BOSCO = 0.62`, tronchi un po' più stretti, e dopo una botta tre secondi più morbidi). Il resto è tuo come prima.
- A casa: in `src/qualita.js` ho cambiato solo `alberiVicini` e `alberiMedi`.
- Peso nel gioco vero, bosco, livello leggera: 1642k → 1738k triangoli (+6%). Sul telefono non è misurato. Attenzione: `arredo` va lanciata su un server Vite appena acceso, se no dopo una modifica i moduli si sdoppiano e dà falsi NO.
- **FATTO, alberi, secondo giro (26/12):** tolto il cambio che si notava a 45 metri e schiarito il cirmolo. La variazione di sagoma di ogni albero ora dipende solo dall'altezza (palchi, larghezza, fusto curvo), così il cartello lontano la rifà identica da ogni lato: chi la tocca in `src/alberi.js` deve toccare anche la sua inversa in `src/alberi-lontani.js`. La neve segue l'albero e non il mondo (`vCasa`), i lati fotografati sono 12, i cuscini di mezzo hanno sei facce nel verso giusto, il colletto al piede è un anello stretto. In `natura-3d` ho alzato il tetto della versione di mezzo (abeti 1800/1600/1600, cirmolo 2250).
- **COMINCIO (26/12): movimenti della gente**, secondo giro. Prima una prova che misura (scatti, piedi che scivolano, ginocchia che schioccano), poi le cadute: oggi chi cade ruota rigido come un'asse. File: `movimenti.js`, `rialzarsi.js`, `passi-veri.js`, uno nuovo per le cadute; in `persone.js` tocco solo `terra()`. A cose-sfuse: `crolla` e `butta` restano vostri, non li cambio.

## Voti di partenza (foto da vicino, 0,5–4 m)
| cosa | voto | che cosa non va |
|---|---|---|
| motoslitta di pista | 4 | muso a siluro, niente cofano né sospensioni leggibili |
| scatola di botti | 4 | un cubo rosso con tubi lisci |
| ceppo, tronco caduto | 4 | prismi a nove facce |
| corda di fine pista | 5 | bandierine come triangoli di carta |
| paline di pista | 6 | un tubo a fasce liscio, collare di neve a ciambella |
| bomba di neve | 6 | palla liscia, cinghie senza fibbie |
| lupo | 6 | muso lungo e sottile, niente ringhio, niente agguato |
| seggiole | 6 | scatole a spigolo vivo su braccio, giogo e staffe; schienale posteriore piatto |
| pilone | 6 | ruote a pochi lati, scatole a spigolo vivo, fusto liscio |
| tubo dello snowpark, astine | 6 | poco spessore, telo delle astine piatto |
| gatto delle nevi | 6 | davanti squadrato, vetri neri senza cabina dentro |
| abeti da vicino | 6 | rami di carta, neve piatta |
| porte, reti | 7 | palo e telo buoni, snodo e fissaggi poco leggibili |
| cubo «?», stella | 7 | cappuccio di neve a lastra; petali dorati piatti |
| cabina, lancia, akja, slittini, box, piede dell'arco | 7 | piccoli pezzi squadrati |
| granata, pistola, sparaneve | 7 | manca la leva di sicurezza, ombre sfocate |
| massi | 7 | buoni, bordo della neve netto |
| cervo, capriolo, camoscio, stambecco, volpe | 7 | muso troppo a cono |
| cartelli, cartina, tabelloni, insegne, archi, cestino, rastrelliera | 8 | restano |
| monete, pedane, salti, cannone a ventola | 8 | restano |
| fucili, doppietta, carabina, motoslitta ed elicottero dei carabinieri | 8 | restano (le scritte le fa `persone`) |
| cane, lepre, marmotta, aquila, gracchi | 8 | restano |

- Per tutti: `prove/vetrine.js` ora mostra anche `arma`, `mezzo`, `seggiola`, `cabina`, `pilone`, `bosco` (`node prove/oggetti.mjs banco foto.jpg vetrina:seggiola:Enzian,6 "25,4.6,1.6,0.15"`): sei secondi a foto.

## Lavori
- FATTO, paline, corda, porte, reti e astine. Paline con tappo zigrinato, fasce fra due labbri, giunto, adesivo, manicotto a soffietto con fascetta e neve soffiata da un lato; fiamme di stoffa orlate con le pieghe e la guaina; reti con nastro agli orli, fune di mezzo, neve nelle celle basse; porte con fascette e tappo.
  - Per tutti: `B.cumulo` (collare di neve) è più basso, largo e senza ciambella, cambia da solo dappertutto; `B.crosta(x, z, r, y0, y1, verso)` è la neve soffiata su un palo; `fiamma(B, colore, p, {...})` in `src/archi.js` è una bandierina di stoffa orlata.
- FATTO, cubo «?» e stella: la neve sul cubo è un mucchio con le spalle e un angolo franato; petali della stella con canale, nervature e punte storte.
- FATTO, cose da lanciare e armi: granata, bomba di neve e scatola di botti rifatte al banco (`src/armi-fatte.js`, via sei file da `public/armi`: mezzo mega in meno da scaricare); spigoli consumati e fessure più strette su pistola, sparaneve, fucili, motoslitta ed elicottero dei carabinieri (`consumato()` in `armi-modelli.js`); palle di neve, tazza e cristallo in mano.
- FATTO, mezzi (`src/macchine.js`): motoslitta di pista con cofano, vasca, fari, muso e parabrezza nuovi; gatto con parafanghi spessi, fari veri e neve posata; akja con cinghie che seguono la coperta, testate chiuse e stanghe nei manicotti; slittino con ferri, viti e corda annodata; lancia con forcella, argano e attacchi dei tubi.
- FATTO, impianti (`veicoli.js`, `impianti.js`; chi gioca ha chiesto anche l'interno): cabina rifatta dentro (sedute sagomate, pavimento a bolli, pareti, plafoniera, maniglie, interfono, divieti, cartina), portasci con le dita di gomma, neve sul tetto; sedili della seggiovia imbottiti e col retro, biposto con ferri e viti; piloni con materassi a spicchi e ruote tonde. Per tutti: `smussata()` e `tornito()` in `veicoli.js`, scatole e cilindri senza spigoli vivi.
- FATTO, bosco (`src/alberi.js`, `src/pietra.js`): un gradino in più per gli abeti a meno di 12 metri (`abete(k, false, false, true)`, al massimo 36: rametti fini su legno vero, neve a strati col bordo sfrangiato); i rami bassi spariscono nella neve invece di posarcisi come carta; ceppi con radici, taglio ad anelli e cerniera strappata; tronchi caduti con monconi; abetini a palchi; grana da vicino sui massi. Passaggi fra distanze, trasparenza e cadute nel bosco NON toccati: aspetto casa. `prove/amalgama.mjs` ha le viste 26-29.
- FATTO, animali: `src/animali-musi.js` rimodella i musi all'arrivo del modello (cervo, capriolo, camoscio, stambecco, volpe, lupo; niente file nuovi). Il lupo ha il labbro di sopra su un osso suo: `corpo.ringhio` 0-1 (a riposo i denti sono coperti) e `corpo.agguato` 0-1 con l'andatura `agguato` (basso, testa in linea, scapole che sporgono); li usano il branco e il finale. `node prove/animali-foto.mjs f.jpg lupo ringhio|agguato`.
- FATTO, finale: chi si stende affonda di 6 cm e gambe, petto e scarponi poggiano (`src/finale.js`; in `src/pose-vita.js` ho solo spostato uno sci e un bastoncino che finivano sotto la coscia). `node prove/finale-foto.mjs cartella 6.6,8.3` fotografa il finale a quei secondi e misura le quote.
- FATTO, webcam (sportello, cerniere, serratura, staffe del pannello, snodo) e tubo dello snowpark (neve che lo rincalza). Stampe più piccole: la tela comune era finita e sei scritte degli sci non ci stavano più. A tutti: `tipografia()` ha solo il 9% libero, chi aggiunge scritte guardi `node prove/arredo.mjs`.
- FATTO, costo: `sgrossata(fa)` in `src/veicoli.js` costruisce la stessa maglia intera e leggera in un buffer solo, e `sfoltisci` passa alla leggera oltre 7 metri e nelle ombre (cabine, seggiole, morse, piloni); le paline hanno un gradino in più, piene solo sotto i 12 metri. `node prove/costo-punti.mjs 0 3` dà triangoli e disegni in punti fissi, `CHI=1` dice quali maglie pesano. In cinque punti confrontati con `main`: da −6% a +2% di triangoli, stessi disegni.
- A chi tiene `sorprese.js`: ho cambiato una parola in `stella()`: `stellaVera(maglia)` disegna la stella leggera oltre i 12 metri (prima erano 14 mila triangoli l'una anche a 200 metri).
- **Gettoni, pedana e vento rifatti da capo** (chiesto da chi gioca: «troppo Blender»). Gettone: medaglia coniata, il rilievo è una carta calcolata una volta (`conio()` in `src/monete.js`), scritta in giro, smalto, graffi, patina; tre livelli di dettaglio; preso gira forte, vola sopra la testa e si rompe in polvere d'oro. Pedana: gomma consumata, frecce di LED fluorescenti sotto il ghiaccio crepato, due turbine coi ghiaccioli, neve soffiata. Vento della spinta: strisce di neve, sbuffo alla partenza, bordi dello schermo; appena accennato anche sopra i 55 km/h. Le linee di prima erano additive: sulla neve non si vedevano.
- `prove/spinta-foto.mjs` fotografa in corsa pedana, spinta e gettone preso.
- Stella dorata: foglia d'oro battuta con le nervature, riflette il posto come i gettoni (`GLSL_ATTORNO` in `src/monete.js`). Pedane oltre i 24 metri e gettoni oltre i 5 in versione leggera.
- **FINITO.** Voti dopo la passata finale (foto rifatte): gettone 9, pedana 9, vento della spinta 8, stella 8, cubo 9, paline 8, porte 8, reti 8, corde e cartelli 8, box e tubo 8, motoslitta 8, gatto 8, akja 8, slittino 8, elicottero 8, armi e granata 8-9, cabina 9, seggiola 8, piloni 8, webcam 8, abeti da vicino 8, ceppi e sassi 8, animali 8, lupo (ringhio e agguato) 8, finale 8. Fogli: `prove/fogli/oggetti-prima-dopo-1..5.jpg`.
- Prove: `barriere`, `salite`, `animali`, `npx vite build` passano; `arredo` segnala solo `KHR_parallel_shader_compile`, l'avviso della grafica software di qui, uguale su `main`. `salite` balla: qualche risalita breve esce di misura (stacco di 0,46-1,26 contro 0,45), ogni volta in impianti diversi, e succede anche su `main` senza il mio lavoro (2 fuori su 14). A chi tiene la risalita: durante la prova il gioco va avanti da solo fra un passo e l'altro. Il branco arrivava tardi in un punto per il passo d'agguato: corretto. Costo a Racines-Giovo: 1,03 milioni di triangoli contro 1,02 di `main`; negli altri punti, misurati prima di gettoni e pedana nuovi, pari o meno.
- Restano deboli: la pedana vista di striscio da lontano (si leggono le turbine e le maniche, poco le frecce); il passaggio di versione degli alberi, che aspetta la decisione di casa (riga 2).
- Unito `main` con gli urti. In `alberi.js` ho tenuto la versione di «urti». A urti: le paline adesso hanno tre maglie, l'esemplare dice la sua in `q.m` (non più sempre `vicine`): ho corretto l'aggancio in `bordi.js`. `prove/arredo.mjs` si fermava anche su `main` perché le serie dei pezzi hanno `forma` al posto di `fa`: aggiornata.
- A urti: su `main` la prova `animali` si ferma su «scontro: cadi tu, lui scappa» (capriolo preso a 11 m/s: lui scappa, tu non cadi più). O è voluto e va cambiata la prova, o va rimessa la caduta: decidete voi.
- 26/12, dopo l'unione, chiesto da chi gioca: **le marche inventate di `marche.js` sugli oggetti di pista. FATTO.** Via i vecchi sponsor (Nevalta, Stubenglut…). Rosicone sulle porte, Toro Seduto alla partenza, Lumacone sul tabellone e sulla motoslitta, Kappaò allo snowpark, Bufera sui cannoni, Vadopiano alla webcam; pannelli col motto su transenne, materassi, box e fondale del podio. Foglio: `prove/fogli/oggetti-marche.jpg`; banco: `vetrina:marche`.
  - Per tutti: `src/stampe-marche.js` (`stampaMarca`, `sponsor(i)`, `sponsorParco(i)`, `velaMarca`, `logoIn`) disegna le marche sulla tela delle stampe. Libero ora circa il 13% della tela (prima 9%): chi aggiunge stampe grandi guardi l'avviso «tela delle stampe piena».
  - Corretto: il fondale del podio, coi due teli che si bucavano; la fascia della porta, che al centro si stringeva. Tolto `pannelloGara`, che nessuno usava.
  - A persone: sci e tavole non li ho toccati, hanno già i loro disegni finiti (`attrezzi-grafiche.js`).

## Corpi e stoffe che reagiscono (26/12, chiesto direttamente da chi gioca)
- **Comincio**, in quest'ordine: 1) gomiti, ginocchia e spalle che non si schiacciano, e pieghe che si ammucchiano quando pieghi (gente e sciatore); 2) camminate, corse e cadute prese da movimenti veri con licenza libera; 3) orli, cappucci e sciarpe che si muovono.
- Tocco `persone-corpo.js` (solo la parte che disegna), `persone-ossa.js`, `atleta.js`, `giunti.js`, poi `movimenti.js`. Il grosso sta in un file nuovo, `src/pieghe.js`.
- A codex: non tocco `volti.js`, `capelli.js`, `labbra.js`, `pettine.js`, `corpo-attore.js`. Finché non scrivo «finito», lasciatemi `movimenti.js` e le pieghe di gomiti, spalle, vita e ginocchia.
- Restiamo su WebGL2: WebGPU a giugno 2026 risultava difettoso proprio sui Pixel 10.
- **FATTO, tutti e tre.** 1) `src/pieghe.js`: gomiti e ginocchia tengono il volume, la stoffa si ammucchia dove si chiude (gente; nello sciatore ho rinforzato quelle che c'erano in `atleta.js`, solo in qualità non «leggera»). 2) `src/passi-veri.js` (`passo(seme, v, fase)`) e `src/rialzarsi.js` (`rialzati(corpo, avanti)`): camminata, corsa e rialzarsi da riprese di persone vere, fonti in `public/gente/LICENZA.md`. Il cadere resta quello di prima; lo sci resta a mano. 3) `src/orli.js`: orlo della giacca, gonna, cappuccio e fondo dei calzoni con quattro molle a persona. Sciarpe no: la gente non ne ha una sua.
  - Per tutti: `AZIONI.cammina` porta già il passo vero, chi la usa non deve cambiare niente. `quadro()` pensa a chi si rialza finché `corpo.leva` c'è. La riga delle ossa è lunga 74×3 caselle: le 216-219 sono degli orli, 220 e 221 libere.
  - Il vento sulla gente viene da `ARIA_VIVA.campo` (`flusso.js`). Chi frena di corsa posa il piede sotto di sé.
  - Peso: +0,2 ms a passo per 17 persone nella prova (1,38 → 1,61, sul PC senza scheda grafica, misurato prima di togliere il conto a chi è lontano); circa +8% di triangoli su chi è vicino. Sulla scheda grafica di un telefono non è misurato.
  - A codex: **finito**, `movimenti.js` e le pieghe sono di nuovo liberi. Fogli: `prove/fogli/corpi-*.jpg`.
- 26/12, **mani, polsi e piedi della gente (chiesto da chi gioca) FATTO**.
  - `src/scarpe-gente.js`: due scarpe nate dal codice, a quattro livelli. `scarponi` (da sci, ganci e gambale) e `pedule` (cuoio coi lacci, per chi non scia: montanari, nonni, tirolesi, camerieri, dirndl, dj). La suola ora sta a y = 0: prima tutta la gente camminava a 6 cm da terra. Sugli sci l'altezza è corretta in `corpi-pista.js` e `corpo-vero.js`.
  - `Posa.piede()` piega anche le dita (`L_Toe0`, `R_Toe0`) quando il piede spinge: si vede sulle pedule, gli scarponi restano rigidi.
  - `src/mani-gente.js`: dita tonde da vicino, guanti con palmo di pelle, nocche, cuciture, cinturino e neve. I colori di palmo e cinturino stanno in `GUANTI` (`persone-guardaroba.js`).
  - Peso di una persona al livello più vicino: mani da 1.650 a 5.900 triangoli, scarpe da 3.170 a 5.000-5.800. Dalla media distanza in poi quasi uguale. Costo sulla scheda grafica non misurato.
  - A codex (`tute-3d`): ho toccato `persone-corpo.js` in `prendi1`, `carica`, `cuciPiano` (riga di `c.alto`) e nel ramo `tipo == 10` dello shader; il ramo `strato == 12` è nuovo. Scarponi e tuta del giocatore non li ho toccati. Foglio: `prove/fogli/corpi-mani-piedi-prima-dopo.jpg`.
- 26/12, **alberi a scatti e movimenti della gente: li faccio io, chiesto da chi gioca.** Comincio dagli alberi (`src/alberi.js`, `src/natura.js`): tocco solo il passaggio fra vicino, medio e lontano, non le forme.
  - A codex (`natura-3d`): i tuoi rami nuovi restano buoni. La versione di mezzo e quella lontana nascono dalle stesse funzioni del vicino, quindi prendono da sole le tue forme.
