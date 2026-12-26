# Camminata sulle terrazze e sulla neve

A persone: in `src/persone.js` associo al corpo la scarpa scelta dal guardaroba. In `src/movimenti.js` aggancio `src/scarpe-passo.js` dopo i canali delle catture e nel calcolo dell'appoggio e del passo.

Il guscio rigido permette meno flessione alla caviglia. Per compensare, chi indossa gli scarponi da sci fa passi più corti, apre un po' le punte e sposta il peso da un fianco all'altro. La pedula continua a piegarsi sulle dita. La suola rigida ruota sulla punta o sul tallone alle distanze prese dal modello di `scarpe-gente.js`.

In `festa.js` il gruppo conserva larghezza e profondità della pedana. Il passo usa le stesse coordinate locali e lo stesso margine di 2 cm. La transizione avviene sulla lunghezza di una suola. Fuori, le ginocchia salgono di più e il tallone trasmette meno colpo alle spalle. Le quote dei piedi arrivano ancora da `suoloDi`, con la neve letta dal terreno e dai piazzali. La velocità lungo la via e le catture di camminata e corsa sono invariate.

## Misure

`node prove/appoggi-pedule.mjs` controlla per 990 fotogrammi i vertici disegnati a ciascuno dei quattro livelli sul percorso del servizio con due soste e le svolte. Il massimo affondo dello scarpone passa da 17,59 a 2,05 mm rispetto ad a7100e4. Da vicino i fotogrammi oltre 1 cm scendono da 179 a zero. Il massimo affondo delle due paia di pedule passa da 2,52 a 0,49 mm. Le soglie per l'affondo ora sono 2,5 mm e 1 mm.

`node prove/andatura-neve.mjs` confronta 8 secondi a 0,85 m/s. L'alzata è la quota massima del punto di appoggio durante il passo, l'angolo è la massima inclinazione della suola.

| Scarpe | Fondo | Passi | Alzata | Angolo |
|---|---|---:|---:|---:|
| Pedule | Legno | 18 | 41 mm | 31,32° |
| Pedule | Neve | 19 | 54 mm | 28,00° |
| Scarponi | Legno | 20 | 50 mm | 13,30° |
| Scarponi | Neve | 20 | 63 mm | 10,16° |

Otto personaggi a 12, 30 e 60 Hz si alzano, salgono dalla neve su una pedana, ne scendono e si risiedono. In 8.290 campioni consecutivi di appoggio il punto fissato dalla cinematica resta fermo. La prova geometrica sui vertici è separata e riguarda il tavolato piano. Con la stessa inizializzazione delle scarpe in memoria passano anche `scatto-seduto`, `partenze-corsa`, `corsa-in-curva`, `gesto-vassoio`, `gesto-tavola` e `passi-ballo`.

## Limiti

Il guardaroba dei rifugi prevede due tipi di calzatura. Gli scarponi morbidi da snowboard appartengono al sistema distinto di `folla.js`, che ha già pose specifiche. I portatori di sci delle cabine restano invariati. Fuori pedana si distingue la neve dal legno senza stimare la profondità del manto. Sul telefono reale controllare di profilo le due persone che passano lungo il margine esterno della festa, le scarpe della cameriera alle svolte e le alzate da una panca.
