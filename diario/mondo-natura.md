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

## Bosco / specie · seconda consegna

Ramo codex/mondo-natura. Prima del profilo usare 102444c208a9061b971d61999cc5466306358f3e, che comprende i rametti 69051f22 e main 1e204c16. Il commit successivo si trova con git log -1 -- src/bosco-specie.js.

Nel foglio storico prove/fogli/rifugi-30-specie.jpg, ultima coppia lungo la strada, si ripetono fusti dritti con palchi conici. La semina assegnava lo stampo 3 a larici, latifoglie e alberi secchi cambiando solo la tinta. Nei dati grezzi ci sono 9803 latifoglie prima dei filtri del gioco.

In src/alberi.js e src/bosco-specie.js la specie rilevata 3 mantiene il legno e i rametti, raccorcia i rami bassi e allarga quelli medio-alti con una quota di raccordo diversa per albero. Il segno della tinta distingue la specie senza nuovi attributi. Il colore visibile resta quello precedente. src/palchi.js ripete il calcolo ai punti di contatto. src/alberi-lontani.js applica la deformazione inversa e calcola il coseno dell’inclinazione una volta per vertice anziché per pixel. Restano gli stessi stampi, indici, istanze, texture, distanze e passaggi. La formula prende il posto della prima oscillazione di larghezza. Nessuna misura dei tempi GPU qui.

- node prove/bosco-specie.mjs controlla semina, raccolta, cartelli, inserimento della formula nei materiali e 1088 campioni teorici di raggio. Rapporto delle somme 0,902 rispetto al profilo del larice. Non misura pixel né FPS.
- node prove/mondo-natura.mjs conferma le 18 facce dei rametti senza inversioni né assenze. glslangValidator ha accettato la funzione isolata in un vertice e un frammento GLSL ES 300. Controlli di sintassi Node superati. Nessun browser, build o workflow su Windows.
- Su Mac usare lo stesso prove/bosco-specie-gioco.mjs del nuovo commit anche sul prima, con CHROME impostato e gioco servito sulla porta 5410. Eseguire node prove/bosco-specie-gioco.mjs prima e poi col prefisso dopo. Ultra, upscaling spento, 1920×1080. Il programma cerca intorno a (-687, -626) un esemplare vivo di 9–16 m con un corridoio libero da tronchi. Verificare che coincidano x, z, h, dx e dz nei log e che non ci siano ostacoli a coprirlo. Foto a 8, 20, 40 e 65 m, conteggi di triangoli e chiamate. Ripetere a parità di meteo e luce, anche in controluce, e misurare il tempo GPU nello stesso tratto col banco del coordinatore.
- In movimento cercare gradini o tagli sul bordo della chioma, variazioni di tinta, disallineamenti tra rametti e rami mossi al passaggio, soprattutto nel cambio verso il cartello. Rimane il tronco centrale del larice, senza una vera biforcazione del fusto. Come la variazione originale la nuova sagoma si applica sopra 5 m di altezza e sfuma sul cartello tra 40 e 112 m. Oltre resta la foto dello stampo comune. La resa nel gioco e il costo effettivo attendono la verifica indipendente.

Nuovo fetch, merge, novita, PR e sovrapposizioni sui sette percorsi senza conflitti pubblicati. CANTIERE, giudizio, integrazione e pubblicazione al coordinatore.
