# Spigolo sul cellulare (30 dicembre 2026)

Fabio: «ovviamente ottimizzando e spremendo il massimo, però non deve laggare minimamente e non devo vedere proprio tutto sgranato».

## Da dove si partiva
Emulato, non misurato su un telefono vero: Chrome senza scheda video su Linux, schermo da 3 punti per punto della pagina. Triangoli, chiamate, memoria e foto valgono; i tempi no.

| Posto (livello Media) | Punti disegnati | dello schermo | Triangoli | di cui ombre | Chiamate | Memoria scheda |
|---|---|---|---|---|---|---|
| Pista, Pixel in piedi | 627 × 1260 | 47% per lato | 1,45 M | 0,67 M | 230 | 999 MB |
| Paese (ma guardava il bosco: posto corretto dopo) | 627 × 1260 | 47% | 1,48 M | 0,36 M | 209 | 1.044 MB |
| Bosco | 627 × 1260 | 47% | 2,50 M | 0,35 M | 383 | 1.083 MB |
| Festa, iPhone in piedi | 562 × 1036 | 47% | 3,3 M | 1,05 M | 317 | 1.147 MB |
| Pista, Pixel di traverso, Leggera | 997 × 400 | 33% | 1,15 M | 0,31 M | 257 | 861 MB |

- **Lo sgranato** veniva da qui: a Leggera ogni punto calcolato ne copriva nove dello schermo, e l'automatico poteva scendere fino al 27% per lato. Non c'era un minimo.
- **Alla prima apertura** si scaricavano 198,5 MB in anticipo, mentre si giocava.

## Decisioni
- **Un minimo di punti** (`mano` in `src/qualita.js`): 1,75 per punto della pagina a Media, 1,5 a Leggera. Scelto guardando la stessa inquadratura ferma a 1,12 · 1,4 · 1,75 · 2 · 2,25 · 3: a 1,4 bastoncini e zaino hanno ancora la scaletta, a 1,75 no, oltre si guadagna poco. Le scritte sono sempre alla risoluzione piena.
- **Si scende di passo, non di punti** (`src/ritmo.js`): sul telefono 60, poi 40 (schermi da 120), poi 30, sempre regolari. Per risalire si prova, e ogni volta che va male si aspetta di più. La grafica non sale mentre il passo è tirato, e se salendo costa fotogrammi torna indietro.
- **Scaricare solo quello che serve** (`corto=1` in `vite.config.js`): 40,6 MB alla prima apertura; il resto resta salvato la prima volta che si usa. In Impostazioni, Gioco, «Senza rete» scarica tutto. Sul computer niente di diverso.
- **Ombre con meno triangoli** (`src/ombre-magre.js`): un punto della carta è largo 4 cm, le maglie erano da millimetri. Solo telefono.

## Prove
`prove/ritmo.mjs`, `prove/qualita.mjs`, `prove/impostazioni.mjs`, `prove/ombre-magre.mjs`; dopo `vite build`: `prove/telefono-offline.mjs`, `aggiorna-offline`, `voci-offline`, `tute-offline`.
Emulata: `bash strumenti/cellulare-qui.sh dopo`. Sul telefono di Fabio: indirizzo del gioco con `?provatelefono` in fondo, un minuto, si fotografa la tabella (`&minuti=15` per il caldo).
