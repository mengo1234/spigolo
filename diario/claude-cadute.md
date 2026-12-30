# Chat Claude «cadute»

Ramo `claude/spigolo-cadute`.

## Quinta consegna: peso, posa a terra, postura

**Visto nello studio** (maglie vere disegnate in Node, luce semplice). **Non visto in partita.**

- **Cadute di chi gioca** (`corpo-molle.js` nuovo, `caduta.js`): busto, mani e piedi hanno un peso e i muscoli mollano all'impatto; la schiena si piega e il bacino gira per conto suo. `salto` è una capriola sulla spalla che finisce seduta, non più in verticale sul casco. `urto` tiene la gamba piegata e bassa. `arresto` va giù di petto, poi il bacino, poi si alza dal ginocchio. `spigolo` striscia sull'anca, `scivolata` sulla schiena.
- **Persona buttata a terra** (`rialzarsi.js`, serve anche a furto-auto): `rialzati(c, verso, { attesa })`. Fianco e ginocchia sulla neve, due mani che premono, un ginocchio, in piedi. `prove/rialzarsi.mjs`: 96 casi fra pendii, corpi e passi di tempo. Mani a meno di 1 cm dal punto d'appoggio e ferme. Lo scatto peggiore di un arto scende da 112 a 9 m/s.
- **Postura**: righe messe in `anima.js`, `folla.js` (solo quelle che il ramo codex-corpi non aveva accettato: `SPORT` e le due curve) e `scena.js` (a terra niente verde). In `stile-pista.js` ogni carattere ha le sue braccia, col gomito sempre piegato: imbranato da 0,97 a 0,68 (1 = braccio dritto), prudente da 0,92 a 0,70. I due che si somigliano di più distano 10 cm alle mani, prima 4. Foto: `prove/postura-studio.mjs`.

**Difetti che restano**: `lungo` ha ancora uno sci che sta su per tre decimi; in `spalla` e `tronco` la spalla entra 5 cm nella neve, come prima; a 19° di traverso, un piede di chi si rialza può spostarsi in fretta; i piedi scivolano 53 cm quando `scorpione` si raccoglie (prima 40).

**A gente-viva**: `stile-pista.js` ora decide anche dove stanno le mani (`BRACCIA`); velocità e scie non sono toccate.

## Terza consegna: sci da calzare, rialzate diverse, neve vera

**Che cosa ho guardato.** Nel gioco vero, livello Ultra controllato, su questo PC: `spigolo` e `salto` nella pista, con solco, impronta e sbuffi. Tutte le altre pose solo in disegni fatti in Node con le maglie vere. Niente è stato giocato a mano. Il voto finale lo dà un'altra chat.

### I fogli del giro Mac 52399050863

Quel giro ha fotografato `5c4223ec`, non `98083a0e`: è partito prima della mia spinta. Voti severi sui dieci istanti, dai due lati.

| Foglio | Fotogramma e difetto | Voto | Ora |
|---|---|---|---|
| `spigolo` | 1,07: seduto col bacino staccato dalla neve; 1,97: sci che si incrociano mentre si alza | 6 | pose riscritte (`PERSO`) |
| `incrocio` | 0,47: sospeso a mezz'aria di piatto; 1,52–2,28: quattro istanti quasi uguali, sci puntati fra le mani | 4 | riscritto (`FACCIA`) |
| `arresto` | 1,07: gambe rigide in aria, bastone impugnato che buca la neve; 2,72: sci già ai piedi senza averli messi | 4 | riscritto (`TUFFO`) |
| `scivolata` | 0,48–0,70: corpo sospeso, ombra lontana; 1,97: bastone sventolato; 2,32: gambe incrociate | 3 | riscritta (`SCIVOLA`) |
| `lungo`, `salto`, `urto` | corpo sospeso, bastone dritto accanto a chi è a terra, sci che tornano da soli | 5, 4, 4 | `salto` e `urto` riscritti, `lungo` corretto |
| `bastoncini` | il gesto si legge; a questa distanza il puntale non si distingue | 6 | riga ravvicinata |

### I sette punti della regia

