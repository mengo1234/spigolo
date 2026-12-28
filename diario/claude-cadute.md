# Chat Claude «cadute»

Ramo `claude/spigolo-cadute`. Solo prove Node: **nessuna di queste pose è stata ancora vista in partita**. I voti sono dati sulle misure e vanno confermati sulle immagini del Mac.

## Censimento e misure, prima → dopo

`node strumenti/censimento-animazioni.mjs`: 260 controlli, 34 con un voto. Le cadute sono misurate con `node prove/misura-cadute.mjs [cartella sorgenti] [modo]`: 19 modi, partenza a 6, 12 e 18 m/s, pendenza 15% e 45%, tre semi, 30, 60 e 120 Hz. Ogni numero è il caso peggiore; le prime tre misure sono a 60 Hz. Lo strappo è il cambio di velocità di un punto del corpo fra due fotogrammi.

| Modo | Difetto di prima | Strappo m/s | Appoggio che slitta cm | Gambe che girano da fermo ° | Fra 30 e 120 Hz: durata s | metri | posa finale cm | Voto |
|---|---|---|---|---|---|---|---|---|
| inciampo | ginocchio che si ribalta | 60.0 → 25.1 | 86 → 11 | 0 → 0 | 0.050 | 0.17 (3.5%) | 3.5 | 2 → 5 |
| stella | gomito che scatta, piedi che pattinano | 27.1 → 9.4 | 401 → 8 | 0 → 19 | 0.050 | 0.31 (1.7%) | 1.9 | 2 → 6 |
| tronco | ginocchi e gomiti ribaltati, piedi che pattinano in piedi | 56.1 → 16.5 | 458 → 12 | 0 → 28 | 0.033 | 0.55 (1.8%) | 1.8 | 2 → 7 |
| rotola | ginocchio che si ribalta, piedi che pattinano | 47.1 → 8.4 | 190 → 16 | 71 → 61 | 0.067 | 0.26 (2.0%) | 1.4 | 3 → 6 |
| volo | ginocchio che si ribalta | 40.8 → 8.4 | 110 → 14 | 63 → 48 | 0.067 | 0.24 (2.1%) | 2.0 | 3 → 6 |
| spalla | ginocchio che si ribalta, piedi che pattinano | 43.0 → 14.3 | 166 → 9 | 50 → 46 | 0.092 | 0.27 (2.1%) | 2.0 | 3 → 6 |
| scivola | gomito rapido, piedi che pattinano | 12.8 → 8.3 | 88 → 16 | 83 → 53 | 0.050 | 0.22 (1.7%) | 1.4 | 4 → 6 |
| trottola | piedi che pattinano | 9.5 → 8.3 | 110 → 16 | 74 → 56 | 0.050 | 0.21 (1.6%) | 2.8 | 4 → 6 |
| capriola | piedi che pattinano | 8.1 → 9.4 | 145 → 16 | 55 → 56 | 0.067 | 0.24 (2.7%) | 2.2 | 4 → 6 |
| schiaffo | ginocchio che scatta | 29.7 → 5.1 | 74 → 16 | 82 → 73 | 0.042 | 0.20 (2.1%) | 2.3 | 4 → 6 |
| botta | gomito che scatta | 25.7 → 8.5 | 71 → 15 | 60 → 18 | 0.067 | 0.21 (2.1%) | 2.8 | 4 → 6 |
| rimbalzo | gomito che scatta | 25.0 → 7.3 | 82 → 17 | 58 → 20 | 0.067 | 0.21 (2.1%) | 2.9 | 4 → 6 |
| anca | piedi che pattinano | 7.1 → 8.0 | 113 → 15 | 34 → 17 | 0.033 | 0.20 (2.7%) | 0.4 | 4 → 6 |
| fianco | gambe che girano da fermo | 7.5 → 7.6 | 66 → 16 | 96 → 48 | 0.042 | 0.20 (2.1%) | 2.1 | 5 → 6 |
| tuffo | ginocchio rapido nel tirarsi su | 11.1 → 12.4 | 35 → 8 | 46 → 11 | 0.033 | 0.21 (2.0%) | 2.7 | 5 → 6 |
| faccia | gambe che girano da fermo | 6.9 → 6.9 | 28 → 7 | 100 → 46 | 0.025 | 0.20 (3.9%) | 2.5 | 5 → 6 |
| seduta | gambe che girano da fermo | 7.2 → 7.2 | 68 → 16 | 92 → 48 | 0.042 | 0.20 (2.1%) | 1.5 | 5 → 6 |
| schienata | piedi che pattinano | 11.9 → 11.7 | 80 → 16 | 52 → 17 | 0.050 | 0.18 (1.8%) | 2.8 | 5 → 6 |
| scorpione | ginocchio rapido nel tirarsi su | 13.3 → 13.6 | 37 → 10 | 63 → 17 | 0.033 | 0.21 (2.3%) | 2.7 | 5 → 6 |

