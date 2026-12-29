# Polsi e spalle · curva e spinta

Ramo `codex/mondo-polsi`, copia esclusiva `codex-mondo-giocatore`. Main aggiornato a `1932b63fa6de804db51f5f7f03c969451c735f68` con presa `c44ed28b` già integrata nel ramo. Base immediata da dare al Mac per isolare il gesto `bebbd5e399a035ef8f3932ec0caef07d3ca1fa38`. Commit di ripresa con `git log -1 --format=%H -- prove/mondo-polsi.mjs`.

## Correzione

Il braccio restava dietro fino al 78% della spinta e tornava di colpo. L'interpolazione lineare delle direzioni produceva picchi quando i vettori si compensavano. In `src/anima.js` la spinta automatica descrive un arco, il gomito comincia a recuperare al 55% e l'omero al 60%. Il torace tiene conto del carico già dato dal passo. Al cambio di spigolo la spalla accompagna il braccio che punta e il polso si abbassa lungo una curva continua. In `src/sciatore.js` la punta automatica segue l'avanzamento della mano. In `src/presa-bastoni.js` il passaggio vicino alla verticale è raccordato su 45 mm. Scartata la prima variante di 115 mm che perdeva gli appoggi in curva. Nessun filtro sul segnale della fotocamera e nessuna modifica alla fisica della racchettata.

## Prove Windows senza browser

`node prove/mondo-polsi.mjs` superata. Massimi fra due fotogrammi a 60 Hz, misurati nello spazio del giocatore su 121 pose per sequenza. Prima con gli stessi moduli caricati da `fc565f8d` e opzione `--misura`. I moduli della posa sono identici nella base Mac successiva.

| Gesto | Spostamento polso mm | Rotazione omero | Rotazione guanto rispetto al polsino |
| --- | ---: | ---: | ---: |
| Curva | 92,10 → 76,40 | 5,10° → 4,45° | 9,17° → 8,78° |
| Spinta | 146,49 → 94,79 | 16,07° → 7,99° | 16,05° → 8,17° |
| Spinta rapida | 264,05 → 167,42 | 28,49° → 14,83° | 26,40° → 13,67° |

Impulsi invariati ai fotogrammi 23 e 83, a ritmo rapido 18 e 78. Verificati appoggio dei due puntali, presa, lunghezze e inversione immediata di una direzione misurata. In spinta la flessione massima resta 34,95°. La rotazione massima della linea delle spalle aumenta di 0,04° e 0,07° rispettivamente nelle due spinte. Superate anche `node prove/mondo-giocatore.mjs` e `node prove/presa-bastoni.mjs`.

## Riprese da verificare sui Mac

Tema `polsi`. Con i due server in successione su PORTA=5410, CHROME e ANGOLO=metal del coordinatore, eseguire `bash prove/mondo-foto-polsi.sh prima` e poi `bash prove/mondo-foto-polsi.sh dopo` dal checkout aggiornato. `prove/mondo-film-polsi.mjs` segue il copione Mac del coordinatore con camera fissa rispetto agli sci, pista al metro 200, Ultra e upscaling spento. Posa e racchettata dei rispettivi server a tempo fisso nella scena di gioco, senza avanzare sul pendio.

JPG in `prove/uscite/mondo/sequenze/{prima,dopo}-{curva,spinta,rapida}-%03d.jpg` da 000 a 120, selezione e tempi nella cartella superiore. Se presente il modulo del coordinatore `mondo-video.mjs`, produce anche `polsi.ivf`. Controllare da davanti la puntata in curva, dal fianco il recupero a 47–58 e 107–118, a tre quarti la spinta rapida a 18–36 e 78–96 con luce delle 16. Da verificare costo, scatti residui a ritmo massimo, compenetrazioni e resa in discesa effettiva. Script verificati sintatticamente, nessuna ripresa o valutazione locale.
