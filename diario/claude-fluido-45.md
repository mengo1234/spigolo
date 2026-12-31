# Ultra verso i 45 FPS sulla 890M (29 dicembre 2026)

Ramo `claude/spigolo-fluido-45-5e9000`, base `01fb7b9e`. PC vero: Ryzen AI 9 HX 370, Radeon 890M, Chrome su Direct3D 11, Ultra nativa, upscaling spento, quattro campioni, 1920 × 1080.
Banco: `prove/fluido45.mjs` (un comando, un turno), `prove/leve45.js`, `prove/vite45.config.js`. Risultati in `prove/uscite/fluido45/` (fuori da Git).

## File di `src` toccati

- `src/corpi-pista.js`: `colletto()` tiene separati gli elenchi di triangoli del corpo; `anima()` sceglie quello giusto per la distanza; l'ombra usa quello corto.
- `src/ordine-triangoli.js`, `src/persone-corpo.js` (di Codex, una riga ciascuno più un commento): un elenco in più, solo per l'ombra. Nessun ramo recente di lavoro li sta cambiando (`codex/mondo-*divisa*` sono di misura).
- `src/alberi-divisi.js`: nuovo, **non ancora acceso** nel gioco.

## Quanto valgono le misure

Le altre chat lavorano sullo stesso PC. Nel primo giro il processore, tutto compreso, stava fra il 95 e il 130%. Scheda e processore si dividono gli stessi watt: lo stesso posto fermo passa da 23 a 39 ms di scheda (Saxner) e da 52 a 79 (bosco) senza che cambi niente. Perciò:

- le differenze valgono solo a coppie alternate, con e senza, nella stessa pagina;
- gli FPS in moto del primo giro sono **scartati** (in un caso 5 fotogrammi in 10 secondi, in un altro nessuno). Vanno rifatti a PC calmo: il banco adesso ferma il gioco, guarda quanto lavorano gli altri e aspetta.

Motion Assistant, che il 28 dicembre alzava il limite a 28 W, non risulta aperto. Non ho cambiato niente.

## Quanto pesa ogni parte (togliendola, solo per misura)

Millisecondi di scheda in meno, mediana di 12 coppie [quartili]. Le leve servono a capire dove guardare: nessuna è una proposta.

| Leva | Saxner | Bosco | Stazione | Festa |
| --- | --- | --- | --- | --- |
| niente (rumore) | 0,0 [-0,5 … 0,5] | 0,1 [-2,4 … 7,7] | -0,6 [-1,4 … 0,5] | -1,6 [-66,6 … 1,7] |
| senza ombra vicina | -1,2 [-26,9 … -1,0] | -4,5 [-20,1 … -0,3] | -14,3 [-15,9 … -12,2] | -16,8 [-19,3 … -7,2] |
| senza angoli | -2,0 [-3,2 … -1,7] | -2,3 [-3,4 … -1,7] | incerto | incerto |
| senza alberi vicini | 0,4 | -14,3 [-15,6 … -11,2] | -1,4 | 0,5 |
| senza alberi medi | -0,1 | -8,4 [-9,6 … -4,5] | -11,5 [-12,9 … -10,2] | incerto |
| senza gente | 0,1 | -1,2 | -18,5 [-20,3 … -17,4] | incerto |
| senza neve | -15,1 [-15,3 … -14,9] | -4,5 [-8,8 … -2,5] | -7,2 [-8,2 … -6,8] | -4,1 [-6,2 … -1,1] |
| un campione | -7,6 [-9,6 … -5,6] | -10,3 [-14,4 … -9,8] | -9,4 [-12,6 … -8,0] | -21,1 [-22,0 … -18,7] |

Rimbalzo, riflessi, bagliore e cielo valgono meno di 1 ms l'uno, oppure stanno dentro il rumore.

## Scartata: maschera RGB dei bordi su D3D11

`src/bordi-rgb.js` sul Mac toglie 28…69 ms di scheda. Sulla 890M con D3D11 non toglie niente: Saxner +0,04 [-0,11 … 0,52], bosco +0,19 [-0,60 … 0,59], stazione +1,39 [0,76 … 3,57], festa +2,89 [0,99 … 8,02]. In foto le differenze sono dentro il rumore (bosco 856 punti diversi su 2.073.600, contro 877 rifacendo la stessa foto). Resta spenta sul PC, com'è già.

## Errore trovato: chi scia vicino si disegnava quattro volte

Il sarto consegna ogni corpo con più elenchi di triangoli in fila: quello pieno e tre più corti per la distanza. `colletto()` ricostruiva la forma copiando tutta la fila e senza dire quale elenco usare: si disegnavano tutti insieme, uno sopra l'altro, sia nella foto sia nell'ombra. Alla stazione un corpo di 115 mila vertici contava 395 mila triangoli per volta.

| Corpo | Prima, foto e ombra | Adesso, foto | Adesso, ombra |
| --- | --- | --- | --- |
| sciatrice | 238 mila | 102 mila | 13 mila |
| montanaro | 220 mila | 100 mila | 8 mila |
| sciatore | 301 mila | 123 mila | 20 mila |

L'elenco nuovo per l'ombra ammette 5 mm d'errore, contro i 27 mm di un punto della carta. Lo usano anche le persone della festa, che nell'ombra portavano l'elenco da 3 mm (24-42 mila triangoli). Prove: `prove/colletto-fasce.mjs`, `prove/fasce-gente.mjs` (adesso con la distanza vera dal triangolo). Tempi e foto sulla 890M: da misurare con la leva `gente come prima` di `prove/gente45.js`.

