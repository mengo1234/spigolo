# Nevicata · 28 dicembre · codex/mondo-neve

Copia esclusiva codex-mondo-natura, ramo nuovo da main. Base aggiornata 452690c9bf124a5c1fe21a41fdb05c40606e993c. Per ritrovare il commit usare git log -1 -- diario/mondo-neve.md.

## Scelta e difetto

Il difetto storico di neve/vestiti riguarda le pieghe dei polpacci. Il calcolo spaziale coperta usa la normale del tessuto in src/atleta.js, riservato. src/neve-addosso.js determina quantità e quota e non distingue le pieghe. Nessuna modifica a vestiti, gesti, materiali altrui o file occupati.

Ripiego concordato su neve/nevicata. Il riempimento progressivo dei solchi citato nel vecchio censimento è già richiamato da src/effetti.js in solchi.js e tracce.js. La riuscita visiva di quel riempimento resta da controllare. Intervento limitato a Fiocchi in src/nevicata.js.

- Dopo 1000 s il tempo dello shader tornava a zero, cambiando simultaneamente posizione a tutti i fiocchi. Ora in quel periodo ogni fiocco percorre un numero intero di volumi di caduta e conclude le tre oscillazioni. La velocità verticale è arrotondata con errore massimo teorico 0,026 m/s nel volume da 52 m. Lo spostamento del vento resta limitato grazie al periodo comune di 520 m dei tre volumi.
- La scia usava solo la velocità laterale e verticale della camera. Ora tiene conto della prospettiva in avanzamento e arretramento. Restano gli stessi semi in partita, conteggi, distanze, geometrie e limite di lunghezza. La formula aggiunge calcoli ai vertici e può cambiare la copertura dei pixel.

## Controlli Windows

node prove/mondo-neve.mjs su tre volumi e 128 velocità ciascuno. Confronto numerico a 60 Hz da 999,9833 a 1000 s, distanza minima periodica senza vento. Base caricata con git show e registerHooks, 384 campioni oltre 4 cm, massimo 25,718 m. Dopo 0 oltre soglia, massimo 0,02648 m. Controlli aggiuntivi su prospettiva, riavvolgimento del vento e 24000 istanze. È una riproduzione numerica delle formule, non una lettura dei vertici GPU.

Superati node prove/nevicata.mjs (avviso ImageBitmapLoader in Node), sintassi JS, bash -n e glslangValidator sul vertex shader di Fiocchi con dichiarazioni GLSL ES 300. Fetch, merge, novita, PR e sovrapposizioni senza conflitti pubblicati. Nessun browser, build o workflow avviato qui.

## Ripresa sul Mac del coordinatore

Nell’harness di origin/codex/mondo-locale usare tema neve e come prima lo SHA del coordinamento immediatamente precedente all’integrazione, a parità di resto del gioco. Il job esegue node prove/mondo-neve.mjs sulla versione nuova e bash prove/mondo-foto-neve.sh prima e dopo sui rispettivi server. Le due serie finiscono in prove/uscite/mondo/{prima,dopo}-neve. Aprire ripresa.html con i JPEG accanto, oppure gli MP4 se ffmpeg è disponibile. I JSON riportano posizione, livello, conteggi e tempi con gl.finish.

- confine, mezzogiorno, camera ferma a (-538,-500), 1,80 m dal suolo, 60°, FOV 62°. Guardare i fotogrammi 09 e 10 e confrontarli con 08 e 11. Il passaggio dal 19 allo 00 è solo la ripetizione del filmato.
- corsa, ore 16, stessa direzione a 18 m/s, verificare ai bordi che le scie si aprano senza diventare strisce invadenti. Entrambe le prove usano Ultra senza upscaling, un seme fisso per i fiocchi, vento nullo per il sistema dei fiocchi, 20 fotogrammi a 60 Hz riprodotti a 10 Hz. Il resto del mondo può variare. Verificare anche la resa con vento e il costo nel gioco normale.

Controllo visivo, tempi effettivi, voto, integrazione e pubblicazione restano al coordinatore.
