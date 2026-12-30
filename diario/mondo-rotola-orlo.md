# Orlo nel rotolamento

Ramo codex/mondo-rotola-orlo da cbba789f. Origin/main 01fb7b9e incluso. Preflight iniziale e finale con fetch, merge, novita.sh, PR e sovrapposizioni, controllati i rami e il CANTIERE del coordinatore. Unico sorgente di gioco modificato src/bacino-sagome.js.

## Causa e intervento

Fra due pose corrette il morph lineare segue la corda del movimento. Nei passaggi fra fianco raccolto e disteso il pannello posteriore tagliava il bacino e l'attacco della coscia. Davanti, la calotta della cintura già sollevata attraversava il pannello che rientrava verso il ventre. Sulla tavola, attorno alla posa 7, alcune facce del bordo arrivavano anche a puntare contro la somma delle normali interpolate.

La forma in precalcolo lascia più stoffa dietro in funzione del numero di cosce raccolte, rastrema la calotta interna sopra la vita e limita il rientro davanti quando entrambi i femori tornano alti in avanti. Sulla tavola distingue il busto trasversale dalla seduta frontale. Nessuna modifica a pesi, tempi, animazioni, selezione dei livelli o shader. Stessi indici e UV. Nessuna elaborazione aggiunta per fotogramma.

## Prove Node 24, una alla volta

```sh
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs --passaggi
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs --passaggi --fitto
node --max-old-space-size=384 prove/mondo-incroci.mjs
node --max-old-space-size=256 prove/mondo-fianco-leggero.mjs
```

Stessa misura geometrica sugli ottavi di scia, taglie 0, 2, 5, 8 ai tre livelli. La prova ora richiede zero anche per rotolamenti e spinte. Per la base ho caricato con registerHooks il solo bacino-sagome.js di cbba789f e usato --misura.

| Passaggio | Campioni con incroci prima | Coppie prima → dopo |
| --- | ---: | ---: |
| Sci 6→7 | 27 | 273 → 0 |
| Tavola 7→8 | 15 | 208 → 0 |
| Sci 8→9 | 37 | 190 → 0 |
| Tavola 5→6 | 3 | 31 → 0 |
| Sci 7→8 | 2 | 2 → 0 |
| Totale su 420 | 84 | 704 → 0 |

Zero in 615 statiche, 360 transizioni ordinarie e 189 spinte. Aggiunti 1.440 campioni fra gli ottavi (passo 1/32), da 249 casi con 2.125 coppie a zero. Sulle 1.860 interpolazioni di rotolamento le discordanze fra il prodotto vettoriale degli spigoli e le normali interpolate delle facce dell'orlo scendono da 39 a zero. Sulla tavola 8 erano 12 a LOD 0 in 6→7, 22 a LOD 0 e 5 a LOD 1 in 7→8. Il conteggio è per faccia e campione.

Controllo storico di 528 combinazioni con tutte le 824 coppie risolte e profondità residua zero. Confronto con cbba789f su tutte le combinazioni. Identità completa su 492. Le 36 interessate sono sci 7, 8, 9 sulle tre taglie e tavola 5, 7, 8 ai tre LOD. Gambe identiche ovunque, solo giacca in sci 9 e tavola 7. Verificati integrità, orientamento, assenza di nuove direzioni scoperte alle sonde statiche e spostamenti massimi di 65 mm sulla giacca e 60,21 mm sulla calotta. Raccordo del fianco invariato ai frame 45, 90 e 135.

## Limiti e riprese

Controllare il volume dietro e la continuità del bordo in sci 0 e 2 da 6 a 7 a 3/8 e in tavola 8 da 7 a 8 a 4/8 e 5/8. Controllare anche la zona frontale in sci 8→9 e tavola 5→6, più la luce in tavola 6→7. Le prove campionano il movimento e includono contatti nascosti. Non certificano tempi continui, resa o costo Mac. Nessun browser o workflow avviato.