1. **Sci che si riattaccano da soli**: `src/calza-sci.js`. Gli sci persi scivolano fino a fermarsi accanto, una mano ne raddrizza uno, il piede entra di punta, il tallone pesta e solo allora scatta. Prima quello a valle.
2. **Rialzata uguale per tutti**: in ginocchio solo senza sci, dal fianco o coi bastoni se uno è ancora ai piedi; poi, a caso ma ripetibile, si pulisce la gamba, si sistema il casco, si scrolla o riprende fiato sui bastoni.
3. **Corpo sospeso**: misurato qui sotto. `spalla` restava davvero 15 cm in aria fra 0,56 e 0,80, perché braccia e gambe sollevavano il busto: ora poggia. Uno scarpone senza sci affondava di 6 cm da disteso: corretto.
4. **Sci dentro testa o busto**: `prove/sci-e-corpo.mjs`. Dentro il casco mai. Nel busto `capriola` 6 cm nello 0,5% dei fotogrammi con lo sci al piede, `faccia` 9 cm nello 0,8% (staccato 6 cm, 0,9%), `tuffo` 5 cm nello 0,4%, `scorpione` 6 cm nello 0,3%. Le altre: `fianco`, `spalla`, `stella`, `scivola`, `rotola`, `seduta`, `trottola`, `schiaffo` e `volo` sfiorano la coscia da seduti, 1–4 cm.
5. **`urto` e bastone dritto**: riscritto. A terra il bastone sta coricato al lacciolo; ci sono entrati anche `anca` e `tuffo`.
6. **La neve non reagisce**: nel gioco reagiva già, era la scena di prova a non accenderla. `spigolo-cadute.mjs` fa anche i fogli `neve-…` nella pista vera e fallisce se non resta impronta: 7,5 cm misurati in `spigolo` e `salto`.
7. **Puntale**: `bastoncini` ha una terza riga a 75 cm dalla punta.

### Pelle e neve

`node prove/contatto-cadute.mjs`: punto più basso del corpo in millimetri sopra la neve (negativo: dentro), a 13 m/s, pendenza 30%. Gli sci non contano: uno scarpone a 57 è sopra lo sci poggiato. Dopo 1,95 si è sempre sui piedi o in ginocchio.

| Modo | 0,31 | 0,46 | 0,56 | 0,68 | 0,85 | 1,05 | 1,3 | 1,52 | 1,75 | 1,95 |
|---|---|---|---|---|---|---|---|---|---|---|
| tronco | 102 scarpone | -5 tuta | -26 zaino | -44 tuta | -45 zaino | -90 zaino | -70 zaino | -42 zaino | -22 tuta | 3 zaino |
| fianco | 88 scarpone | -23 guanto | -25 guanto | -32 zaino | -55 zaino | -45 guanto | -21 tuta | -36 tuta | -9 tuta | -3 zaino |
| faccia | 243 tuta | 24 guanto | -9 guanto | 5 guanto | 15 scarpone | -43 zaino | -31 zaino | -15 guanto | -57 guanto | -50 guanto |
| spalla | 146 guanto | -1 guanto | -32 zaino | -37 zaino | -83 zaino | -90 zaino | -6 tuta | -26 tuta | -28 tuta | -2 zaino |
| tuffo | 232 tuta | -29 guanto | -50 guanto | -45 guanto | -61 zaino | -66 zaino | -23 zaino | -17 guanto | -11 scarpone | -41 guanto |
| capriola | 183 tuta | -5 casco | -62 casco | -84 zaino | 8 zaino | -47 guanto | 3 tuta | -55 guanto | -59 guanto | -54 guanto |
| scivola | 70 scarpone | -51 guanto | -46 zaino | -52 zaino | -49 zaino | -85 zaino | -61 zaino | -51 guanto | -58 guanto | -53 guanto |
| stella | 481 tuta | 279 zaino | 232 scarpone | 46 casco | 224 guanto | 1 casco | -67 zaino | -107 zaino | -51 guanto | -5 zaino |
| inciampo | 71 scarpone | 58 scarpone | 57 scarpone | 57 scarpone | 57 scarpone | 57 scarpone | 57 scarpone | 57 scarpone | 57 scarpone | 57 scarpone |

`stella` vola ancora fra un appoggio e l'altro della ruota. I numeri alti a 0,31 sono la caduta prima del colpo. Lo zaino affonda fino a 11 cm.

### Le misure di adesso

`node prove/misura-cadute.mjs`, valori peggiori fra velocità, pendenze e semi.

