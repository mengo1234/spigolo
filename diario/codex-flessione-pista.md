# L'ultima spinta prima della sosta o dello stacco

Base di confronto `6ad7387`. In `src/gente-pista.js` una persona può scegliere una sosta quando il posto libero dista ancora 22–40 metri. Se ha appena spinto, azzerare subito la pattinata le riporta gli sci paralleli in un fotogramma. Il giocoliere aveva lo stesso scatto prima del salto, quando riprendeva velocità sul piano.

In `src/passo-pista.js` la spinta già iniziata prosegue con la stessa fase e si esaurisce in 360 ms, con velocità di raccordo nulla ai due estremi. Il peso torna fra le gambe, si riallineano le ginocchia e seguono i polsi e i bastoni. Restano 20 ms prima della fine della carica del salto. Si conservano la traiettoria, il ritmo di frenata, la gestione dell'arco, gli attacchi, la presa e le pose in volo. Due numeri in più per il figurante vicino, nessuna nuova geometria o lettura del terreno. Giocatore, fotocamera e tavola invariati.

## Prove

`node prove/flessione-pista.mjs` usa il corpo e gli attrezzi degli altri sciatori. Per confrontare con la revisione iniziale eseguire lo stesso file con `--misura` su quella revisione. Ogni riga riporta lo spostamento massimo in mm nel fotogramma del cambio, su entrambe le gambe e 16 istanti del ciclo. Si misura rispetto al gruppo che avanza sulla pista.

| Movimento | Hz | Ginocchio prima → dopo | Caviglia | Polso |
| --- | ---: | ---: | ---: | ---: |
| Piano 3,2 m/s | 60 | 167,1 → 16,0 | 238,4 → 20,5 | 422,4 → 33,2 |
| Spinta 4,7 m/s | 30 | 241,6 → 38,6 | 259,9 → 46,7 | 577,8 → 132,1 |
| Spinta 2,4 m/s | 120 | 217,4 → 8,0 | 257,3 → 9,5 | 555,5 → 12,8 |
| Curva 10 m/s | 60 | 37,1 → 17,3 | 4,4 → 4,4 | 57,7 → 25,9 |
| Preparazione del salto 5,4 m/s | 60 | 215,7 → 17,9 | 244,8 → 24,1 | 547,1 → 79,0 |

La prova segue anche i 400 ms successivi fra i livelli vicino e medio. Sui 4.544 campioni complessivi dei due lati, scarto fra riferimenti di caviglia e attacco e fra guanto e manico sotto 0,001 mm. Sono punti di aggancio sullo scheletro. La prova separata `appoggi-pista` ha controllato le suole su 34 stampi e 4.688 appoggi. Superate anche `passo-pista`, `presa-pista`, `gesti-pista`, `angolazione-sci` e `cambio-presa`.

## Riprese e limiti

`PORTA=5420 CHROME=… node prove/flessione-pista-studio.mjs percorso.jpg` su ciascuna revisione, col medesimo copione. Il figurante 6 scorre su un piano illuminato in Ultra. Le quattro immagini sono a −17, 0, +150, +350 ms dalla scelta della sosta. Ogni scatto controlla che il corpo sia visibile. Copione verificato qui solo con `node --check`. Le riprese WebGL sono affidate alla sessione principale.

Sul Pixel riprovare al rallentatore la pattinata verso il gruppo in sosta e la carica del saltino. A 30 Hz il polso può ancora fare 13 cm in un quadro durante la spinta. La massima flessione misurata nella carica profonda resta di 134°. Gli intervalli oltre 250 ms e gli stati esclusivi come le cadute continuano ad azzerare la spinta.
