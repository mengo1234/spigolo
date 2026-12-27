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

## La nevicata

Prima «nevicata» era solo nebbia con quattro puntini. Adesso nevica: fiocchi veri a ogni distanza, e la neve resta.

**Che cosa succede.** In due o tre minuti si imbiancano tavoli, staccionate, tetti, sassi, rami, giacche, zaini e caschi; in quattro la pista ha fino a 17 centimetri di fresca, fuori di più. Sotto i tetti resta asciutto. Chi corre se la scrolla di dosso, chi sta fermo o in seggiovia si imbianca, chi cade si pulisce.

**Come cambia la sciata.** La fresca in pista copre le righe del gatto e il ghiaccio, ci si affonda qualche centimetro, si frena un po' (58 → 50 km/h sulla stessa discesa), gli sci scavano i solchi e alzano la polvere come fuori pista. Quando smette, la pista torna battuta in qualche minuto; fuori la neve resta più a lungo.

**La neve si ricorda.** Dove passi resta pestata: sulla propria traccia si scorre meglio e ci si affonda meno, di fianco no; se intanto nevica ancora la traccia si riempie, anche alla vista (`riempi` in `solchi.js` e `tracce.js`). Appena caduta è farina, leggera, e resta un velo per aria; poi il sole la bagna: frena di più e fa grumi invece che fumo. Buttarsi troppo avanti col busto manda sotto le punte.

**Ci sbatti contro e la neve cade** (`src/scrollata.js`). Muri, cartelli, tavoli, staccionate, botti, gente, barriere: a ogni colpo la neve si stacca da quella cosa, che lì resta spoglia, e scende in tre modi: zollette e grani subito, altri grani per un secondo, e un velo di farina che va col vento. Cade anche a chi il colpo lo prende. Un'esplosione spoglia tutto attorno. Sotto un tetto, col sereno o appena scrollata non cade niente. I rami tengono la loro (`src/neve-rami.js`).

**Tutto si innevava, tranne i trasparenti**: il censimento ne ha trovati 97 (scritte dei cartelli, adesivi, vetri, funi). Ora la neve copre anche loro.

**Impronte sul legno** (`src/orme-legno.js`). Sulle terrazze la neve è un velo: lo scarpone la toglie con la forma della suola, l'orlo si alza e sotto torna il legno bagnato; sci e tavola lasciano strisce. Col sereno la neve portata sotto le suole resta nei primi passi, sempre meno, e si scioglie. Nevicando le orme si riempiono. È una carta che gira attorno a chi gioca, caricata a pezzetti; senza orme è spenta. Prova: `node prove/orme-legno.mjs`.

**A piedi sulle terrazze** (`src/terrazze-piedi.js`). Prima il bordo respingeva. Ora si sale dai varchi, un gradino alla volta; parapetto, tavoli e muri fermano.

**Il tasto «Tempo»** nella cartina: tempo vario, sereno, nevica, bufera, nebbia. Resta quello scelto.

**Un difetto mio, trovato qui.** Con lo sciatore in scena, ad alta e ultra comparivano quadrati neri: un granello di neve con un valore non valido, allargato dalla passata della luce riflessa. Nelle foto del giro prima lo sciatore era nascosto e non si vedeva. Tolto alla radice, con una guardia nelle passate, e `prove/nevicata.mjs foto` conta i punti non validi.

**Sottobosco.** Sotto gli alberi la neve ha aghi a chiazze e rametti; la nevicata li copre.

A neve: in `src/neve.js` si aggiunge la neve nuova a `d.fresca` e `d.fonda` e si toglie `d.gelo`; in `src/aperto.js` la copertura della pista (`nuova_`). Senza neve caduta i conti sono identici a prima.

A urti e botte: in `src/urti.js` `suona` fa anche cadere la neve; una riga in `src/mobili.js`, `src/armi.js`, `src/lotta.js` e `src/a-piedi.js`.

A rifugi: `terrazza` in `src/edile.js` annota le sue misure per chi ci cammina; `urtoMuri` in `src/appoggio.js` la salta per chi è già sopra.

A chi tocca la sciata e la camera: una riga in `src/libero.js` (`Giro.passo`), una in `src/a-piedi.js` e una in `src/scena.js` (`scuoti`) fanno sentire il vento della bufera; col tempo normale non cambiano niente.

