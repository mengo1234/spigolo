# Tinozza della festa allo Stub’n

A rifugi: in `src/terrazza.js` ho sostituito la funzione locale con l'import da `src/tinozza.js`. Restano intatti `acquaCalda`, il copione dei tre bagnanti, il vapore, l'ostacolo da 2,3 m e la posizione sulla pedana. Nessun intervento su `festa.js` o sui movimenti.

## Modello

- Trenta doghe in larice con coste smussate e fuga scura, venatura continua, umidità al piede e tracce d'acqua sotto il bordo. Il rivestimento interno segue il moto dell'acqua con una fascia di legno più scuro appena sopra il livello massimo. Il bordo chiaro è suddiviso in trapezi, con doppia fresatura e tappi sopra le viti.
- Tre fasce di ferro seguono le facce della botte. Hanno taglio lucido, orecchie e bulloni di trazione sul lato sinistro della scaletta. Le due pedate conservano le quote originali. Nel controllo con proiezione software ho aggiunto due montanti posteriori al telaio anteriore e piedini in gomma sotto ciascun lato.
- La stufa ha boccole in ottone per i raccordi, cerniere, sportello, presa d'aria, chiavistello, giunti del tubo e cappello aperto ai lati. L'altezza resta 1,90 m.
- Prima erano 1000 triangoli. Ora sono 4688 nella base e 2260 nei particolari delle stesse maglie di muratura. Il fondo e i coprigiunti hanno un profilo proprio. La prova verifica che il lavoratore non aggiunga un tronco e altre sessanta assi sopra quelle già costruite.

## Controlli

`node prove/tinozza.mjs` monta il copione dello Stub’n. Verifica le coordinate e l'orientamento dei tre bagnanti, l'ostacolo e il vapore. Segue 240 campioni dell'onda reale e misura la tenuta dell'interno con 360 raggi per ciascuna delle tre quote di 894, 900 e 906 mm. Tiene conto del disco a quaranta lati effettivamente disegnato.

Nella versione 577ed25 restava una fessura di 22,68–30,69 mm fra acqua e legno. Ora il disco entra sempre nel rivestimento, con margine minimo di 2,99 mm. La scaletta scendeva sotto il pavimento di 15,85 mm. Adesso gli otto piedi di scaletta e stufa toccano quota zero. Il bordo mantiene la quota di 1,04 m per i trenta settori.

Passano anche `node prove/braciere.mjs`, `node prove/sdraio.mjs` e `node prove/consolle-festa.mjs`.

Per riprendere la stessa scena con il vecchio e il nuovo server cambiare la porta e la cartella del copione.

```sh
PORTA=5420 LIVELLO=ultra node prove/tinozza-studio.mjs prove/uscite/tinozza-dopo vasca doghe cerchi stufa gradini basso alto ospiti
```

Le viste basso e alto riprendono i due estremi del moto dalla stessa camera. La vista ospiti include i tre personaggi del copione. Il controllo Node non certifica l'appoggio di ogni mano. Sul Pixel reale verificare il polso al bordo, il riflesso sotto il vapore, la lettura delle viti in movimento e il tempo del primo ingresso in festa.
