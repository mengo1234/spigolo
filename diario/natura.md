# Natura: cielo, bosco, montagne, neve e sassi

## Giro del 26 dicembre 2026

**Nuvole.** I cumuli attorno all'orizzonte erano disegnati piatti sul cielo e in alto sembravano strisciati. Adesso sono otto nuvole scolpite nel vapore e illuminate da sei lati (`strumenti/nuvole.py`, tutto calcolato in casa, 113 KB in `public/cielo/nuvole.webp`), messe fra 8 e 42 km (`src/nuvole.js`): il sole ne accende il lato giusto a ogni ora, gli orli si sfilacciano piano, il vento le porta. Quelle sopra la testa restano su un piano, ma solo dove si guardano quasi in verticale.

**Bosco lontano.** Le file seguivano le curve di livello e i versanti parevano a terrazze: griglia girata, inclinazione e altezza diverse per ogni gruppo, verde più scuro con meno grigio, suolo del bosco meno nero.

**Alberi.** La neve sui rami era a pillole: coperta più larga, bordo sfrangiato fra gli aghi. Al piede il colletto era un piattino di carta: ora è un cono stretto contro la corteccia. Larice color paglia invece che rosa. Il legno non prende più la luce verde degli aghi in controsole. Un ramo puntato verso gli occhi si dirada invece di diventare un ventaglio scuro. I cespugli sono steli veri, non tre disegni incrociati.

**Montagne.** Sui versanti nudi ci sono i solchi della massima pendenza: neve nei canalini, erba e sasso sui fili.

**Neve e sassi.** Il vento lavora la neve a chiazze, prima c'erano righe uguali dappertutto. L'erba affiora a steli, non a macchie da mimetica. La pietra è gneiss grigio: la grana fine era proiettata in verticale e sembrava corteccia.

**Luce quasi da ray tracing, leggera.** Tre pezzi, in WebGL normale (niente che chieda schede particolari), ognuno un numero in `src/qualita.js`:
- `rimbalzo` (`src/finitura.js`): da ogni punto partono 6 o 14 raggi verso le cose vicine e ne riportano il colore, a un quarto di finezza. La neve al sole schiarisce il piede di muri e tronchi, un muro rosso tinge la neve.
- `contatto`: un raggio corto verso il sole, 6 o 12 passi, dentro la passata dell'ombra negli angoli che c'era già. Paletti, sassi e scarponi hanno l'ombra sottile che la carta delle ombre non vede.
- riflessi del lago (`src/acqua.js`, `specchio()`): i raggi camminano sul rilievo vero una volta sola, all'apertura; poi costa cinque letture per punto, solo sull'acqua, a ogni livello.
Leggera e media tengono i primi due spenti. Costi misurati solo in software: scheda AMD e telefono vanno provati sul vero.

Prove nuove: `prove/raggi-banco.html` e `prove/raggi-foto.mjs` (raggi spenti e accesi, con i tempi), `prove/nuvole-banco.html` e `prove/nuvole-foto.mjs` (le nuvole da sole, pochi secondi).

A neve: in `src/aperto.js` ho cambiato solo le ampiezze della neve ventata (`zona_`) e l'erba che affiora (`densa`, `fili`); gobbe, piste e solchi scavati non sono toccati.

A casa: due numeri nuovi nei livelli, `contatto` e `rimbalzo`, in `src/qualita.js`; vogliono `ao` acceso. A 0 sono spenti e non costano.

A stazioni: il torrente lo state rifacendo voi, qui non l'ho toccato.

**Che cosa resta debole.**
- Nessuno di questi voti arriva a 9: serve un altro giro sui pezzi segnati 7 e 8 in `voti-3d.json`.
- A un palmo dal ramo la neve si dirada a puntini (la dissolvenza davanti agli occhi) e si nota.
- La corteccia da vicino ha ancora scaglie troppo grandi e regolari; il ceppo è a righe.
- La neve in ombra nel bosco è molto blu, senza macchie di aghi e rametti caduti.
- Il ghiaccio di riva del lago non ha spessore.
- Guardati al banco e lasciati com'erano perché reggono: gettoni delle piste, regalo nel cubo, pupazzo, pedana, elicottero, motoslitte, lupo e volpe. Non rivisti in questo giro: auto, slitte, paletti, porte, segnaletica, stelle, i gettoni del mondo aperto.
- La velocità su una scheda vera non è misurata: qui si disegna col processore. In software le due passate nuove aggiungono dal 20 al 45% a ultra e dal 14 al 25% ad alta, su una scena piccola (tre misure, ballerine); nel mondo vero, dove il resto pesa di più, la quota scende ma non l'ho misurata.