A persone a piedi: in `src/a-piedi.js` la quota e i muri tengono conto delle terrazze; `src/passo-scarponi.js` sa se si è sul legno; in `src/festa.js` due funzioni in più, `pedana` e `cammina`.

A rifugi: in `src/appoggio.js` il manto attorno agli edifici sfuma anche verso l'interno dei muri; sotto una tettoia aperta (Kalcheralm) si vedeva tagliato a triangoli.

A persone: le giacche si imbiancano da sole (`MOSSO` in `src/luce.js`); i volti e gli interni vanno esclusi con il terzo numero di `insieme`, se serve.

A casa: un numero nuovo nei livelli, `nevicata` (quanti fiocchi), in `src/qualita.js`; un tasto nuovo nella cartina, `opzTempo`.

A rifugi e mobili: `aggiungi` in `src/mobili.js` cerca le maglie nel modello vero, un gruppo sotto quello del rifugio; prima i mobili non si staccavano più. In `src/suolo.js` la carta di chi è al coperto si rifà anche quando un rifugio finisce di montarsi: prima la neve restava sotto le tettoie finché non ci si spostava. Foglio `prove/fogli/natura-bufera.jpg`.


## Riflessi, luce nell'ombra, bosco più pulito

**Riflessi veri** (`mSpecchi` in `src/finitura.js`). Dove una cosa è lucida parte un raggio che cammina sullo schermo e riporta quello che incontra: gli abeti e la riva nel lago, lo sciatore sul ghiaccio, la neve sulle carrozzerie. Si lavora a mezza misura e solo sui punti lucidi: dove non c'è niente che specchia la passata si ferma alla prima lettura. Quanti passi fa sta in `specchi`: 28 sul PC, 10 sul Pixel 10 Pro XL, spenti sui telefoni deboli. Limite: si specchia solo quello che è già sullo schermo; il resto lo fa come prima il riflesso calcolato del cielo e dei monti.

**L'occhio si abitua.** Sotto una nuvola, all'ombra di un versante o nel bosco fitto l'immagine si apre piano, al sole si richiude: la neve in ombra non è più grigia e piatta.

**Bosco.** Via la retinatura: rami davanti allo sciatore, cambi di dettaglio e rami vicini ora sfumano con i quattro campioni di ogni punto, senza puntini. L'orlo dei cuscini di neve è morbido. Il tronco in mezzo alla chioma è in ombra. I larici sono meno fitti e meno gialli. In controsole i versanti non diventano verde oliva.

**Sottobosco.** Prima la neve sotto gli alberi era una macchia marrone, come fango. Ora è neve, con aghi caduti uno per uno a chiazze e le buche della neve scesa dai rami.

**Raggi di sole** fra gli alberi anche sul Pixel 10 Pro XL, con metà dei passi.

**Nuvole rifatte.** Prima erano otto, piccole e tutte con la stessa base piatta. Ora sono ventiquattro forme, cresciute bolla su bolla come un cavolfiore e illuminate da sei lati (`strumenti/nuvole.py`): cumuli grandi e piccoli, torri dritte e inclinate, banchi, strati a rotoli, un cumulonembo con l'incudine, strade di nuvole, nubi con la neve che cade e non arriva, banchi bassi sulle valli, cappucci e lenticolari sulle cime, pecorelle, onde, cirri, brandelli. Stanno a famiglie (`FAMIGLIE` in `src/nuvole.js`): una madre e attorno le figlie. Sono bianche solo dove il sole batte in pieno; conche, fianchi e base restano grigi, e da lontano l'aria le vela. Anche i cirri sono un po' di più. Quelle alte, di ghiaccio, sono più basse, velate e senza orlo netto. La carta è di tre misure: intera sul PC, `-medie` sui telefoni forti, `-piccole` su quelli deboli. Restano un disegno solo.

A ghiaccio: in `src/aperto.js` la lastra nuda è più liscia (`roughness`) e scrive quanto specchia; `lastra.js` e `lastra-disegno.js` non sono cambiati.

A mughi: in `src/mughi.js` il cespuglio vicino sparisce solo quando quello di mezzo è già comparso.

A casa: due numeri nei livelli, `specchi` (nuovo) e `raggi` acceso anche ad «alta», in `src/qualita.js`. Prova: `node prove/riflessi.mjs`.
