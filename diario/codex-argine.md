# Recinto del bacino sopra la Rinneralm

A oggetti: in `src/acqua.js` ho conservato il percorso, la distanza dalla riva di 4,2 m e il margine di 2 m dalle piste. Il montaggio passa a `src/argine.js`. Acqua, scavo, collisioni e passaggi rimangono invariati. Nessun materiale importato dall'esterno.

I 64 pali della mappa restano al loro posto. Alla progressiva di partenza delle campate 1, 29 e 49 (indice da zero), il rilievo scavato presenta dossi fra due pali. Il nuovo montaggio rileva i tre dossi e vi pianta altrettanti sostegni. Lì la neve arrivava quasi al filo basso. Ogni filo passa negli occhielli a 55 e 105 cm, ha un diametro di 12 mm e due manicotti per campata. La sezione è comune alle campate adiacenti anche dove cambia la pendenza. La curva è un'approssimazione parabolica, con freccia proporzionale al quadrato della luce.

Da vicino i montanti istanziati hanno sezione irregolare, taglio obliquo, due fenditure nel legno, neve asimmetrica, fasce, golfari, rondelle e dadi. Legno e zincatura usano il materiale delle stazioni in `materia.js`. Da lontano rimangono il montante pentagonale da 20 triangoli con la neve sul taglio e i fili a linee spezzate. Si ricompongono solo gli indici e le matrici che scelgono le due versioni al cambio di fascia.

## Misure

`node prove/argine.mjs` usa il rilievo di Racines con ricucitura, spianate e scavo. Controlla la continuità dei sei vertici a ogni estremità del cavo, l'appoggio nel golfare, due varchi simulati e la presenza di ogni campata una volta sola durante i cambi di distanza.

- Il distacco minimo campionato dalla neve passa da 2,0 cm sul vecchio filo a 13,5 cm sul fondo del tubo. Lo scarto massimo fra occhiello e filo è 0,057 mm. La freccia massima è 11 cm.
- Prima il recinto intero richiedeva 1.280 triangoli e 128 segmenti per due chiamate. Ora da lontano ha 1.340 triangoli e 536 segmenti, sempre in due chiamate. Attributi, indici e matrici di tutte le versioni occupano 617 KiB.
- In prossimità si arriva a quattro chiamate per passata di colore. La tabella riporta i massimi osservati spostando la camera in successione su ciascuno dei 67 piedi dei pali, contando anche le maglie attive sull'altra sponda.

| Qualità | Raggio di ingresso a zoom 1 | Pali vicini | Triangoli |
| --- | ---: | ---: | ---: |
| leggera | 10 m | 4 | 9.276 |
| media | 13 m | 6 | 13.004 |
| alta | 16 m | 7 | 14.868 |
| ultra | 19 m | 8 | 16.732 |

## Riprese

Avviare il ramo da riprendere sulla porta indicata. Dalla copia con la prova eseguire `PORTA=5420 node prove/argine-studio.mjs prove/uscite/argine`. Le otto viste coprono gli attacchi, il dosso orientale e le viste frontali e radenti a 2, 8 e 40 metri. Con `QUALITA=alta` si ripetono in alta. Aggiungere `passaggio-{0..8}` dopo la cartella in Bash per la sequenza di avvicinamento. Lo studio usa le quote di gioco e una superficie di neve neutra.

Ho controllato le sagome con un rasterizzatore software. Restano da verificare in gioco, soprattutto su Pixel, le ombre sotto gli attacchi, il passaggio dal tubo alle linee e il tremolio dei fili contro la neve in movimento. Le misure geometriche non danno i tempi di rendering.