`prove/presa-pista.mjs` è rossa anche su `9e22d4d0`, con lo stesso errore in `cervello.js`: non dipende da questo cambio.

## Alberi divisi per specie: primo prototipo

Un programma per ogni specie di triangolo. Bosco -7,07 ms di scheda [-11,22 … -6,02] su circa 50, ma +2,0 ms di processore per 72 chiamate in più. Saxner, stazione e festa dentro il rumore. In foto cambiano 7.514 punti su 2.073.600 (815 di rumore), quasi tutti sul filo dei tronchi. La versione in `src/alberi-divisi.js` divide solo lame e cuscini, per avere meno chiamate e tronchi identici: da misurare.

## Alberi divisi, versione vera: accesa

Una riga in `src/alberi.js` (`dividi(...)` dopo `fotografa(alti)`), senza toccare le righe che sta cambiando `codex/ultra63`. Differenza a coppie alternate a 1920×1080, 20 coppie, mediana [quartili], PC carico:

| Leva | Saxner | Bosco | Stazione | Festa |
| --- | --- | --- | --- | --- |
| niente (rumore) | -0,16 [-0,65 … 0,22] | 1,70 [-0,84 … 3,67] | 1,73 [-1,18 … 2,96] | -0,95 [-4,41 … 1,03] |
| alberi divisi, scheda | -0,11 [-1,27 … 1,56] | **-9,0 [-10,86 … -5,12]** | -1,44 [-3,38 … 0,76] | -2,46 [-6,64 … 4,52] |
| corpi corretti, scheda | -0,13 | -2,41 [-5,27 … 0,59] | **-4,14 [-5,80 … -2,87]** | -2,57 [-8,74 … 2,85] |

Nel bosco gli alberi divisi costano 0,8 ms di processore [0 … 2,3]. Il guadagno dei corpi è fuori dal rumore solo alla stazione.

Foto ferme, punti diversi su 2.073.600, fra parentesi rifacendo la stessa foto. Alberi: bosco 5.332 (950), stazione 625 (0), festa 202 (8), Saxner 27 (27). Nel bosco sono punti isolati. Corpi: Saxner, bosco e stazione come il rumore; **festa 12.155 (13)**, 420 oltre 10 livelli su 255, massimo 32. Nei ritagli si trovano sul filo di qualche ombra a terra e nelle pieghe di un cappuccio: affiancando le due foto non li distinguo, ma il voto è della regia. In movimento le foto non sono ancora state fatte.

## Scartata: matrici rifatte solo se qualcosa si muove

`updateMatrixWorld` è la voce più alta del processore (4,1 ms da sola a Saxner, a PC carico). Prova: ogni oggetto ricorda posizione, giro e misura e rifà il conto solo se cambiano. In Node, a turni alterni: 12.000 oggetti con 60 in movimento 6,69 → 6,72 e 5,29 → 5,40 ms; 4.000 quasi fermi 2,38 → 2,22 e 3,00 → 2,10; 4.000 con un sesto in movimento 2,49 → 3,26 e 1,22 → 1,95. Il tempo va nel visitare gli oggetti, non nel conto. In più non era identica se qualcuno scrive a mano la matrice di un oggetto automatico. Codice tolto. Resta da vedere se si possono non visitare i rami invisibili o fermi.

## Da misurare: folla corta e guardia con più materiali

- `src/folla-corta.js`, più una riga in `src/persone.js`: il pezzo comune della folla (circa 163 mila triangoli alla festa) tiene solo chi si vede da lì, stessi triangoli e stesso ordine. Prova: `prove/folla-corta.mjs`. Leva `folla intera` in `prove/folla45.js`, segno invertito.
- `src/guardia.js` (di Codex, due righe: `solito` e `vede`): ricordava un materiale solo per oggetto, quindi con gli alberi divisi rifaceva il controllo completo a ogni disegno. Adesso li ricorda tutti. Prova: `prove/guardia-gruppi.mjs`. Leva `guardia smemorata` in `prove/nascosti45.js`, segno invertito.
- Oggetti a Saxner, un solo dato: 4.020 in tutto, 1.942 visibili, 0,7 ms per rifare tutte le matrici. Nel profilo la stessa voce era 4,1 ms: PC più carico e profilo acceso. C'è poco da guadagnare.

Aperto: nel giro `oggetti1` la scheda non ha risposto per oltre 8 secondi arrivando nel bosco, coi quattro cambi accesi. Causa non trovata; il confronto in moto dirà se le fermate sono più di prima. `vertici1` è andato perso per un mio errore di sintassi nel banco: adesso il banco controlla i suoi file prima di partire.

## 29 dicembre, mattina: oggetti invisibili sì, guardia no

Giro `oggetti2` (16 coppie per posto, 1920×1080, gioco fermo, mediana e intervallo in ms di processore):

| posto | rumore «niente» | saltare gli invisibili | guardia com'era prima |
|---|---|---|---|
| Saxner | −0,1 [−0,2…0,2] | **−1,6 [−1,8…−0,9]** | +0,1 [−0,6…0,5] |
| bosco | −0,6 [−1,6…0,2] | **−1,4 [−1,6…−1,0]** | −0,3 [−0,8…0,3] |
| stazione | −0,4 [−0,7…0,5] | **−1,2 [−1,7…−1,0]** | +0,1 [−0,3…1,6] |
| festa | +0,2 [−0,7…0,7] | **−1,4 [−2,1…−0,3]** | +0,4 [−0,4…0,8] |

