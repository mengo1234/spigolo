# Vegetazione · 28 dicembre · codex/mondo-natura

Base fc400c494b38298137a3c78ddd8e1801aa55e6ac. Prima correzione in src/natura-rami.js, funzione ramettoLegno. Il commit della modifica si recupera con git log -1 -- src/natura-rami.js su questo ramo.

La punta condivisa prendeva la normale del dorso anche sotto il rametto. Ora la normale segue l’asse del legno. Per gli steli verticali il riferimento della sezione è fisso e il controllo della lunghezza usa le tre dimensioni. Restano quattro vertici e tre triangoli per rametto, con gli stessi pesi di movimento. I segmenti verticali prima omessi aggiungono geometria se presenti. Nessuna modifica alla neve. Il generatore è condiviso anche con arbusti, mughi e rami staccati.

## Prova leggera

Eseguire node prove/mondo-natura.mjs. Per il prima usare lo stesso test sulla base. Sei direzioni sintetiche e un segmento nullo. Su base 9 facce generate, 3 rametti mancanti, 3 facce con almeno una normale rivolta all’interno. Dopo 18 facce, 0 mancanti, 0 con normali rivolte all’interno. Non è un conteggio delle occorrenze nella scena. Superato node --check src/natura-rami.js.

Fetch, merge, novita, PR e sovrapposizioni ricontrollati. Nessun conflitto sui tre percorsi pubblicati. Censimento 3D interrotto sulla base da «Voto senza modello stazioni di sera/luci». Eseguito il censimento animazioni e ripristinato il suo diario generato.

## Ripresa sui Mac per il coordinatore

Con server sulla porta 5410, CHROME impostato sul binario del Mac e profilo pulito con upscaling spento, ripetere su base e ramo cambiando ETICHETTA da prima a dopo.

```sh
export PORTA=5410 ANGOLO=metal LIVELLO=ultra ETICHETTA=prima
LATO=1920x1080 SOLO=albero,bosco node prove/alberi-gioco.mjs "$ETICHETTA-"
TIPO=0,3,4 L=640 VISTE=0.2,2,sotto,contro,20 node prove/alberi-vicino.mjs "$ETICHETTA-rami.jpg"
```

Gioco, vista albero a (-445, -437), occhi a 1,70 m, direzione 200°, FOV 62°. Bosco a (-538, -500), occhi a 1,80 m, direzione 60°. Il secondo script è un banco supplementare con distanze nominali dal bordo della chioma. Cercare il lato inferiore del legno in controluce, controllare che le punte non si schiariscano ruotando e confrontare il costo nei medesimi punti. Le foto del gioco non fissano da sole meteo e ora, da pareggiare nel confronto.

Restano da verificare in gioco luce, movimento, passaggi di dettaglio e prestazioni. Nessun browser, build o workflow avviato qui. Valutazione indipendente, integrazione e pubblicazione al coordinatore.
