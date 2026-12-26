# Sguardo della gente al banco e in pista

Restano i volti originali del gioco, entrambi i crani e le tre pelli. `src/sguardo-gente.js` segue l'angolo fra testa e palpebra. Alla chiusura il bulbo rientra al massimo di 1,6 mm e il bordo scende di altri 1,2 mm secondo i suoi pesi. Lo stesso movimento vale per il colore e l'ombra. L'iride conserva la tinta della persona e riceve filamenti fini che si attenuano con la distanza. I due riflessi sulla cornea dipendono dalla luce presente, dalla vista e dalla chiusura dell'occhio.

Il rilievo su arcata, fronte e contorno occhi segue i movimenti delle sopracciglia e del sorriso. Il contributo aggiuntivo all'occlusione è limitato all'8% di ciascuna piega piena. Le coordinate del dettaglio terminano prima delle labbra. Nessuna variazione al colore della bocca, alle pose o alla risposta della fotocamera.

A persone: `src/persone-corpo.js` usa il modulo sui volti e riutilizza il canale della piega del vestito, libero sulle teste. Il movimento aggiuntivo riguarda il livello 0. Solo i vertici interessati leggono le matrici aggiuntive, senza nuove trame né operazioni JavaScript a ogni fotogramma. In `src/corpi-pista.js` il filtro conserva anche le sopracciglia, prima presenti solo in rifugio. Il costo in pista è di 244–728 triangoli nel solo livello vicino, nella stessa maglia. Da livello 1 in poi il costo geometrico aggiunto è zero.

In `src/capelli.js` i peli delle due fasce dell'arcata convergono al centro e si accorciano alle tempie. La tinta 4 dei capelli ne distingue il riflesso. Su testa tu seme 0 la mediana della larghezza alla radice passa da 0,88 a 0,71 mm, alla punta da 0,22 a 0,12 mm. Lo scarto mediano del centro del pelo dalla linea retta passa da 0,10 a 0,30 mm. Restano 720 triangoli. Sull'altro cranio e seme 1 restano 320 triangoli.

## Verifiche

```sh
node prove/sguardo-gente.mjs
node prove/capelli-vicini.mjs
node prove/ciocche-dialoghi.mjs
PORTA=5420 L=610 A=480 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/sguardo-gente.studio prove/uscite/sguardi.jpg 3
```

Per confrontare le stesse pose, usare lo stesso copione sulle due porte di studio. Il copione isola le teste del guardaroba con i veri parametri del personale del banco e di due sciatori. L'ultima posa è il battito della cameriera 28. I copricapi separati e gli abiti di servizio si controllano con il copione di `diario/codex-capelli.md`.

La prova numerica rasterizza da davanti con passo di 0,25 mm, usando le matrici scritte da Posa. Prima, sull'occhio sinistro della cameriera 3, restavano 37,3 mm² esposti al 75% del battito e ripassavano a 60,4 mm² alla chiusura. Sulla sciatrice 26 restavano 67,8 mm². Ora in 234 campioni su nove persone, entrambi gli occhi e 11 fasi del battito, l'area diminuisce sempre fino a 0 mm². A palpebre chiuse resta a zero anche nelle due prove laterali a ±22°. La misura ripete la formula dello shader su CPU. Provate separatamente la compilazione e il collegamento dei programmi Three di colore e profondità in GLSL ES su Mesa.

Da verificare su Pixel il primo caricamento dello shader, la leggibilità dei riflessi in ombra e l'effetto degli occhiali alzati. Restano da controllare le viste molto oblique e il battito con la testa completamente reclinata.