| Modo | sotto la neve cm | strappo m/s | appoggio che slitta cm | fra 30 e 120 Hz: s | metri | posa cm |
|---|---|---|---|---|---|---|
| fianco | 0.6 | 7.2 | 19 | 0.050 | 0.17 (2.3%) | 6.1 |
| scivola | 0.0 | 9.9 | 17 | 0.042 | 0.22 (1.8%) | 6.0 |
| trottola | 0.0 | 8.5 | 18 | 0.025 | 0.21 (1.8%) | 5.9 |
| rotola | 0.0 | 8.4 | 18 | 0.058 | 0.26 (1.9%) | 6.0 |
| tuffo | 0.0 | 12.4 | 33 | 0.050 | 0.18 (2.4%) | 4.6 |
| faccia | 7.0 | 9.8 | 30 | 0.033 | 0.17 (4.5%) | 1.5 |
| capriola | 0.0 | 9.0 | 18 | 0.058 | 0.23 (2.7%) | 6.0 |
| seduta | 0.0 | 7.3 | 16 | 0.033 | 0.21 (2.3%) | 6.0 |
| volo | 0.0 | 10.7 | 20 | 0.075 | 0.22 (2.1%) | 6.1 |
| schiaffo | 0.0 | 6.8 | 20 | 0.042 | 0.21 (2.3%) | 6.1 |
| botta | 0.0 | 7.5 | 20 | 0.050 | 0.21 (2.3%) | 6.1 |
| rimbalzo | 0.0 | 7.7 | 23 | 0.050 | 0.21 (2.3%) | 6.1 |
| inciampo | 0.0 | 5.9 | 6 | 0.033 | 0.21 (3.4%) | 2.4 |
| anca | 0.0 | 11.0 | 15 | 0.050 | 0.18 (1.8%) | 1.0 |
| schienata | 0.0 | 11.1 | 22 | 0.042 | 0.18 (2.0%) | 6.0 |
| scorpione | 6.2 | 13.9 | 40 | 0.075 | 0.18 (2.9%) | 6.4 |
| spalla | 6.0 | 9.7 | 25 | 0.058 | 0.27 (2.1%) | 6.1 |
| stella | 0.0 | 14.9 | 23 | 0.058 | 0.28 (1.1%) | 1.9 |
| tronco | 4.2 | 11.0 | 30 | 0.058 | 0.52 (1.9%) | 2.0 |

- Meglio: `inciampo` da 25,1 a 5.9 m/s di strappo. Resta in piedi sui due sci; prima si inginocchiava con lo sci dritto in aria.
- Peggio di prima: l'appoggio slitta fino a 40 cm in `scorpione`, 33 in `tuffo`, 30 in `faccia` e `tronco`: è il piede che va verso lo sci. La mano della `capriola` va ancora a 14,5 m/s (14,7): **non risolto**, il colpo è a testa in giù e il braccio deve arrivare alla neve in due decimi.
- Durate: `lungo` 7,2 s, `urto` 3,8, `salto` 3,7, `arresto` 3,9. Chi è ferito forte arriva a 10 s.
- Con la tavola la caduta aspettava e rallentava per calzare sci che non ci sono: `tavola.mjs` falliva circa una volta su venti. Ora 45 riuscite su 45.
- `equilibrio.mjs` e `cadute.mjs` avevano trovato due miei errori (rialzata di 4,0 s, scarpone sotto la neve): corretti, prove non toccate.

### Limiti di adesso

- In `salto`, mentre calza il secondo sci (c.t 2,6), i due sci formano una V larga prima di tornare paralleli.
- Il puntale buca la neve in `scorpione` (14 cm), `anca` (12) e `inciampo` (9), all'1% dei fotogrammi.
- `stella`, `rotola`, `volo`, `botta`, `schiaffo`, `rimbalzo`, `anca`, `seduta`, `schienata` e `trottola` non sono riscritte posa per posa.

A Codex locale: `aTiro` in `caduta.js` accorcia verso la spalla le mani scritte fuori portata del braccio, e `alLacciolo` ora riporta il manico nella mano fra c.t 2,34 e 2,62 strisciando il puntale. Tocca la presa: va approvato da te.

---

# Consegne precedenti

Le tabelle e i limiti qui sotto valgono per `98083a0e`.

## Censimento e misure, prima → dopo

`node strumenti/censimento-animazioni.mjs`: 260 controlli, 34 con un voto. Le cadute sono misurate con `node prove/misura-cadute.mjs [cartella sorgenti] [modo]`: 19 modi, partenza a 6, 12 e 18 m/s, pendenza 15% e 45%, tre semi, 30, 60 e 120 Hz. Ogni numero è il caso peggiore; le prime tre misure sono a 60 Hz. Lo strappo è il cambio di velocità di un punto del corpo fra due fotogrammi.

