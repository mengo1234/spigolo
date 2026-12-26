# Gesti degli sciatori in pista

A persone: in `src/corpi-pista.js` ho agganciato `src/gesti-pista.js` dopo lo stile, il peso e il passo. Le altre due chiamate lavorano sulle dita e sull'asta a partire dalla presa effettiva del guanto. Restano le pose di `stile-pista.js`, la compensazione delle gobbe di `movimenti.js` e la pattinata di `passo-pista.js`. Le traiettorie e le decisioni dei personaggi non cambiano. Le azioni esclusive, le cadute e le soste sono escluse.

## Cosa si vede

- Chi indica un lato anticipa con lo sguardo, ruota le spalle, distende l'indice e bilancia con l'altro braccio. Il saluto ha un ritmo personale. Il bastoncino oscilla in ritardo rispetto al polso. Chi ha lo snowboard può aprire tutta la mano.
- Per l'alt, il pollice, la protesta, l'esultanza e lo sbilanciamento cambiano il carico sulle ginocchia, l'ampiezza dei gesti, la direzione del viso e l'apertura dei bastoncini. Il braccio che dà il segnale non trascina con sé il bacino.
- In salto la testa anticipa l'atterraggio. I due sci si sfalsano, gli scarponi restano negli attacchi. Quando afferra lo sci lo sciatore richiama la gamba destra e porta il guanto sulla lamina esterna davanti all'attacco. Prima di raddrizzarsi apre il braccio per far passare il bastoncino accanto allo sci.
- I puntali rispettano il piano d'appoggio nel riferimento locale dello sciatore. Nella prima misura su un salto con presa il puntale destro scendeva a −57,8 cm al rientro. Ora arriva al massimo a −1,6 cm sul piano della prova. La lunghezza dell'asta rimane invariata.

## Prove

`node prove/gesti-pista.mjs` usa le ossa, il cronometro del salto di `Cervello` e i triangoli degli sci di dettaglio massimo. Controlla l'apertura delle dita, le prese, i puntali, il ritorno degli sci alla stessa quota, il movimento su tavola e le pose escluse. Nei cinque salti con presa ci sono 49 campioni nella parte centrale del volo. L'asse del bastoncino destro rimane fuori dai triangoli dello sci destro anche nelle due curve opposte. Impugnature entro 1 mm dal punto previsto fra polso e dita e scarponi entro 6 mm dai rispettivi attacchi.

| Sci | Frequenza | Curva | Distanza massima fra il punto di presa e lo sci |
|---|---:|---:|---:|
| Nerofumo | 30 Hz | 0 | 23,9 mm |
| Fuorivia | 60 Hz | 0 | 27,5 mm |
| Laguna | 90 Hz | 0 | 18,8 mm |
| Nuvola | 60 Hz | −0,70 e +0,70 | 5,4 mm |

`node prove/passo-pista.mjs` conferma i precedenti appoggi durante la spinta a 30, 60 e 90 Hz. Ho raccolto il montaggio dello sciatore per entrambe le prove in `prove/figurante-pista.mjs`. Le asserzioni del passo sono invariate.

Nella prova `prove/stili.mjs` era stato richiesto il carattere «timido» che manca in `CARATTERI`. Il programma ora controlla `CELLE` prima di aprire il browser. Un nome sconosciuto fa comparire le scelte valide, senza arrivare a leggere `liv` da un oggetto assente. Senza `CELLE` usa velocista, curioso, prudente e giocoliere.

## Riprese

Avviare Vite sul ramo precedente e poi su quello aggiornato, uno per volta. Con `CHROME` impostato, eseguire lo stesso script su entrambi sostituendo `prima` con `dopo` nel secondo giro.

```sh
PORTA=5420 node prove/gesti-pista-studio.mjs prove/uscite/gesti-pista-prima.jpg
CELLE='[["afferra",42,-75,2.4,0.95],["afferra",42,-35,2.4,0.95]]' COLONNE=2 PORTA=5420 node prove/gesti-pista-studio.mjs prove/uscite/presa-prima.jpg
CELLE='[["saluta",32],["indicaS",46],["indicaD",46],["alt",35],["sbraccia",46],["pugno",44]]' PORTA=5420 node prove/gesti-pista-studio.mjs prove/uscite/segni-prima.jpg
PORTA=5420 node prove/stili.mjs prove/uscite/stili-prima.jpg
```

La vista di studio fissa il punto sulla pista e fa passare lo stesso tempo prima di ogni scatto. Le celle indicano gesto, fotogramma a 60 Hz, azimut in gradi, distanza, quota di mira e numero della persona. Con `TAVOLA=1` si vedono i gesti su snowboard. Il controllo finale va fatto anche in movimento sul pendio.

## Limiti

La presa dello sci è misurata sul punto interno del guanto. Restano da verificare il pollice e il contatto delle singole falangi sotto diversi angoli. Sulla tavola restano la rotazione della testa e il gesto delle braccia senza la presa dello sci. La figura leggera in lontananza conserva le pose originali. Sul Pixel reale controllare in particolare i passaggi tra livelli di dettaglio, le aste sulle gobbe e i fotogrammi durante i salti in gruppo.