Sulla scheda nessuna differenza fuori dal rumore. Nel bosco e alla stazione il rumore copre una parte del guadagno.

- **Guardia scartata**: dentro il rumore ovunque. `src/guardia.js` è tornato quello di partenza.
- **Oggetti invisibili**: quasi metà del mondo (2.100 su 4.000-5.400) rifaceva le matrici senza essere disegnato. La leva misurata era un prototipo e poteva lasciare indietro un ramo che torna visibile. La versione vera è `src/rami.js`: salta solo durante la foto, e il ramo che riappare si rimette in pari prima del disegno. `prove/rami.mjs` la confronta con quella di three su 400 fotogrammi a caso.
- File di Codex toccato: `src/scena.js`, un import e una riga (`inFoto(() => this.ritrae())`). `claude/spigolo-unito` e `spigolo-mac-unito` cambiano lo stesso file: controllare alla fusione.
- **Rischio aperto**: un pezzo del gioco potrebbe leggere la posizione di un oggetto nascosto che intanto si è mosso. `prove/spia-rami45.js` segna chi lo fa. Finché il giro `spia1` non è letto, il cambio non è approvato.

## Folla corta: si tiene

Giro `folla1`, 20 coppie, 1920×1080, gioco fermo, ms di scheda. Con la folla intera la festa costa **1,89 ms in più [0,84…3,33]**, contro un rumore di −0,36 [−1,76…0,37], e disegna 366 mila triangoli in più. Alla stazione non cambia niente: −0,71 [−1,20…0,53], rumore −0,19 [−0,59…0,91], stessi triangoli. Processore dentro il rumore in tutti e due. Foto uguale: 20 punti diversi su 2.073.600 contro 18 rifacendo la stessa foto, massimo 2 livelli su 255.

## Corpi da vicino: ordine e copie, strada chiusa

Conto in Node su quattro personaggi, senza la scheda. I triangoli sono già in un ordine quasi ideale: un vertice si calcola 1,03-1,19 volte. Le copie identiche sono al massimo lo 0,4%, e anche guardando la sola posizione si arriva al 2,5-4%. Riordinare o unire i vertici non renderebbe. Restano il costo del programma dei vertici (giro `vertici2`) e l'ombra dei corpi.

## Ramo per main: `claude/spigolo-fluido-pronto`

Parte da `0a983230`. Dentro: corpi non più disegnati quattro volte (con l'elenco corto per l'ombra), alberi divisi, folla corta. Fuori: la guardia con più materiali (dentro il rumore), gli oggetti invisibili (`src/rami.js`, manca la spia) e tutti i banchi.

- **Alberi divisi e taglio di Ultra 63 si escludevano**: `nelLivello` riconosce un materiale solo per albero, e con tre lasciava tutta la fascia allo shader. Adesso li riconosce. `chiome63` dà gli stessi numeri di main (Ultra, triangoli medi degli alberi 1.581.815 → 1.403.986). I −9,0 ms del bosco sono stati misurati prima di questa unione: vanno rifatti insieme (giro `pronto1`).
- **`moto1` buttato**: la seconda metà è scaduta a 20 minuti e girava col processore del PC usato al 53-79% (la prima metà al 23-38%). A Saxner non ha registrato nessun fotogramma in dieci secondi: può essere il carico o un blocco vero.
- **Blocco nel bosco**: nei due giri fermi successivi (`oggetti2`, `folla1`) l'unica attesa oltre un secondo registrata è di 2,3 s, alla festa; `oggetti2` è passato tre volte dal bosco e non riporta attese. La causa resta ignota. Il giro `arrivi1` alterna main e ramo pronto due volte e registra ogni vuoto. Prima di quel risultato gli alberi divisi non sono approvati.

## Rami di Codex sulle prestazioni

`codex/mac-ultra63`: fuori da main restano solo il lavoro automatico per i Mac, un elenco di giri e `verifica-terrazza63.mjs`. Il codice di gioco è già in main, non c'è niente da riprendere. `claude/fluido-codex-ultra54/55/56` sono rami di misura. I rami «leggeri» di Codex (spalle, guanti, nocche, fianco, profilo) sono abiti e volti: restano a `spigolo-codex-corpi`.

## Festa: dove va il tempo, per ora