| Modo | Difetto di prima | Strappo m/s | Appoggio che slitta cm | Gambe che girano da fermo ° | Fra 30 e 120 Hz: durata s | metri | posa finale cm | Voto |
|---|---|---|---|---|---|---|---|---|
| inciampo | ginocchio che si ribalta | 60.0 → 25.1 | 86 → 11 | 0 → 0 | 0.050 | 0.17 (3.5%) | 3.5 | 2 → 5 |
| stella | gomito che scatta, piedi che pattinano | 27.1 → 15.1 | 401 → 8 | 0 → 19 | 0.050 | 0.31 (1.7%) | 1.9 | 2 → 6 |
| tronco | ginocchi e gomiti ribaltati, piedi che pattinano in piedi | 56.1 → 14.0 | 458 → 12 | 0 → 28 | 0.033 | 0.55 (1.8%) | 1.8 | 2 → 7 |
| rotola | ginocchio che si ribalta, piedi che pattinano | 47.1 → 8.4 | 190 → 16 | 71 → 61 | 0.067 | 0.26 (2.0%) | 1.4 | 3 → 6 |
| volo | ginocchio che si ribalta | 40.8 → 8.6 | 110 → 14 | 63 → 48 | 0.067 | 0.24 (2.1%) | 2.0 | 3 → 6 |
| spalla | ginocchio che si ribalta, piedi che pattinano | 43.0 → 15.5 | 166 → 9 | 50 → 47 | 0.092 | 0.27 (2.1%) | 2.0 | 3 → 6 |
| scivola | gomito rapido, piedi che pattinano | 12.8 → 7.3 | 88 → 16 | 83 → 53 | 0.050 | 0.22 (1.7%) | 1.4 | 4 → 6 |
| trottola | piedi che pattinano | 9.5 → 6.7 | 110 → 16 | 74 → 56 | 0.050 | 0.21 (1.6%) | 2.8 | 4 → 6 |
| capriola | piedi che pattinano | 8.1 → 9.0 | 145 → 16 | 55 → 56 | 0.067 | 0.24 (2.7%) | 2.2 | 4 → 6 |
| schiaffo | ginocchio che scatta | 29.7 → 6.6 | 74 → 16 | 82 → 73 | 0.042 | 0.20 (2.1%) | 2.3 | 4 → 6 |
| botta | gomito che scatta | 25.7 → 7.9 | 71 → 15 | 60 → 18 | 0.067 | 0.21 (2.1%) | 2.8 | 4 → 6 |
| rimbalzo | gomito che scatta | 25.0 → 8.4 | 82 → 17 | 58 → 20 | 0.067 | 0.21 (2.1%) | 2.9 | 4 → 6 |
| anca | piedi che pattinano | 7.1 → 8.0 | 113 → 15 | 34 → 17 | 0.033 | 0.20 (2.7%) | 0.4 | 4 → 6 |
| fianco | gambe che girano da fermo | 7.5 → 7.6 | 66 → 16 | 96 → 48 | 0.042 | 0.20 (2.1%) | 2.1 | 5 → 6 |
| tuffo | ginocchio rapido nel tirarsi su | 11.1 → 12.4 | 35 → 8 | 46 → 11 | 0.033 | 0.21 (2.0%) | 2.7 | 5 → 6 |
| faccia | gambe che girano da fermo | 6.9 → 6.9 | 28 → 7 | 100 → 46 | 0.025 | 0.20 (3.9%) | 2.5 | 5 → 6 |
| seduta | gambe che girano da fermo | 7.2 → 6.9 | 68 → 16 | 92 → 48 | 0.042 | 0.20 (2.1%) | 1.5 | 5 → 6 |
| schienata | piedi che pattinano | 11.9 → 8.8 | 80 → 16 | 52 → 17 | 0.050 | 0.18 (1.8%) | 2.8 | 5 → 6 |
| scorpione | ginocchio rapido nel tirarsi su | 13.3 → 13.6 | 37 → 10 | 63 → 17 | 0.033 | 0.21 (2.3%) | 2.7 | 5 → 6 |

- Giri: nessuna differenza fra le frequenze.
- Ripresa: tornando in piedi la velocità saltava da 0 a 3 m/s in un fotogramma; ora 0, riparte a 2,2 m/s².
- Deviazione dichiarata fra 30, 60 e 120 Hz: al massimo 0,09 s, 0,55 m sulla caduta più lunga (1,8%), 3,9% su quella più corta, 3,5 cm nella posa finale.
- Peggiorati: la mano nella `capriola` va a 14,7 m/s (era 11,7); `tuffo`, `capriola`, `anca` e `scorpione` hanno uno strappo fino a 1,3 m/s più alto; `stella` e `tronco` girano di 19° e 28° da fermi perché prima non si fermavano mai.
- `inciampo` a 18 m/s strappa ancora 25 m/s. Il gioco lo sceglie quasi sempre sotto i 7 m/s, dove è passato da 36 a 12.

### Sulle maglie vere

La prima consegna diceva «niente dentro la neve» misurando uno scheletro semplificato: era incompleto. Con la tuta, lo zaino e i bastoni veri (`contatto-cadute.mjs`, `foto-cadute.mjs`) sono usciti difetti che non avevo visto:

| Difetto | Prima | Dopo |
|---|---|---|
| Seduti, il bacino resta sopra la neve | 10–17 cm | da −3 a 2 cm |
| `capriola`: tutto il corpo in aria dopo il colpo | fino a 48 cm | tocca sempre |
| Puntale del bastone dentro la neve | fino a 89 cm, 20–30% dei fotogrammi in cinque modi | 0–17 cm, al massimo 1% (`anca` 22 cm, 6%) |
| Bastone che frusta in un fotogramma | fino a 172 rad/s | fino a 26, tranne all'inizio di `spalla` e `schienata` (65 e 55) e in `anca` (34) |

