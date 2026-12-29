# Lettori, tornelli e accessi al nastro

A rifugi: in `src/stazioni.js` ho raccordato le partenze di valle ai due moduli nuovi. Restano il nastro, le corsie di attesa, il portale, i cartelli numerati, la cassa con scritta, tasti e pulsante, l'orologio e il tappeto forato della cabinovia. Invariati i dati di collisione e i percorsi di `figuranti.js`.

## Riferimenti e intervento

- [Cabinovia, vista 40](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano40). Il lato dell'imbarco coperto mostra i pannelli argentati su montanti, il lettore laterale a finestra scura e bocchetta gialla e il tornello con tre aste. Ho mantenuto i tre corridoi disponibili nella stazione del gioco. Le aste sono estese a sinistra e ripiegate nelle due corsie percorse dai passeggeri con gli sci in spalla. Nessuna foto viene incorporata nel gioco.
- [Enzian, vista 106](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano106). La coda copre parte dei meccanismi. Le misure dei battenti, le spie e il disegno dei lettori sono ricostruzioni coerenti con le corsie del gioco. Le spie indicano disponibilità e la ricarica è scenografica.
- `src/varchi-skipass.js` costruisce le teste dei lettori con cornice, vetro e visiera, i supporti dell'antenna, le piastre avvitate, il tripode e le finiture del terminale. Le parti fisse si fondono con le altre minuterie della stazione. Sui livelli leggera e media ho ridotto le sezioni curve e i dettagli piccoli.
- `src/cancelli-nastro.js` allinea le ante ai posti effettivi della fila. Sulla otto posti Enzian il passo scende da 650 a 515 mm. L'istante di apertura deriva dalla posizione della fila base e di quella ravvicinata. Una sola maglia in più per il nastro, nel livello vicino dei lettori. Due coefficienti ruotano posizione e normale di tutte le ante intorno ai rispettivi perni, anche nelle ombre.

## Misure

`node prove/varchi-skipass.mjs` controlla su quattro profili le luci dei varchi, la visibilità dello schermo, la bocchetta, il fianco delle antenne e i morsetti con raggi, i perni e le normali in movimento, il passaggio tra le due rappresentazioni dei passeggeri, i ritardi della fila e le traiettorie verso la cabina. La prova misura gli assi dei passeggeri. Restano da verificare gli ingombri laterali di gomiti, sci e zaini in gioco.

`STAZIONI=1 LIVELLO=ultra node prove/varchi-skipass.mjs` costruisce anche quattro partenze con la fusione reale e verifica il livello di distanza. Ripetere con `LIVELLO=leggera`. Conteggio dei triangoli di tutte le maglie della partenza, comprese le sagome d'ombra e i livelli di distanza, a suolo piano. Le cifre prima provengono dalla stessa costruzione su 6a94888.

| Partenza | Prima | Leggera | Ultra | Maglie prima / dopo |
|---|---:|---:|---:|---:|
| Enzian | 173324 | 172988 | 181358 | 22 / 23 |
| Rinneralm | 166976 | 166872 | 173334 | 22 / 23 |
| Malga Calice | 130166 | 130294 | 134848 | 19 / 20 |
| Racines-Giovo | 189344 | 194232 | 196976 | 24 / 24 |

## Confronto in gioco

Dalla copia con il copione nuovo, puntare al server prima e poi al server dopo, senza cambiare le inquadrature. Le viste sono facoltative e l'elenco di base resta invariato.

```sh
PORTA=5420 LIVELLO=ultra node prove/stazioni-studio.mjs prove/uscite/accessi-dopo pass-ovovia pass-tornello pass-schermo pass-enzian pass-lettore pass-piastra pass-varco pass-ricarica
```

Sul Pixel reale controllare il primo ingresso nell'area della stazione, la fluidità della coda, l'ombra dei ferri e la stabilità del simbolo della tessera in movimento. Il conteggio geometrico non misura i tempi GPU.