Le fette gonfiano il totale (87,5 ms contro circa 58 dell'intero), quindi valgono le proporzioni: corpi e abiti 56%, la loro ombra 10%, edifici 10%, neve 6%, passate 5%, alberi 4%, chi scia 3%, resto 5%. Facendo calcolare solo i vertici, i corpi e la loro ombra sono l'88%: il costo è il numero di vertici, non i punti dello schermo.

Scartata anche l'idea di non calcolare i pezzetti di vestito girati di spalle: in Node su tre persone, al massimo il 12,6% dei vertici, e 0,0-1,7% lasciando stare gli orli (dal rovescio si vede dentro) con 20° di margine per le pieghe.

In coda: `vertici2` (costo di ogni pezzo del programma) e `festa1` (la festa senza corpi, senza la loro ombra, senza vicini, medi o folla: dice il limite).

## Blocco all'arrivo: c'è uguale su main (`arrivi1`, 29 dicembre)

Main `0a983230` e ramo pronto alternati due volte nello stesso turno. Vuoto più lungo dopo il salto, in secondi (main / pronto / main / pronto):

| Arrivo | main 1 | pronto 1 | main 2 | pronto 2 |
|---|---|---|---|---|
| Saxner | 0,3 | nessuno | nessuno | 2,3 (sei vuoti di fila, da 0,9 a 2,3) |
| Bosco | 12,5 | 11,9 | 11,9 | 12,4 |
| Festa | 25,4 | 15,0 + 9,5 | 24,5 | 21,0 + 4,9 |
| Bosco, ritorno | 0,8 | 1,7 | 0,5 | 0,7 |

- **I tre cambi non sono la causa**: stessi tempi con e senza. Gli alberi divisi restano nel ramo per main.
- Il vuoto comincia nell'istante del salto del banco (`__giro.vai`), che rimette l'ora e prepara la zona tutta insieme. Dice poco su chi arriva sciando: quello lo misura il gioco in moto.
- **Non spiegato**: i sei vuoti a Saxner in «pronto 2», visti una volta su due, con PC al 70% e avvio lento (260 s). Main 1, col PC ancora più carico, ne ha due da 0,3 s. Da ricontrollare in `pronto1`.

Avvii: 215 e 149 s per main, 140 e 260 s per il ramo pronto. Dipendono dal carico del PC: i due avvii falliti di prima non vengono dal codice.

## Unione con main del 29 dicembre, ore 13

Main è avanzato di oltre 700 file. Un solo conflitto, `src/ordine-triangoli.js`: tenuti insieme i punti fermi della radio e il mio elenco per l'ombra, che ora rispetta gli stessi punti. Da qui le misure usano main `eca8b905` come «prima».

## I tre cambi sono su main: `c9db85e3` (29 dicembre)

Corpi non più disegnati quattro volte, alberi divisi per specie, folla corta. Giro `pronto1`, visto in partita: Ultra 1920×1080, gioco fermo, 16 coppie per posto, ms di scheda. La differenza è la mediana delle coppie [quartili].

| Posto | Prima | Dopo | Differenza | Rumore | Processore |
|---|---|---|---|---|---|
| Stazione | 34,5 | 26,4 | −8,67 [−10,11…−7,98] | 0,47 | +1,3 |
| Bosco | 27,7 | 24,0 | −3,64 [−4,19…−3,01] | −0,63 | +1,2 |
| Festa | 59,6 | 56,9 | −2,95 [−4,19…−2,44] | 0,95 | +0,3 |
| Saxner | 15,1 | 14,9 | 0,0 [−0,6…0,65] | 0,22 | +0,4 |

- Nel bosco i soli alberi divisi danno −3,45 (erano −9,0 prima di Ultra 63: una parte l'ha già tolta `nelLivello`).
- **Foto a gioco in moto**, 16 istanti: al massimo 16.466 punti diversi su 2.073.600 (festa). Ritagli in `prove/uscite/fluido45/pronto1-ritagli.png`: sfumature dell'ombra e orli. A Saxner l'interno di un pantalone si sposta di circa un punto e mezzo per una quindicina di righe: prima il profilo era la somma di quattro versioni del corpo sovrapposte.
- Le sei pause a Saxner di `arrivi1` non sono tornate; alla festa e nel bosco una sola attesa ciascuno, 3,0 e 2,8 s, all'arrivo.

## Ordine di disegno, da misurare (`ordine1`)

three.js ordina gli oggetti opachi per numero del materiale, cioè per data di nascita, e solo dopo per distanza. La neve nasce fra i primi: probabilmente si colora anche dove poi la coprono gente e muri. Tre leve in `prove/ordine45.js`: neve per ultima, dal vicino, dal vicino a fasce (meno cambi di programma). L'immagine deve restare la stessa.

In coda dopo: `vivo2` (fotogrammi veri su main, discesa veloce e finestra di Fabio), `pesi2` (bosco e stazione), `festa2` e `forme1`.

## Festa: il limite e una strada nuova (`festa2`)

Giro valido solo per le proporzioni: la scheda era lenta circa il doppio di `pronto1` (111-154 ms contro 57). Quota della festa che sparisce togliendo:

| Cosa si toglie (solo per misurare) | Quota |
|---|---|
| tutti i corpi | 53% |
| solo i corpi vicini | 33% |
| i corpi a media distanza | 8% |
| l'ombra dei corpi | 6% |
| la folla | 5% |
| tre campioni su quattro | 16% |
| tutti i pezzi del calcolo dei vertici, tranne le ossa | 19% |
| … di cui `orla` da sola | 13% |

**Conseguenza**: riportata ai 57 ms di `pronto1`, la festa senza nessuna persona starebbe attorno ai 27 ms. Sopra i 22. I 45 fps alla festa non si raggiungono lavorando solo sulla gente.

**Strada nuova**: testa e ciocche sono il 56% dei vertici dei corpi vicini (20 tipi di persona, contati in Node). Per loro `snoda`, `drappeggia`, `orla` e `imbianca` escono senza cambiare niente, ma il programma ci passa. Saltarle prima dà lo stesso risultato. Leva `prove/teste45.js`, giro `teste1` in coda; `prove/teste-svelte.mjs` controlla che la condizione resti esatta. Non ancora nel gioco.

## Memoria

La chat degli oggetti ha corretto su main (`1f6efaca`) caschi, occhiali e visiere che non venivano buttati. `forme1` parte da lì e dice che cosa resta ancora.

## Memoria che cresce: non sono le forme 3D

- `forme1`, main `1f6efaca` (coi caschi corretti), tre giri degli stessi quattro posti: alla festa 2604 / 2707 / 2771 forme, nessuna senza padrone. Si ferma.
- `crescita1`, main `d5292097`, quattro giri da 35 s per posto, dopo pulizia forzata: oggetti 191 / 244 / 254 / 262 MB, **dati nudi 2014 / 2333 / 2646 / 3002 MB**, cioè 320-350 MB a giro senza rallentare. Fra gli oggetti l'unica voce grossa è `quadretto` in `appoggi.js` (25 MB in tre giri).
- Chi crea i dati nudi il campionatore di Chrome non lo dice. `prove/dati45.js` segna ogni blocco oltre i 48 KB con chi l'ha chiesto (vertici, suoni, immagini lette, risposte degli operai). Giro `dati1` in coda.

## `spigolo-nuvola` su main (`5271cd06`): la festa costa il doppio

Giro `nuvola1`, main prima (`d5292097`) e dopo alternati due volte nello stesso turno. PC lento quel giorno (la festa «prima» sta a 94 ms, in `pronto1` era 57): vale il confronto, non il valore.

| Posto fermo | Scheda prima | Scheda dopo | Triangoli |
|---|---|---|---|
| Festa | 94,2 / 94,5 | **191,0 / 196,4** | 10,8 → 11,2 M |
| Bosco | 41,2 / 49,7 | 42,4 / 41,7 | 3,6-3,7 → 3,8-3,9 M |
| Discesa veloce | 41,6 / 30,7 | 33,5 / 32,7 | 3,3 → 3,4 M |

In moto, fps mediani: festa 10 / 10 → 6 / 5,5; bosco 20 → 20; discesa veloce 30 → 30. Processore: nessuna differenza chiara (festa 48,4 / 45,0 → 45,4 / 50,5 ms).

I triangoli non lo spiegano: è il programma della gente. Sospetti: `accoscia()` nei vertici; `divisaGente`, `camiciaGente`, `calzoniNeve`, `mimeticaGente`, `cuoioGente` e la rifinitura delle tute nel colore. Leve in `prove/nuvola45.js`, giro `nuvola2`.

### Quale pezzo pesa (`nuvola2`, festa, 14 coppie per leva)

| Tolto | Scheda, differenza a coppie |
|---|---|
| tutto il nuovo | −67,6 ms |
| i soli disegni nuovi nel colore | **−66,6 ms** |
| `accoscia()` | −3,3 (non sicuro: da −16 a +4) |
| divisa | −5,7 (non sicuro) |
| camicia e calzoni | −3,0 (non sicuro) |
| rifinitura delle tute | −2,0 (non sicuro) |
| «teste svelte» (non toglie niente) | **−12,5 ms** (da −20 a −10) |

Il peso sta nei disegni nuovi del colore; presi uno alla volta quelli provati non bastano. Restano mimetica e cuoio, o un effetto di soglia: `bottoncino` usa `fwidth` dentro rami annidati e D3D non può saltare i conti da cui dipende una derivata. Giro `derivate1`, che salva anche il programma tradotto per studiarlo con `fxc`.

«Teste svelte», foto a festa: ferma 138 punti su 2 milioni diversi (5 oltre tre livelli; A/A 13 e 0); in quattro scatti a gioco in corsa e poi fermato 190-495 (al più 27 oltre tre livelli). Il guadagno è misurato solo alla festa: stazione e Saxner non rifatte.

«Teste svelte» è su main: `bfb6d8b3`, otto prove Node verdi più `protetti-urti`.

## 29 e 30 dicembre, in breve
Su main: vestito dell'oste fuori dal filo principale (`bc0813be`: da 3.759 a 32 ms in tutto, passo più lungo da 288 a 15, Node su Linux, 14 vestiti identici); cambi dei bottoni nel ciclo (`240f7329`, da misurare); cambi pronti (`a7dd844f`).

### Terrazza (PC, Ultra 1080p, un arrivo con gli sci e uno a piedi, visto in partita)
- La scheda regge. Fotogramma peggiore 17,1 s con gli sci e 11,2 s a piedi: rossa, il limite è 200 ms. Con la spia accesa e senza `MISURA`: i secondi dicono dove si ferma, non quanto pesa.
- A piedi: la foto a sei facce del negozio (`negozio-stanza.js`) usava due programmi piccoli appena nati, in fila dietro a quelli lunghi: 5,9 e 5,0 s fermi. Ora aspetta in disparte che siano pronti; fino ad allora la stanza resta senza riflessi. Da rivedere in partita.
- Con gli sci: la pagina aspetta la scheda per 16,4 s senza aver chiesto programmi nuovi. Causa ancora da trovare: `prove/primi-disegni.js` cronometra il primo disegno di ogni programma.
- Sul Mac online reggono 17 arrivi su 18, poi «GPU Timeout Error». La memoria sale da 2.416 MB al primo arrivo a 3.015 al sesto. Dettagli nella nota `memoria-scheda-terrazza.md`.

### Guardia: due difetti (`src/guardia.js`)
- Una forma cambiata si preparava col programma della forma sbagliata.
- Le ombre lontane si preparavano con una camera che non vede le luci: contava zero luci, e al fotogramma dopo dieci programmi d'ombra nascevano a metà disegno. In partita, dopo la correzione, nessuno.

### Primo vertice (`src/primo-vertice.js`)
Su Windows i colori piatti presi dall'ultimo vertice costringono la scheda a rifare i triangoli. Con l'estensione `WEBGL_provoking_vertex` si prende il primo, e i triangoli misti si girano in partenza. Foto sul Mac pari al rumore a festa, paese, bosco e animale ferito, anche da vicino. PC, coppie: festa 113,3 → 94,8 ms di scheda (scarto fra le coppie 21,9), paese 86,6 → 81,3 (scarto 3,2). Alla Rinner la regia ha misurato −5,7 di scheda e +4,7 di processore, ma accendendolo e spegnendolo a ogni quadro. Rifatto a blocchi di 26 quadri sempre acceso o sempre spento (30 dicembre, PC libero, `MISURA=1`, Ultra 1080p): scheda da 83,7 a 63,9 ms, in tutte e quattro le coppie di blocchi (da 14,6 a 27,4 in meno); processore uguale, 22,45. Sul Mac online la scheda si è persa una volta mentre la prova lo accendeva e spegneva di continuo: prima di main si guarda se regge sempre acceso.

### Programma della gente
Un programma solo invece di due; il compilatore passa da circa 70 a 26,7 s. Il massimo è 16 immagini per programma, e main era già a 16: ora la gente non legge più le impronte sul legno e scende a 15. Neve e sangue sui vestiti hanno macchie di forma diversa e lo stesso aspetto: il voto è della regia.

### Scartati
Fondere rilievo, maschere e pelli (misure e colori diversi); saltare l'ombra vicina di chi è fermo (meno di 2,0 + 2,4 ms contro 64 MB in più); maschera dei bordi RGB; riordino dei vertici.

### File altrui toccati, e perché
`guardia.js` (forma e luci, sopra), `scena.js` (accende il primo vertice, anche alla rinascita della scheda), `persone-corpo.js`, `corpi-pista.js`, `arti-fini.js`, `mani.js`, `banco.js` (triangoli misti da girare), `luce.js` (una riga: chi lo chiede non legge le orme), `negozio-stanza.js` (attesa della foto).

## 30 dicembre, notte: i fermi della gente e il primo vertice

- **Primo disegno.** Un programma «pronto» può costare ancora secondi al primo disegno: su Windows, se i numeri interi dei vertici arrivano grezzi, il programma viene rifatto. Con la spia sul PC (Ultra, con il ramo di main): `persone` 15,0 s e `personeOmbra` 14,3 s, tutti dentro il primo disegno. Un fermo di 14,6 s a 36 s dall'apertura è quello dell'ombra. La cura sono i vertici normalizzati (`interi()` in `src/persone-corpo.js`), nel ramo `claude/spigolo-gente-ultima`. Da confermare sul PC.
- **Gente per ultima.** `src/ultimo-in-fila.js`: il programma intero della gente parte a fila vuota. Una partita per parte sul PC: l'attesa peggiore degli altri passa da 35,9 a 10,6 s. In nessuna delle due la gente vera è arrivata entro 200 s.
- **Primo vertice.** Acceso solo su Windows. Sul PC la scheda non si perde. Punti diversi, fra parentesi quelli oltre tre gradini su 2 milioni: paese 4 (0), festa 1321 (16), fuori dal rifugio 159 (6), gente alla terrazza 841 (18); rifacendo la stessa foto si arriva a 161 (11). La spiegazione probabile è l'arrotondamento, non dimostrata. L'interno del rifugio non è ancora stato visto: la prova restava fuori dalla porta.
- **Foto della terrazza.** Righe nere sospese in aria nelle foto da vicino, uguali con e senza primo vertice. Causa non verificata: forse la camera di prova sta dentro la veranda.
- **Pezzi del programma della gente.** Svuotandone uno per volta sul compilatore di Windows, nessun vestito da solo sposta il tempo. Il riferimento oscilla fra 35 e 62 s, quindi contano solo i rapporti nello stesso giro.
- **Da fare: radura del mammut** (x -250, z 450, ore 11.5, sereno). La chat delle bestie misura 83-90 ms di scheda a quadro anche senza bestie: PC, Ultra 1080p, finezza piena, 4 campioni, mediana di 16, ramo `claude/spigolo-bestie` a1cdf92d, prima di riunire main. Camera (-252.7, suolo + 1.9, 462.3) da 10 m, (-251.2, suolo + 1.7, 455.7) da 3 m, verso x +0.21 z -0.98. Abeti vicini e neve quasi a tutto schermo: quale dei due pesi non si sa. Da rimisurare dopo il primo vertice su main, con e senza abeti, con e senza neve. Il conto è in `prove/mammut-partita.js` di quel ramo.
- **Vertici normalizzati, PC, Ultra, una partita per parte con la spia:** primo disegno di `personeOmbra` da 14.284 a 185 ms; fermo peggiore da 14,6 a 2,8 s. Restano 2,8 s mentre si montano festa e arredi. La gente vera non è arrivata nei 90 s: il suo primo disegno (prima 15,0 s) è da verificare.
- **Prove già rosse su main** (a9587797, stesso errore coi miei sorgenti, Linux 52705405065): `teste-vere`, `sguardo-gente`, `presa-pista`, `divisa`, `barbe-luce`, `capelli-vicini`, `ciocche-dialoghi`, `misure-sagome`, `ghette-festa`.
- **Programma della gente, coppie su Windows (errore 1%):** derivate finte 0,97, letture finte 0,97, riga calcolata una volta 0,99, rami forzati 0,96. Nessuna è la causa.
- **Primo vertice, davanti al banco del rifugio** (PC, Ultra 1080p, visto in partita): 428 punti diversi, 5 oltre tre gradini, al massimo 5 gradini su 2.073.600; il cameriere da vicino 508 e 4, massimo 6. Rifacendo la stessa foto: 0. La scheda regge (66 ms). La prova prima restava fuori: con la dimostrazione accesa il gioco spegne i rifugi a ogni quadro.
- **Su main:** gente per ultima e vertici normalizzati `718cc7fc`; foto dei riflessi del negozio `d4fed4e9` (Mac 52702083965: `negozio.mjs` verde prima e dopo, foto uguali tranne il gesto del commesso).
- **Il tempo del compilatore di Windows cresce circa col quadrato della grandezza:** 488 KB 1,00; 326 KB 0,45; 257 KB 0,35; 178 KB 0,13 (Windows 52704539401, a coppie).
- **Luce delle plafoniere addosso** (chiesta dalla chat dei mezzi). Un numero a persona, `interno`, da 0 (all'aperto) a 1: `p.interno` per la gente, `n.interno` per i corpi veri in pista, `tu.interno` per chi gioca. Nessun programma di qualità in più e nessuna immagine in più. Gente e chi gioca restano a 0 finché i mezzi non lo riempiono. File di Codex toccati: `src/luce.js` (il quarto numero di `uMateria`, `seMosso`), `src/persone.js`, `src/persone-corpo.js`.
  - Casco, testa, zaino e sci riusavano in montagna il programma nato in copertina, perché il loro nome non diceva se erano addosso a qualcuno: `seMosso` lo aggiunge. Alla prima apertura c'è quindi qualche programma in più da preparare; quanti secondi costano non è misurato.
  - Casco e fibbie usavano lo stesso materiale degli arredi: chi gioca ora ha il suo (`sostanza({ mio: true })`), se no in autobus si accendevano anche gli arredi.
  - Linux 52718249201. Studio, spenta: da 0 a 3 punti diversi su 235 mila; accesa: da 54 a 82 mila. In partita, in pista: 22 pezzi accesi, 0 spenti, il materiale degli arredi resta a 0. Non ancora visto dentro l'autobus e ms sul PC non misurati.
- **Vertici della gente, ombra e svelto leggeri** (file toccati: `src/persone-corpo.js`, `src/accosciato.js`, `src/gonna.js`, `src/orli.js`, `src/muscoli-viso.js`). L'ombra e il programma svelto (`SNELLA`) saltano espressioni del viso, incavi e pieghe, ritocchi di polsi e vita; tengono ginocchia, gomiti, cosce di chi siede, gonne e orli al vento. Lo svelto tiene anche spalla e fianco: senza, a braccio alzato la manica si gonfiava. Per tutti: le ossa del bacino si leggono una volta, la curva dell'anca si scrive una volta, i muscoli del viso si contano in una passata.
  - Windows online, tre coppie (giro 52718751418), preparazione dei vertici: svelto 5,96 → 2,57 s; ombra 5,47 → 1,98 s; vero 5,98 → 5,11 s. Contano i rapporti: 0,43, 0,36, 0,85.
  - Studio, dodici pose, 126 mila punti: gente vera da 0 a 214 punti diversi; svelto da 108 a 1236, e 5572 col braccio alzato da vicino, dove a occhio è uguale. Ombra a terra uguale a occhio. Visto in partita sul PC (Ultra, terrazza del Kalcher): nessun errore, scheda non persa. Manca la foto dell'ombra a 2 m prima e dopo; i ms a quadro sul PC non sono misurati.
  - Prove nuove: `vertici-interi` (Node, parentesi e condizioni nei tre programmi), `vertici-costo` (Windows), `vertici-foto`, `gente-partita`.
- **Programma della gente più corto** (ramo `claude/spigolo-gente-unita`; file di Codex toccati: `src/persone-corpo.js`, `src/persone.js`, `src/luce.js`, `src/guardia.js`). Rumore in tabella dentro il foglio delle scritte (15 immagini, una in meno); un solo programma vero, con le ferite dentro; la cucitura dei vestiti segnata da chi cuce e disegnata una volta sola alla fine (`gCuci`, `cuciVera` in `src/calzoni-pista.js`): prima il compilatore la ricopiava in una ventina di posti.
  - Windows online, pixel del programma vero: 28,3 → 22,3 s contro main (giro 52719269355), poi 25,9 → 20,7 s per la sola cucitura (giro 52721178829). Tutto insieme contro main (giro 52723245874): pixel 32,3 → 22,6 s (0,69), vertici 6,0 → 5,1 s.
  - Le ferite stanno anche nello svelto, con la stessa macchia: chi è colpito si sporca subito. Visto nello studio, non in partita: alla terrazza la prova non ferisce nessuno, perché quelle persone non hanno `carne`.
  - Macchie di neve e sangue di forma diversa da prima: approvate dalla regia.
  - Partita sul PC, Ultra, Kalcher: nessun errore, scheda non persa. Da quando lo si chiede, il programma vero è pronto in 72 s; con i soli vertici leggeri 99 s. Una volta per parte, PC non libero.
  - Quanto pesa il resto, svuotando una funzione alla volta (giro 52719385901, prima della cucitura unica): pelle nuda 0,80, cucitura 0,83, camicia 0,85, calzoni da neve 0,86, tutte le altre sopra 0,94.
- **Scartato: grana della pelle e ferite scritte una volta con un ciclo** (c7b1dfd0, giro 52725258118). Pixel del programma vero 29,3 → 28,8 s (0,99, dentro il rumore), vertici e svelto uguali. Una copia in meno nel testo non basta, se il compilatore srotola il ciclo. Le foto erano identiche al punto, ma non provano niente sulla pelle nuda: nessuna delle pose la mostra.
- **Scartato: letture dei dati di ogni persona (`grezza`, `tinta`) fatte una volta sola** (giri 52726846507 e 52727517343, solo misura). Nel primo giro `grezza` sembrava valere il 31%: era un numero fisso al suo posto, e il compilatore buttava via i modelli che non servivano. Con valori che non può indovinare: 1,00. Lette una volta: 1,00-1,06. Il rumore piano (76 copie) vale 0,90 nello stesso primo giro, con lo stesso difetto di misura.
  - Che cosa insegna: il tempo dipende da quanti rami di vestiti e modelli stanno nello stesso programma. Hanno reso togliere copie di pezzi grossi (cucitura) e il rumore in tabella; non hanno reso cicli, letture e uscite uniche. Il passo che resta è dividere il programma.
- **Ombra della gente a due metri, prima (12c353f0) e dopo** (giro 52728651687, `OMBRA=1 node prove/vertici-foto.mjs`): 19 pose, da 90 a 691 punti diversi su 126 mila, 2495 con le braccia aperte e la camera sul viso. Sono i bordi; a occhio la sagoma è la stessa. Visto nello studio, a terra, luce dall'alto.
- **Un programma della gente nasceva a metà disegno** (segnalato da «Spigolo L», che in partita ha visto un fermo di 125 s). File di Codex toccati: `src/guardia.js` (nuova `cambiaInsieme`, e `vede` si segna come è stato disegnato un materiale), `src/persone-corpo.js` (`stoffe`), `src/persone.js` (`intera`).
  - Perché: la chiave valeva `'persone'` con qualunque stadio, quindi la guardia credeva pronto l'intero perché lo era lo svelto; e l'intero si preparava per una maglia sola, una scena sola e lo schermo. Il primo in un altro modo si compilava lì.
  - Adesso, per tutti i materiali: la chiave della guardia (`chiaveDi`) contiene il nome, le define e tutto quello che three.js legge dal materiale. `prove/guardia-chiave.mjs` rilegge three.js e diventa rossa se manca qualcosa. Non c'è dentro quello che non sta nel materiale: luci, nebbia e cielo della scena.
  - Per la gente: ogni materiale vivo della gente ha una gemella, preparata per tutti i modi in cui è stato disegnato; si passa solo quando ci sono tutti. Se la scheda si perde si ricomincia.
  - `prove/guardia-stadio.mjs` (Node): nessuno sparisce, niente nasce a metà disegno, scheda persa compresa. `prove/gente-passaggio.mjs`: lo stesso nel gioco vero, aspettando il passaggio naturale.
  - Tetto: se dopo il primo gruppo pronto continuano ad arrivare modi nuovi, dopo 20 s si passa lo stesso; chi manca aspetta senza fermare la pagina.
  - `programmi-attesi` (giro 52731769913, main contro ramo): Media 34 e 34, Ultra 35 e 34; sono gli stessi, tre soltanto spostati dall'apertura al clic. La correzione non li riduce: sono piccoli programmi disegnati appena nati, la maggior parte ombre d'apertura.
  - Gioco intero online in Media (giro 52735400936): parte, il programma intero arriva, scheda non persa. Lì è arrivato prima che si vedesse qualcuno: il passaggio con la gente già in vista è provato solo in Node. Sul PC tre tentativi senza esito (tempo scaduto, pagina non aperta per memoria scarsa, fila).
  - Resta fuori: il numero delle luci. All'inizio di una missione di notte `src/notturna.js` aggiunge la lampada alla scena, e ogni materiale illuminato chiede un programma nuovo.

## 30 dicembre, 15:17: passaggio alla chat online (festa e discesa lente)
- Misura sul PC «festa-lenta» (leve stamattina, magri, gazebi; posti festa e veloce): NESSUN numero. Si è fermata in attesa, prima di aprire il gioco: prima una prova di un'altra chat, poi processore al 28-41%. Da misurare sul PC: `MISURA=1 NUOVE=consegna45.js POSTI=festa,veloce GIRI=12 node prove/fluido45.mjs consegna-leve "leve=stamattina,magri,gazebi" fette`, col turno. Le leve sono state scritte con magri e gazebi spenti: adesso sul ramo sono accesi, quindi prima va riguardato `prove/consegna45.js`.
- 114 e 93 ms della partita di controllo erano a PC non libero: possono essere gonfiati.
- Giro online in corso su GitHub: 52766451788 (partito da 3cecf5f40, magri e gazebi ancora spenti), lavori `pesi`, `pesi-stamattina` (src di dcfd323de), `arrivo`, `arrivo-passi` (src di a7567e12d). `prove/festa-pesi.mjs` non era mai stata provata prima: se è rossa può essere la prova. Conta triangoli e disegni, non i ms.
- NON partito: costruzione, protetti-urti, festa-passi, pedana-festa e consolle-festa per claude/spigolo-festa-passi. Fermato mentre aspettava posto: vanno rilanciati.
- Festa a passi: in Node uguale a prima (forme, gente e cose sulle tre terrazze; neve attorno su Saxner e Kalcheralm). Mai vista in partita. Passi ancora lunghi la prima volta: 106 ms a Ratschingser, 192 a Saxner, 65 a Kalcheralm, 123 la neve (Node, PC occupato).
- La pausa di 8 s arrivando in paese non è spiegata: il montaggio in un colpo ne valeva 2,7.
- `prove/pieghevoli.mjs` è rossa anche senza la festa a passi (`createElementNS` manca nel DOM finto).