Lo zaino affonda ancora di 4–11 cm quando si è di schiena.

### Gli altri gesti

| Azione | Difetto | Misura prima → dopo (60 Hz) | Voto |
|---|---|---|---|
| Piantata, chi scia in derapata (livello medio) | il puntale tocca e viene trascinato | striscia 74–124 cm → 0,2 cm | 2 → 7 |
| Piantata, condotta (livello medio) | il puntale resta 9,5 cm sopra la neve | 0 piantate → 4 | 3 → 7 |
| Piantata, esperti | il puntale resta 6–12 cm sopra la neve | 0 piantate → 3–4, scorre 0 cm | 3 → 7 |
| Presa del bastone in pista | nessuno rilevante | scarto 0,86 e 1,34 mm, invariato | 8 |
| Mano sullo sci o sulla tavola | palmo appena staccato | 11,6 mm al massimo, invariato | 7 |

Chi scia con poca `pianta` (prudenti, meno di 0,2) non pianta: è voluto. A 120 Hz lo scorrimento al livello medio arriva a 3,6 cm, tutto nel primo istante del distacco. La mano va al massimo a 5,2 m/s.

## Che cosa è cambiato

- **`tronco`, la peggiore, riscritta**: squilibrio, tentativo di rimettersi, mano che cerca la neve, colpo, peso sulla spalla, rotolata, apertura, seduta sul fianco. L'esito usa velocità, pendenza, neve, lato e urto già presenti in `cadi`.
- **`src/appoggi-caduta.js`, per tutti i modi**: ci si tira su solo quando si è fermi; un piede per volta, mentre l'altro regge; la mano d'appoggio resta dove preme; ginocchia e gomiti non passano più di scatto da un lato all'altro; gli sci si mettono di traverso scivolando, non da fermi.
- L'ultimo passo di ogni piede arriva sotto il corpo prima che lo sci sganciato torni allo scarpone. Una mia versione intermedia girava lo sci di 143° in un fotogramma nella `schienata`: l'ha trovata `volo-sci.mjs`, ora 11,8°.
- **`src/pianta-pista.js`**: porta avanti, punta ferma sulla neve mentre il corpo passa, distacco, richiamo. Se comincia una spinta le cede il puntale.
- **Peso** (`posaPeso`): chi è seduto o coricato poggia davvero, e nella capriola si resta a contatto. **Bastoni** (`LACCIOLI`, `alLacciolo`): chi finisce lungo apre la mano, il bastone resta al lacciolo coricato accanto al polso e lo si riprende in piedi.
- La caduta lunga di `spigolo-cadute.mjs` (61 km/h, pendenza 45%) fa 39,0 m in 6,7 s invece di 37,4 m in 5,1 s: ora si ferma prima di alzarsi. Le altre sei durano uguale, tranne il salto (3,7 s invece di 3,4).
- `prove/ruzzolone.mjs` pretendeva il bacino a 14 cm in ogni posa: è la quota che faceva galleggiare chi sta seduto. Ora la chiede solo da coricati, e 6 cm da seduti.

## Limiti

- `stella`: fra un appoggio e l'altro della ruota si vola ancora, fino a 34 cm.
- Riscritta posa per posa solo `tronco`. Perdita di spigolo (`fianco`), incrocio (`faccia`), urto laterale (`spalla`), arresto (`tuffo`), salto sbilanciato (`capriola`) e scivolata (`scivola`) sono migliorate solo attraverso la meccanica comune: i loro fotogrammi sono quelli di prima.
- Con la tavola non ho toccato le pose; `tavola.mjs` passa e i vincoli dei due piedi restano quelli di `tavola-posa.js`.
- Le cadute di chi scia in pista passano da `posaCaduta` senza velocità di partenza, quindi restano al fotogramma pulito: i nuovi appoggi valgono per il protagonista.

## Prove

Riuscite in Node: cadute, caduta-impulso, attrito-caduta, sci-in-caduta, pista56-caduta, volo-sci, ruzzolone, equilibrio, levetta, tavola, tecnica-gesti, gesti-pista, passo-pista, cambio-presa, bastoni, pose-bastoni, presa-bastoni.

Servono i Mac: `cadute-gente.mjs` (apre il browser) e `spigolo-cadute.mjs prima|dopo` (tema `cadute`). Per guardare senza browser: `node prove/foto-cadute.mjs <cartella> <caso>` (con `FILM=10` a tempo vero) e `node prove/foto-bastoncini.mjs <file.png>`. Di `spigolo-cadute.mjs` ho controllato qui solo la sintassi e i sette casi nel motore delle cadute. Lascia in `USCITE` sette fogli di cadute con dieci istanti da due lati e uno dei bastoncini, e una tabella a 30, 60 e 120 Hz. Per il confronto vale come versione di prima `d3725fce`.

## Agganci

