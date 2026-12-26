# Appoggi degli sciatori in pista

Base sincronizzata `5091fb6`. Intervento sui figuranti vicini in pista. I movimenti di chi gioca, la fotocamera e i piedi di chi cammina o viaggia in impianto restano invariati.

## Riscontro

Con gli scarponi procedurali di Claude il battistrada parte a zero. Sullo sci adulto la vecchia suola finiva a 36 mm mentre il piano d'appoggio da vicino è a 56 mm davanti e 55,4 mm dietro. Su una tavola Cresta la stessa misura era 64 mm contro i 33,65 mm dei tamponi. Lo spoiler della tavola a media distanza era ripiegato per il trasporto. L'orientamento cambiava di circa 23° fra i due livelli.

- In [corpi-pista.js](../src/corpi-pista.js) la caviglia segue l'appoggio dopo l'interpolazione dei movimenti. L'angolo di riposo arriva dal modello dello scarpone. Durante le cadute il piede resta con la gamba se si sgancia uno sci. Sulla tavola entrambi i piedi seguono l'arco descritto dai due attacchi, anche in aria. La tavola corta conserva gli attacchi a 27 cm dal centro, gli sci dei piccoli scalano con il loro modello.
- Le taglie estreme dello scarpone da sci si raccordano alla lunghezza della piastra lungo l'asse del piede durante la cucitura. La correzione raggiunge lo zero sotto il gambale. Le fibbie seguono lo scafo. Nessuna modifica alle pedule coi lacci.
- In [attrezzi-gente.js](../src/attrezzi-gente.js) gli stampi calzati a media distanza hanno il piano di quelli vicini, incluso l'appoggio ribassato da salita a 54,5 mm. Sulla tavola gli spoiler rimangono alzati e i piedi divergono alle due distanze. Lo stampo da trasporto è separato. Stesso numero di triangoli per ciascun modello. La variante indossata occupa una voce nella cache condivisa per disegno e livello dove serve.

A persone: mantenuti i nuovi scarponi di scarpe-gente.js, adattati solo attraverso la foggia degli sciatori in pista. Nessuna modifica allo scheletro condiviso.

A oggetti: aggiunta una variante calzata opzionale di geometriaGente. La forma per attrezzi portati, rastrelliere e impianti resta quella originale.

## Verifiche Node

- `node prove/appoggi-pista.mjs` controlla per intersezione dei triangoli 34 stampi, quattro profili grafici, adulti e bambini, curve, cadute, sganci e sosta. Su 4.688 appoggi e 312.924 vertici del battistrada lo scarto massimo verticale dal piano di riferimento anteriore è sotto 0,001 mm, il disassamento laterale massimo è 1,343 mm. Il pedale posteriore ribassato degli sci alpini conserva i suoi 0,6 mm. Verificati anche 176 casi di scarpone destro libero. Per la tavola si inverte il verso di marcia rispetto alla discesa in mondo, così precede prima un piede e poi l'altro. La folla ha una sola posa di base, le due guardie del giocatore non sono state modificate né provate.
- `node prove/passo-pista.mjs` supera le soglie originali a 30, 60 e 90 Hz. Scarto massimo del puntale del bastone in appoggio 0,13 mm.
- `node prove/gesti-pista.mjs` supera le soglie originali. Selezione dello sci come nella pista, distanza massima palmo-sci 27,8 mm durante la presa.

Resta da osservare il passaggio fra figura leggera e corpo dettagliato in movimento su PC e Pixel. Per il controllo visivo seguire di lato uno sciatore e uno snowboarder fra 1 e 7 m nel profilo alto, in curva e durante lo sgancio. Verificare anche la neve presso il tallone, la luce sotto le fibbie e l'ala dietro il polpaccio nella tavola. Le misure Node sono nelle coordinate degli attrezzi e non misurano il contatto fra neve e soletta né i tempi di disegno.
