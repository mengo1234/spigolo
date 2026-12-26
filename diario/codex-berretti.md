# Berretti e copricapi

A persone: in `src/berretti.js` e `src/copricapi.js` ho conservato gli abbinamenti di `LANE`, i disegni di Claude punto per punto, le trame, gli attacchi, le scale e le firme pubbliche. Non ho modificato caschi, teste, capelli o guardaroba.

## Forme

- Sul cappellino ho chiuso il bordo tra fodera e calotta, l'asola e i lati della visiera. Il nastro da 14 mm gira sul traversino della fibbia. Sugli spicchi laterali e posteriori ci sono gli occhielli ricamati, sulla visiera due impunture. Gli occhielli hanno un fondo scuro incassato.
- Il cappuccio forma una breve visiera sulla fronte e si raccoglie attorno al cordino e al collo. Ho sagomato la patta sotto il mento, i due terminali e il pannello centrale.
- Le otto riprese in cima ai berretti si raccolgono in un punto. Nel morbido l'eccesso di lana ricade all'indietro. Le coste si comprimono sotto l'etichetta, che ora ha spessore e orli. Le trecce rientrano sotto il risvolto. Sulla fascia i due bordi sono ribattuti.
- I paraorecchi del norvegese hanno interno ed esterno raccordati, passamaneria, legature e nappe. Il pompon sul casco e quelli senza casco usano la stessa disposizione a mazzetti, con fili di lunghezza diversa che cedono in punta. Il rosso sul casco forma sei pieghe al laccio.
- Queste forme si costruiscono alla creazione dell'oggetto. Nessuna elaborazione aggiunta per fotogramma. Ho usato una tabella locale degli angoli del bordo, e ridotto le suddivisioni della fodera sotto il cappellino e nella zona interna del cappuccio. Rimangono da uno a quattro gruppi di disegno per capo come prima.

## Misure

`node prove/berretti-misure.mjs` superato. Costruisce i modelli veri con una tela 2D simulata. Controlla indici, valori finiti, normali, ingombri, triangoli, asola, spazio per la testa e posa delle etichette. Copre i tre dettagli degli otto cappelli, i quattro del pompon sul casco e le quattordici varianti di berretto e fascia della folla a tre larghezze distribuite tra le varianti.

Nei 171 campioni il davanti dell'etichetta dista dalla maglia da 0,4 a 2,8 mm contro −0,5 e 6,3 mm estremi sulla base. I fianchi ora rientrano per 3,4 mm. Il margine minimo tra la calotta e il profilo di riferimento è 2,7 mm sui raggi a quota 62 e 80 mm. La verifica con i capelli e le geometrie dei singoli volti resta visiva.

| Triangoli vicini, medi, lontani | Prima | Dopo |
| --- | --- | --- |
| Cappellino | 27028 / 5992 / 1256 | 22654 / 5172 / 1268 |
| Cappuccio | 14676 / 5366 / 1068 | 13756 / 4994 / 1076 |
| Norvegese | 73592 / 15272 / 1728 | 73560 / 14272 / 1728 |
| Pompon | 68904 / 11452 / 1632 | 68952 / 11500 / 1632 |
| Trecce | 114152 / 22876 / 1632 | 114200 / 22924 / 1632 |
| Marinaio | 47424 / 8128 / 1440 | 47472 / 8176 / 1440 |
| Fascia | 21504 / 4096 / 768 | 21552 / 4144 / 768 |
| Morbido | 40192 / 6272 / 1152 | invariato |
| Pompon sul casco | 93024 / 41700 / 17115 e 9177 per la folla lontana | invariato |

## Riprese da fare

Nella copia con lo studio, sul server della versione di partenza e poi su quello aggiornato, uno per volta. Impostare `CHROME` sul browser installato. Lo studio usa `prove/teste.html`, la luce di gioco e i capi di serie.

```bash
PORTA=5420 node prove/berretti-studio.mjs prove/uscite/berretti-prima.jpg
PORTA=5420 node prove/berretti-studio.mjs prove/uscite/berretti-dopo.jpg
PORTA=5420 node prove/caschi.mjs
```

Per altre angolazioni, `CELLE` accetta righe JSON con tipo, azimut in gradi, distanza, alzo, spostamento verticale, dettaglio, persona e colori. Ad esempio per il profilo del maestro e il lato sinistro del cappuccio del giocatore

```bash
PORTA=5420 COLONNE=2 LATO=700 CELLE='[["cappellino",90,.66,.08,.03,1,"maestro"],["cappuccio",-65,.8,.08,-.02,0,"tu"]]' node prove/berretti-studio.mjs prove/uscite/berretti-profili.jpg
```

Sul Pixel controllare il primo incontro con più berretti a trecce, il passaggio fra dettagli, la leggibilità dei fili in controluce e l'appoggio della maschera alzata. I lacci e le nappe restano solidali alla testa. Mancano ancora il confronto WebGL di questa revisione e le misure di fluidità sul dispositivo.