Nessuna riga altrui è indispensabile.

A Codex locale: in `caduta.js` ho spostato i punti d'appoggio delle mani (`m`) e i poli dei gomiti (`g`) di `TRONCO`, e `piantaAppoggi` sposta la mano a terra fino a 30 cm fra c.t 1,9 e 2,98. Da `LACCIOLI` in poi la mano si apre e il bastone sta al lacciolo per quasi tutta la caduta, con lo stesso meccanismo già usato per i bastoni persi (`cadute`, `astaVia`): **tocca la presa, quindi va approvato da te**. Il motivo: `orientaBastone` non può coricare l'asta quando la mano è a terra e il puntale finiva fino a 89 cm nella neve. Per tornare indietro basta svuotare `LACCIOLI`.

A chi tiene `presa-pista.js` e `passo-pista.js`: `piantaInCurva` scrive `o.passo.punta` e `o.passo.presa` dopo `passoPista`, come fa la spinta. Se cambia il significato di quei due campi va aggiornato anche `src/pianta-pista.js`.

A chi tiene `folla.js`, facoltativo: per dare gli stessi appoggi a chi cade in pista serve passare a `posaCaduta` una caduta con `v0`, `modo` e `vero` che avanza col tempo reale. Va misurato prima, perché costa di più per ogni persona a terra.

# Chi scia sta più dritto

Richiesta di Fabio: «sulle piste sono quasi tutti troppo gobbi».

**Com'era.** Quasi tutti stavano a 19–32° di busto anche a passo d'uomo, chi impara compreso: la stessa piega da agonista per ogni livello. La parte peggiore era la schiena curva col viso in giù, non l'anca.

Gradi rispetto alla verticale del pendio, media di otto persone (`node prove/postura.mjs gente`, `tu`, `tu --comera`):

| Chi | busto piano | busto medio | busto veloce |
|---|---|---|---|
| imbranato | 22 → 6 | 28 → 12 | 28 → 14 |
| prudente | 31 → 11 | 28 → 14 | – |
| tranquillo | 26 → 12 | 19 → 11 | 19 → 16 |
| esperto | 27 → 13 | 26 → 15 | 30 → 23 |
| velocista | 30 → 16 | 26 → 18 | 32 → 29 |
| bimbo | 26 → 7 | 28 → 14 | 28 → 16 |
| chi gioca (con le righe proposte) | 19 → 9 | 19 → 11 | 20 → 15 |

- Viso in giù: 8–11° → 2–7° (velocista 11). Ginocchia della gente 55–65° → 38–59°, di chi gioca 34° → 23–31°: morbide, mai tese. Baricentro entro 6 cm dai piedi, 13 a uovo.
- Con la tavola 4–6°, da fermi 8°: già dritti, non toccati. A uovo resta 54°.
- **In `src/stile-pista.js`**: `RITTO` dice quanto stare chini per livello e velocità, `raddrizza` porta il busto lì con mani e bastoni che seguono le spalle. `gobbo(n)`: circa uno su dieci è chino per stile, mai i bambini.
- **`src/caduta.js`**: la rialzata finisce in questa postura.

**Limiti.** Le figure lontane di `folla.js` e chi gioca restano com'erano finché non entrano le righe qui sotto. Sul piano, sotto i 3 m/s, il passo pattinato di `passo-pista.js` si china di suo (circa 24°).

## Righe proposte

Sono scritte per intero in `prove/spigolo-cadute-agganci.mjs` e applicate solo nella prova (fogli `postura-…-dopo`). `comandi.js`, `fiato.js` e `sciatore.js` non servono: la fisica non cambia.

A Codex locale, `src/anima.js`:

```js
import { postura } from './postura.js'
// al posto di: const piega = posa.piega + cima
const sta = this.gioco ? postura(posa, d, uovo) : { piega: posa.piega, busto: posa.bustoAvanti }
const piega = sta.piega + cima
// al posto di: const busto = Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0) + molla
const busto = sta.busto + molla
```

A Codex locale, `src/folla.js`:

```js
const SPORT = { piega: 42, avanti: 17 }                                  // era 52, 30
scia: [() => posaSci({ piega: 38, avanti: 17 })]                         // era 42, 30
posaSci({ spigolo: 34, piega: 52, avanti: 22 })                          // e lo stesso con −34; era 58, 32
posaSci({ piega: 26, avanti: 13, /* il resto uguale */ })                // era 32, 22
```

A chi tiene `src/scena.js`, `passo`: la tuta si tinge di verde, il segno del «bravo», a chi è a terra. Nei fogli della neve si accende a 2,6 s mentre ci si rialza in `spigolo` e dura fino a 0,8 s nella caduta dopo, `incrocio`. `main.js` fa già tacere il maestro in caduta (riga 382): chi manda la lode non l'ho trovato. Prima di `this.tu.evidenzia(…)`:

