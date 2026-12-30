# Campanile di Sant’Andrea

Ramo codex/mondo-campanile, base 01fb7b9ee5e5ace0e644783a2e54a3562d5cf0c5. Censimento strumenti/censimento-3d.mjs, gruppo chiesa, voce campanile. Controllati CANTIERE, note del giro e diari, novità, PR, sovrapposizioni e differenze rispetto alla base comune dei rami Claude, inclusi rifugi, strade, giornata e unito. Unico sorgente src/chiesa.js. Restano fuori paese.js, edifici di Claude, stazioni, rifugi, percorsi e materiali condivisi.

## Scelta e intervento

Prima, le otto aperture voltate finivano su rettangoli di buio, con un contorno curvo limitato al piano di facciata. Il quadrante perdeva bordo e lancette quando spariva il gruppo 1. Il nuovo intradosso riprende le quattordici corde di ciascun arco e scende fino al fondo. Cornici e soglie in lastre, frangisuono in legno a doghe inclinate con fessure aperte sul fondo scuro. Bordo, dodici indici, perno e lancette fisse rimangono nel gruppo principale del modello di isolato. Conservati posizione, orario rappresentato, guglia, frontoni e proporzioni della chiesa di Racines già nel gioco. Senza una foto reale di dettaglio verificabile, profilo delle lamelle, ghiera e finiture sono stime originali.

## Riscontro locale

- `node --max-old-space-size=256 prove/mondo-campanile.mjs` confronta il checkout prima del Mac o, in locale, il sorgente da Git. Genera la chiesa senza muretti e croci del camposanto. Verifica impronte, soglie, seme dei colori successivi e gruppi. Raggi frontali sulle quattro facce per 64 doghe, 64 fessure, 8 archi e soglie, 48 indici e 8 lancette.
- Triangoli generati prima della suddivisione da 21.330 a 22.818 (+1.488). Muratura principale +1.744, dettagli −256. Il gruppo principale proietta ombre. Verificare il costo reale, soprattutto dal fondo della valle. Nessun nuovo materiale di base o aggiornamento per fotogramma.
- Controlli di sintassi Node e Bash e due esecuzioni con --secco. In memoria, camera prospettica su terreno piano e posizioni della mappa, cella e quadrante in campo nelle 24 viste. Diametro frontale stimato del quadrante di 31 px dalla strada e 21 px dal parcheggio, prima dello scorcio. Il controllo non rileva alberi o edifici interposti.

## Mac del coordinatore

Tema `campanile`, base sopra oppure commit di integrazione immediatamente precedente. Lanciare dal checkout dopo, prima col server della base e poi con quello aggiornato sulla porta 5410, come in mondo.yml.

```sh
bash prove/mondo-foto-campanile.sh prima
bash prove/mondo-foto-campanile.sh dopo
```

Ultra 1920×1080 nativo, Metal. Confrontare in prove/uscite/mondo/{prima,dopo}-campanile le viste strada, parcheggio, sagrato e cella alle 12 e alle 17.5. Le prime tre hanno quota di passante. La quarta studia la cella in quota. La sequenza di 16 JPG attraversa il fronte di giorno a scena ferma. Controllare profondità dei vani, contrasto del quadrante, aliasing e ostacoli. Il copione confronta camera, mira, profilo e risoluzione e scrive campioni.json con 7 tempi sincronizzati per vista fissa e contatori del renderer. Non è un benchmark di partita. Resta invariato il modello lontano oltre la soglia dell’isolato. Nessun browser, workflow, voto o pubblicazione su main da questa copia.