- Terreno: penetrazione 0 prima e dopo (ci pensava già `sopraNeve`). Giri: nessuna differenza fra le frequenze.
- Ripresa: tornando in piedi la velocità saltava da 0 a 3 m/s in un fotogramma; ora 0, riparte a 2,2 m/s².
- Deviazione dichiarata fra 30, 60 e 120 Hz: al massimo 0,09 s, 0,55 m sulla caduta più lunga (1,8%), 3,9% su quella più corta, 3,5 cm nella posa finale.
- Peggiorati: la mano nella `capriola` va a 15,7 m/s (era 11,7); `tuffo`, `capriola`, `anca` e `scorpione` hanno uno strappo fino a 1,3 m/s più alto; `stella` e `tronco` girano di 19° e 28° da fermi perché prima non si fermavano mai.
- `inciampo` a 18 m/s strappa ancora 25 m/s. Il gioco lo sceglie quasi sempre sotto i 7 m/s, dove è passato da 36 a 12.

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
- La caduta lunga di `spigolo-cadute.mjs` (61 km/h, pendenza 45%) fa 39,0 m in 6,7 s invece di 37,4 m in 5,1 s: ora si ferma prima di alzarsi. Le altre sei durano uguale, tranne il salto (3,7 s invece di 3,4).

## Limiti

- Riscritta posa per posa solo `tronco`. Perdita di spigolo (`fianco`), incrocio (`faccia`), urto laterale (`spalla`), arresto (`tuffo`), salto sbilanciato (`capriola`) e scivolata (`scivola`) sono migliorate solo attraverso la meccanica comune: i loro fotogrammi sono quelli di prima.
- Con la tavola non ho toccato le pose; `tavola.mjs` passa e i vincoli dei due piedi restano quelli di `tavola-posa.js`.
- Le cadute di chi scia in pista passano da `posaCaduta` senza velocità di partenza, quindi restano al fotogramma pulito: i nuovi appoggi valgono per il protagonista.

## Prove

Riuscite in Node: cadute, caduta-impulso, attrito-caduta, sci-in-caduta, pista56-caduta, volo-sci, ruzzolone, equilibrio, levetta, tavola, tecnica-gesti, gesti-pista, passo-pista, cambio-presa, bastoni, pose-bastoni, presa-bastoni.

Servono i Mac: `cadute-gente.mjs` (apre il browser) e `spigolo-cadute.mjs prima|dopo` (tema `cadute`). Di quest'ultima ho controllato qui solo la sintassi e i sette casi nel motore delle cadute. Lascia in `USCITE` sette fogli di cadute con dieci istanti da due lati e uno dei bastoncini, e una tabella a 30, 60 e 120 Hz. Per il confronto vale come versione di prima `d3725fce`.

## Agganci

Nessuna riga altrui è indispensabile.

A Codex locale: in `caduta.js` ho spostato i punti d'appoggio delle mani (`m`) e i poli dei gomiti (`g`) di `TRONCO`, e `piantaAppoggi` sposta la mano a terra fino a 30 cm fra c.t 1,9 e 2,98. Dita, presa e direzione dell'asta non sono toccate.

A chi tiene `presa-pista.js` e `passo-pista.js`: `piantaInCurva` scrive `o.passo.punta` e `o.passo.presa` dopo `passoPista`, come fa la spinta. Se cambia il significato di quei due campi va aggiornato anche `src/pianta-pista.js`.

A chi tiene `folla.js`, facoltativo: per dare gli stessi appoggi a chi cade in pista serve passare a `posaCaduta` una caduta con `v0`, `modo` e `vero` che avanza col tempo reale. Va misurato prima, perché costa di più per ogni persona a terra.