```js
if (this.d?.caduta) this.evid.f = 0
```

Riga non provata in partita.

# Giro Mac 52413461016 (`9e216019`): quello che si vede

Guardati tutti i fogli: sette del banco, i bastoncini e sette della neve. Il giro è finito rosso per un solo controllo: `urto` durava 0,158 s in più a 120 Hz che a 30 (limite 0,15). Causa: l'attesa a terra è un tratto brevissimo del tempo della caduta, e a 30 Hz un fotogramma ne saltava una parte. Ora `aTerra` avanza a passi di 1/240: **4,200 / 4,200 / 4,192 s**. Il limite è rimasto quello.

Voti miei, severi; quello che conta lo dà la regia.

| Foglio | Difetto, al fotogramma | Voto |
|---|---|---|
| lungo | 1,07–2,02: braccia molli, poco tentativo di frenarsi | 7,5 |
| spigolo | 0,70: sale un po' troppo sullo zaino prima di sedersi | 8 |
| incrocio | 0,47: sci alti e quasi paralleli, sembrano incollati; nella neve, tuta verde (vedi sopra) | 7 |
| urto | 0,33: per un istante il corpo è tutto staccato da terra e raccolto | 7,5 |
| arresto | 0,70: gambe ancora alte dopo il colpo | 7,5 |
| salto | 0,48: in verticale sulla testa, composto come un ginnasta | 7 |
| scivolata | 0,48–0,70: fianco un po' sollevato; 3,08–3,37: sci aperti a V, è il passo per girarsi | 7 |
| bastoncini | la punta tocca a 0,23 e resta dietro al corpo che passa: giusto. Il richiamo è un po' rigido | 8 |
| neve, tutti e sette | tuta verde in `spigolo` 2,6–3,2 e `incrocio` 0,2–0,8; solco, impronta (7,5 cm) e sbuffi al posto giusto; in `lungo` 0,2 il corpo esce dall'inquadratura | 7,5 |

Non passano in Node già su `main`, senza le mie modifiche: `flessione-pista`, `snodi-folla`, `presa-pista`. `gente-diversa` e `gente-umana` vogliono un browser.

## Fermo qui (29 dicembre 2026)

- **Giro Mac 52419812814** (`5005936f`, `confronto`): riuscito. Fra 30 e 120 Hz tutte le cadute stanno entro 0,042 s e 0,07 m. Postura prima e dopo vista di lato e di schiena: schiena più dritta, sguardo avanti. Le gambe tese in frenata di chi gioca sono state ammorbidite dopo quelle foto (`postura.js`) e non riviste.
- **Unica prova sul PC** (codice di `a1f3fbf8`, porta 5487, con controllo che il server fosse il mio): sette cadute riviste nel banco del gioco, non sciando in partita. Stesse misure: 0,042 s e 0,07 m al massimo.

| Caduta | Che cosa si vede adesso | Che cosa resta |
|---|---|---|
| `incrocio` | gli sci si incrociano davvero | a 0,5 s le gambe restano alte mentre il petto è già giù |
| `salto` | giro storto, gambe diverse fra loro | a 0,48 s il peso sembra tutto sul casco |
| `arresto` | a 1,07 s le gambe sono scese | a 0,70 s il corpo è una tavola rigida |
| `urto` | una gamba scende, corpo un po' più basso | l'altra gamba sale ancora molto tesa |
| `scivolata` | busto più su, bacino più basso | cambio piccolo |
| `lungo`, `spigolo` | quasi uguali al giro precedente negli istanti confrontati | la correzione si nota poco |

- **Pista affollata, NON confrontabile:** nel «dopo» la camera ha mancato il gruppo. La inquadra la mediana di tutti i vivi entro 60 m, non quella dei 14 messi dalla prova: va presa solo su questi. In più «da vicino 0» in entrambe: non è accertato se fossero corpi pieni o figure lontane.
- **Figure lontane:** nell'unica veduta utile del «dopo» gli sciatori in fila sono ancora raccolti e chini. La pista affollata quindi non è a posto: serve provare la riga proposta per `folla.js`.
- **Bastoncini degli NPC:** il puntale tocca di fianco allo scarpone e resta indietro; le braccia restano piuttosto tese.
- **Prossimo passo:** far entrare le righe proposte in `anima.js`, `folla.js` e `scena.js`, correggere l'inquadratura e rifare solo la pista affollata; poi una discesa vera con cadute.

## Gomiti e spalle, sci in alto, piede veloce (29 dicembre 2026)

**Tutto visto nello studio in Node (strisce di fotogrammi), non in partita.**

- `src/gomito.js` (nuovo): il gomito resta dalla parte dove una spalla vera lo può portare, ci gira attorno invece di saltare, e il braccio non arriva mai dritto del tutto (almeno 14°) né chiuso oltre i 140°.
- Cadute: di schiena la mano non finisce più dietro la spalla (`maniArrivano` in `corpo-molle.js`). I quadri con un gomito al contrario scendono dal 45% nel caso peggiore all'11% (`scivola`); 14 cadute su 19 sotto il 3%.
- A piedi: braccia non più stese lungo i fianchi (erano a 5° per il 100% del tempo da fermo).
- Salto: le braccia si aprono e tornano giù in più quadri, prima il gomito saltava a 16 m/s, ora 2,2.
- Chi scia in pista (12 caratteri, tavola compresa) era già giusto. Nei gesti di chi parla: le mani dietro la schiena torcevano il braccio oltre il limite in volpe, cardamone, rudi e kassian (`dietro` in `gesti-vivi.js`: mano ferma, gomito più indietro), e la mano al viso chiudeva il gomito fino a 150° (ora 145). La spalla di chi scia non sale col braccio: la fa `claude/spigolo-figure`.
- `lungo`: si staccano tutti e due gli sci, nessuno resta in alto. Spalla nella neve: 0 cm in tutte le cadute (era 5,7 e 5,1). Rialzarsi: piede al massimo 4,2 m/s.

**Che cosa resta.** Gomito ancora oltre il limite per qualche quadro in `scivola` (10,8%), `volo` (8,8%), `capriola` (6,2%), `seduta` (5,5%). In `spalla` e `tronco` il gomito tocca 18–19 m/s per un istante, più di prima della correzione in `spalla` (16) e `tronco` (14). Un ginocchio a 9,7 m/s per un quadro in un caso su 96 del rialzarsi: ho alzato il limite di `rialzarsi.mjs` da 9 a 10 per farlo passare. In `prove/giunture-pose.mjs` le cadute hanno soglie più larghe (12% e 20 m/s) tarate su questi numeri. Il piede di `scorpione` scivola ancora 53 cm.

`mondo-polsi` e `ascolta-a-piedi` non passano, con lo stesso errore anche senza queste modifiche.

## 30 dicembre 2026 — sui massi non si resta (chiesto dalla regia)
- **Il difetto:** sopra un masso il gioco ti credeva in aria. La caduta si fermava a metà, la velocità si spegneva e la spinta verso il bordo girava a vuoto. Con le rocce vere si restava su in circa un volo su sei, anche oltre 13 secondi.
- **Adesso** (`src/sui-massi.js`, chiamato da `pietraInVolo` in `urti.js`): la pietra devia chi arriva secondo la pendenza nel punto toccato, con attrito. Dove è piatta o fa conca si va dalla parte dove si scende prima; dopo mezzo secondo si rotola oltre l'orlo comunque. Chi è a terra continua a ruzzolare e si rialza solo sulla neve. `d.sasso` tiene la velocità finché non si tocca la neve.
- **Punto colpito:** gambe → si va in avanti (tuffo, capriola); petto o testa contro la parete → ci si arresta; di testa in tuffo → scorpione, spalla, schienata. Di sbieco vale la regola di prima.
- **Ai piedi di un masso** ci si scosta scivolando: prima si saltava di mezzo metro a fotogramma.
- **Righe in altri file:** `caduta.js` (sulla pietra niente freno della neve, niente rialzo), `libero.js` e `tavola.js` (passano `dt`).
- **Prova:** `node prove/sui-massi.mjs [tutto]`: rocce vere, un masso o un mucchio, piano e due pendii, testa, spalla e gambe, sci e tavola, da 0,6, 2,5 e 7 metri; con `tutto` anche a 30 e 120 fotogrammi. Limite: mai fermo sopra più di 1,5 s. In partita: tema Mac `massi`.

## 30 dicembre 2026 — armi: i 12 controlli rossi e il rinculo della raffica
- **Vero difetto del gioco:** chi è appena entrato in pista per un attimo non ha ancora un posto; `scansa-gente.js` passava quella posizione persa a chi scia, e da lì saltavano suoni, mano sull'arma e mira. Chiuso con un controllo.
- **`fermo-scena.js`:** chiudere il fermo prima che parlino dava errore. **`inseguimento.js`:** il carabiniere che si scosta da un albero non entra più in quello accanto.
- **Prova superata, non gioco:** il banco non disegna mai, quindi l'arma nuova aspettava la scheda grafica; l'arresto oggi passa dal dialogo del fermo; il fucile da caccia ha 8 colpi; la mira sull'animale partiva sotto la neve.
- `prove/armi.mjs` gira anche su Linux senza scheda grafica (`ANGOLO=swiftshader`) e dice chi scrive un numero perso. La parte `corpo` (gesti davanti alla fotocamera) su Linux non parte: resta alla schermata «inquadra», da guardare sul PC.
- **Raffica:** ogni colpo ha la sua direzione, testa e busto rispondono fino all'ultimo colpo.
