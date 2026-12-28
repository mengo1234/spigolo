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

**Stazione a monte.** Le vele colorate erano rettangoli fermi: ora sono a goccia, con stecca e base, e le muove il vento (`vele` in `src/striscione.js`).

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

**Nuvole rifatte.** Prima erano otto, piccole e tutte con la stessa base piatta. Un primo giro a «cavolfiore», con cumuli pieni e un nuvolone con l'incudine, sembrava finto: troppo denso. Ora sono ventiquattro forme di vapore rado (`strumenti/nuvole.py`): parte da poche bolle, poi l'aria le attraversa, le buca e le tira (`velo`), e la densità (`denso`) lascia passare il cielo. Cirri, velature, pecorelle, lenticolari, banchi bassi, sfilacci e pochi cumuli leggeri, a famiglie (`FAMIGLIE` in `src/nuvole.js`), con le ombre grigie. I cirri della volta (`src/cielo.js`) hanno zone più larghe e una seconda mano di fibre lunghe. La carta è di tre misure: intera sul PC, `-medie` sui telefoni forti, `-piccole` su quelli deboli. Restano un disegno solo.

A ghiaccio: in `src/aperto.js` la lastra nuda è più liscia (`roughness`) e scrive quanto specchia; `lastra.js` e `lastra-disegno.js` non sono cambiati.

A mughi: in `src/mughi.js` il cespuglio vicino sparisce solo quando quello di mezzo è già comparso.

A casa: due numeri nei livelli, `specchi` (nuovo) e `raggi` acceso anche ad «alta», in `src/qualita.js`. Prova: `node prove/riflessi.mjs`.

## 27 dicembre · Rifugi, stazioni e cabine più puliti

Giuseppe li vedeva sporchi nella trama, e aveva ragione: sulla stessa parete lo sporco si sommava da più parti (materia delle stazioni, angoli chiusi,
colature e umido delle case, passata comune della luce, sale e graffi delle cabine). Ora ognuna è scesa a un quarto o meno: resta un filo d'usura
sotto le gronde e negli angoli. Le venature del legno, i giunti e l'ombra negli angoli non sono cambiati.
Foglio: `prove/fogli/natura-puliti.jpg`.

A rifugi e paese: in `src/disegni.js` ho abbassato solo le forze di colature, umido e legno ingrigito (tre righe dopo «le pareti si sporcano»). Non rialzatele.
A impianti: in `src/materia.js`, `src/stazioni.js` e `src/veicoli.js` ho toccato solo le forze dello sporco, non le forme né la neve posata.

## Rifugi e stazioni da fuori (27 dicembre 2026)

**Insegne.** Le scritte erano stampe piatte. Ora sono lettere vere: scatolate con lo smusso, o scavate nel legno, su tavole sagomate coi bulloni e i faretti a collo d'oca. Le forme vengono da caratteri liberi (`strumenti/lettere.py` → `src/lettere-forme.js`), le costruisce `src/lettere.js`. Dove il segno manca, è corsivo o è più basso di 6 cm, resta la stampa di prima. Le stazioni usano le stesse lettere, col marchio in rilievo.

**Dentro i vetri.** Dietro le finestre c'erano disegni. Adesso ci sono dieci stanze costruite in 3D e illuminate fuori dal gioco, spente e accese (`strumenti/stanze.py`): stube con la stufa, banco, camera, sale col camino. Il vetro le sposta secondo dove sei e le tiene in scala vera; il fuoco e le candele tremano. Le tende sono cucite allo stesso modo (`strumenti/tende.py`). Pesano meno di un MB, sui telefoni si carica il foglio piccolo.

**Striscione.** Via il telo rosso piatto: `src/striscione.js` fa una tela appesa a un cavo coi moschettoni, con occhielli, orlo cucito e pieghe. La muove il vento vero del posto, e con lui le bandierine.

**Stazione a valle.** I rettangoli bianchi sopra i portoni sono diventati finestre a nastro con telaio, tende a lamelle ognuna alla sua altezza e davanzale innevato. In più zoccolo di lastre, giunti nell'intonaco, scossalina, pluviali, faretti e lampade.

**Case d'intonaco.** Attorno alle finestre senza cornice c'è il riquadro chiaro in rilievo delle case tirolesi. La neve su pilastri e camini è una cupola tonda, non più un tronco di piramide.

**Saxner.** Le due finestre coi fiori avevano il muro della casa davanti al vetro: avancorpo spostato di 11 cm.

**Stazione a monte.** Le vele colorate erano rettangoli fermi: ora sono a goccia, con stecca e base, e le muove il vento (`vele` in `src/striscione.js`).

Prove nuove: `prove/striscione-studio.mjs`, e in `prove/stazioni-studio.mjs` le viste `nastro`, `fronte`, `blo-`, `was-`, `sax-`, `enz-`.

A rifugi e paese: `C.scritta(...)` si chiama come prima ma fa lettere in rilievo. In `src/disegni.js` non ci sono più le tele di stanze e tende: per cambiarle si usano gli strumenti. In `src/rifugi-veri.js` ho toccato solo il numero dell'avancorpo della Saxner.
A impianti: in `src/neve-tetti.js` è cambiato solo `cuscino`, e solo sopra i 42 cm.
A rifugi e paese: le finestre a nastro della stazione a valle le avevamo rifatte in due. Unendo è rimasta `pelleFacciata` in `src/facciata-valle.js`: ha già telaio, ante e davanzale come le vostre, più le tende a lamelle e la neve.

## Steccati, paletti, portali e braciere (27 dicembre 2026)

**Steccati.** Erano cilindri tutti uguali con la neve a nastro. `src/legno-tondo.js` fa fusti irregolari, mezzi tronchi spaccati, stanghe sfalsate, chiodi, berretti e mucchi di neve; lo usano stazioni, rifugi e paese. Nel paese quelli vicini sono in `src/steccati-paese.js` (un disegno per tipo), da lontano resta la versione semplice dentro la maglia delle case.

**Transenne, paletti, casotti.** Piedi piegati e sbarre tonde; il casotto di legno è fatto di tavole una per una, prima la vena era una chiazza.

**Portali dei percorsi segreti.** `src/scorza.js`: corteccia, testa segata, sasso e tavola disegnati dal materiale, senza immagini. `fondi()` di `src/oggetti.js` passa da solo a quel materiale se c'è un pezzo con la «scorza». Lanterne coi vetri accesi e il tettuccio, medaglione su una fetta di tronco.

**Rinneralm.** Il braciere (`src/focolare.js`) ha bordo arrotolato, cenere, ceppi, tizzoni e una fiamma vera (`src/fiamme.js`). Aste, pomelli e palline a pochi lati in chiesa, case, reti e depositi sono più tondi.

Prove: `prove/porte-studio.mjs`, viste `m-steccato`, `m-palina`, `m-festa` in `prove/amalgama.mjs`. `prove/natura-3d.mjs` era ferma dagli alberi laser: ora ha un rilievo finto.
Foglio: `prove/fogli/steccati-portali.jpg`.

A rifugi e paese: in `src/paese.js` c'è solo il gancio per gli steccati vicini, in `src/fabbrica.js` il fumo con un quarto numero diventa fiamma, in `src/rifugi-veri.js` ho cambiato solo il braciere della Rinneralm.
A impianti: in `src/stazioni.js` ho rifatto `steccato`, `transenne`, `paletto` e le tavole di `casotto`; si chiamano come prima.

**Bandiere.** Erano di tre tipi: due scatole che ondeggiavano sempre uguali e, sulla terrazza della stazione, otto teli fermi cuciti nella maglia del paese. Ora c'è una stoffa sola, `src/bandiere.js`: pende con la calma, si apre con la brezza, si tende in bufera, tutto sulla scheda grafica e in un disegno per gruppo. `drappi([{ p, w, h, d, braccio, giro }])` per metterne altre; dentro un cantiere `C.drappo(...)`. Le vele a goccia e i teloni di gare e snowpark leggono il vento vero da `SOFFIO` in `src/oggetti.js` (lo aggiorna `src/avventura.js`).

**Festa.** Lampadine di vetro col portalampada e pali di larice con la corteccia.

A feste e persone: in `src/festa.js` sono cambiati solo pali, lampadine e bandiere; `sventola` non c'è più.
A gare e parco: in `src/sostanze.js` è cambiata solo la riga che muove le stoffe.
A rifugi e paese: `bandiera(C, M, x, z, h, stampa)` prende il nome della stampa al posto dei colori.
Foglio: `prove/fogli/bandiere-vento.jpg`; prova: `prove/bandiere-studio.mjs`.

## La notte si accende (27 dicembre 2026)

**Cosa non andava.** Di notte il fuoco e le lanterne non schiarivano niente. I vetri dei rifugi erano spenti o a macchie bianche coi bordi netti: la regola comune abbassava tutto tranne i punti più chiari. Le case del paese brillavano intere, e un po' anche di giorno: il foglio delle finestre accese era trasparente invece che nero, e la scheda grafica ci leggeva il colore pieno del muro.

**Lumi** (`src/lumi.js`). `accendi(oggetto, [[x, y, z, raggio, colore, { giu, trema, forza }]])`, dentro un cantiere `C.lume(...)`. Se ne possono mettere centinaia: contano solo i più vicini (3, 6 o 8 secondo `finezza`), si danno il cambio in dissolvenza e di giorno il conto non si fa. Stanno nel gancio comune di `luce.js`, quindi valgono per neve, muri e gente. Ce li hanno già braciere, lanterne da muro, faretti delle insegne, stufe a fungo, feste, portali, lampione, biglietteria e tettoia della stazione.

**Vetri.** Di notte la stanza accesa si regola da sola (`LUCE_SUA` in `luce.js`), qualche finestra dorme. Il riflesso si rifà anche quando cambia la luce, non solo quando ci si sposta.

A rifugi e paese: in `src/paese.js` è cambiato solo il fondo del foglio delle luci. In `rifugi-veri.js`, `casa.js`, `edelweiss.js`, `tettoia-valle.js` e `biglietteria.js` solo righe `C.lume(...)` accanto a lampade che c'erano già.
A feste: in `src/lanterne.js` gli aloni delle lampadine sono più piccoli e una su quattro tinge le assi.
**Stanze vere e insegne delle stazioni.** In `materia.js` due varianti che di giorno non cambiano niente: `C.stanza(tinta)` per le cose al chiuso con la luce accesa (scuola sci, noleggio) e la classe `lucidoL` per le lettere scatolate, accese da dentro.

A impianti: in `src/facciata-valle.js` gli arredi di sala e noleggio usano `C.stanza` al posto di `C.dentro`.
A chi aggiunge una lampada: basta un `C.lume` accanto.
A chi fa foto di notte: `prove/amalgama.mjs` ora lascia finire la dissolvenza dei lumi; prima li fotografava a un quarto della luce.
Prove: `prove/lumi.mjs` (veloce), `prove/lumi-studio.mjs` (foto spenti e accesi).

## Il paese da vicino (27 dicembre 2026)

**Neve caduta dai tetti** (`src/caduta-tetti.js`). Il mucchio era fatto di lastre inclinate e punte, i blocchi di prismi a cinque lati: a tre metri si vedevano i poligoni. Ora sono grumi tondi che si saldano (`grumi`) e i pezzi interi sono quelli di `src/zolle.js`, mezzi affondati. `CADUTA.tondi` = quanto è fitta la loro maglia, per livello.

**Lampioni.** In paese ce n'erano quattro, spenti e col braccio verso le case. `lampioni(…)` in `src/marciapiedi.js` ne mette uno ogni trentuno metri dove ci sono case, mai in mezzo a una via o contro un muro, tutti con `C.lume` e il braccio sulla strada.

**Muri.** L'ombra negli angoli stava solo ai vertici, e fra una finestra e l'altra i triangoli lunghi disegnavano spicchi chiari. Le pareti grandi ora hanno un punto ogni 1,1 m e l'ombra è la media di cinque (`muri` e `morbido` in `src/occlusione.js`).

**Di notte.** La neve che si scarica dai rami e il fumo restavano bianchi come a mezzogiorno: ora passano da `ariaNeve`. Sopra le scritte dei sette alberghi ci sono i faretti (`luciInsegna` in `src/casa.js`).

**La riga blu sulla neve davanti alle case.** La neve attorno agli edifici sta un dito sopra il prato per non farsi bucare; restava alta 11 cm anche dove era già trasparente, e l'ombra di contatto dello schermo ci disegnava il bordo. In `src/appoggio.js` ora si abbassa insieme alla trasparenza (`alza`). Vale anche per i rifugi. `prove/amalgama-punto.js` ora tira un raggio ed elenca le superfici che incontra.

**Hotel Seeber.** Scritta chiara su due assi scure, più in alto delle fioriere (sesto valore di `scritta` in `src/case-segni.js`).

**Case scostate dalle piste.** `impronte` in `src/paese.js` sposta le case vere che cadono su una pista. Con le piste ufficiali una stalla era finita sul piazzale della Kalcheralm e un'altra dentro la vicina. Ora si prova un metro alla volta, fino a 16, mai su un'altra casa o su un piazzale di rifugio. `FAI=/prove/case-spostate.js` le elenca: da riguardare dopo ogni cambio delle piste.

A rifugi e paese: l'albergo vero di 94 m a est della stazione a valle (345.8, −1295.8) non viene costruito: tocca il cerchio di 40 m che protegge la biglietteria. Era così anche prima.

A rifugi e paese: in `src/paese.js` c'è solo il blocco che chiama `lampioni` prima di `segniATerra`.
A chi fa foto: `FAI=/prove/amalgama-chi.js` in `prove/amalgama.mjs` colora la neve secondo chi la costruisce (il codice al volo non passa più la regola di sicurezza della pagina); `FAI='/prove/amalgama-punto.js?0.6,0.5'` dice chi disegna quel punto.
Prova: `prove/caduta-studio.mjs`; viste `c-via`, `c-maso`, `c-pensione`, `c-seeber`, `c-circolo`.

A rifugi e paese: giro da vicino su alberghi e rifugi (27 dicembre). `casa.js` e `case-segni.js`: le scritte di Sporthotel e Berghotel stanno sul parapetto del balcone (`'balcone'`), quella del Brunner passa sul corpo di destra. `strade.js`: i mucchi calano agli incroci e si stendono larghi sui piazzali, niente monconi di muro a monte più corti di cinque passi. `ciglio.js`: l'asfalto dei piazzali è bagnato, con neve battuta e ghiaino. `chiesa.js`: chiuso il sottogronda dell'abside, vetri a piombo. `edelweiss.js`: il muro accanto all'ingresso è di massi di cava, con la neve che segue il sasso. `rifugi-veri.js`: la scritta Blosegg sta sul parapetto più alto; Midls Kostn, Jaufenalm e Blosegg hanno i faretti degli alberghi (`luciInsegna` in `casa.js`). Alpenspitz: l'insegna è sulla torretta delle scale.
Il giro di sera è fatto. Da guardare ancora: un telefono vero.
Foglio: `prove/fogli/rifugi-alberghi-da-vicino.jpg`.
A giochi e premi: in `cubi.js` i pacchi ghiacciati partono da zero copie; prima, fino al primo `passo()`, andavano alla scheda grafica tutti e 116 alla finezza grande (6,4 milioni di triangoli con le ombre). Le palle in volo (`tiri`) non si toccano: non hanno un conteggio loro.

A gente e fluidità: in `sarto.worker.js` il sarto aspetta i propri corpi (`caricaCorpi`) prima di cucire. Se il filo principale li aveva già, la prima maglia arrivava troppo presto, dava errore e si cuciva di qua. `node prove/sarto-lento.mjs` lo riproduce rallentando il suo caricamento.

**Ombre di luna.** Accanto agli edifici la neve in ombra veniva marrone: `luceCase` in `luce.js` a 20–30 m pesava ancora quanto il cielo. Ora cala con la sesta potenza oltre gli 11 m; vicino ai muri cambia poco. Foglio: `prove/fogli/sera-ombra-di-luna.jpg`.

**Stazioni da vicino, giorno e sera** (28 dicembre). Viste `za-…` e `zb-…` in `prove/amalgama.mjs`.
A impianti: in `stazioni.js` e `depositi-veri.js` ho aggiunto solo dei `C.lume` dove le lampade c'erano già ma non illuminavano (gusci, sala macchine, garitte, rimesse, salone), una plafoniera sotto la tettoia del Calice, due faretti sul portale; la rete rossa del Calice a monte passa più in fuori, prima due sciatori ci stavano dentro.
A chi disegna schermi: la sostanza `oro` con una stampa sopra è un tabellone a led, e di notte resta acceso (`sostanze.js`, `SCHERMO` in `luce.js`). Un cartello normale si spegne con la neve, com'è giusto.
A chi fa foto: un browser in ultra pesa circa 6,4 GB (3,2 la pagina e 3,2 il disegno senza scheda grafica). Con due insieme il sistema può chiudere la pagina, e la prova resta ad aspettare per sempre: era questo il blocco rimasto senza causa. Un giro per volta, o viste divise in giri corti.
A cartelli: in `cartelli.js` la bacheca ha una plafoniera (modello e lume), e `unico` accetta un ultimo dato `luci` nelle coordinate dell'oggetto.
Foglio: `prove/fogli/stazioni-di-sera.jpg`. `arrediImpianti` in `arredo.js` non la chiama più nessuno: i cartelloni veri sono in `cartelli.js`.

**La spinta a passo pattinato e il vento che diventa foschia** (28 dicembre). Prova: `prove/spinta-passo.mjs` (pista, fuori, curva, polvere; una corsa sola, più inquadrature).
A chi anima lo sciatore: ogni colpo di racchette è un passo. `Racchette.passi` conta i colpi, `fasePasso` lega le gambe alle braccia, `anima.js` recupera la fase senza scatti; in `sciatore.js` il piede sale fin sopra la neve fresca, si apre a V, si distende e torna sotto. `tu.passo` (e `d.passoSci` per gli effetti) dice per ogni sci quanto è alto, girato e di lamina. Chi gioca con la fotocamera non cambia.
A tracce ed effetti: `tr.aggiungi` accetta `o.passo`, uno per sci: il solco si interrompe quando lo sci è per aria. `effetti.pattinando` fa la falda della lamina, la neve che cade dallo sci sollevato e il tonfo; `effetti.puntale` i segni dei bastoni.
A vento e bufera: in `vento.js` la neve che si vede è separata dall'aria. `VENTO.brezza` e `VENTO.qui` muovono ancora rami, bandiere, suono e cose; `VENTO.vela` (0–1) è la neve sollevata, quasi sempre zero: solo sulle dorsali più esposte, per poco. Tolte le lingue, le loro ombre a terra, il fronte e il mulinello. In `bufera.js` i veli sono più larghi e molto più trasparenti; la forza sulle cose è la stessa.

**Nel bosco ci si vede sempre** (28 dicembre). Prova: `prove/spinta-passo.mjs cartella bosco-gioco` (la telecamera vera del gioco).
A chi mette cose fra la telecamera e chi scia: la regola sta in `src/davanti.js` (`SGOMBRA`, pezzi di shader). Un cono sgombro fino in fondo attorno a chi scia, l'albero in mezzo che svanisce intero (non bucato), niente a meno di due metri dall'obiettivo. Da vicino la sfumatura è a velature intere, senza retino. La usano `alberi.js` (anche mughi e alberelli); in `zolle.js` i blocchi di neve si ritirano davanti all'obiettivo.
A piste e solchi: in `solchi.js` e `impronta.js` il margine passato al manto ora si ferma a 4, come nel terreno. Oltre 6 il manto lo leggeva come neve scavata e sporca: per questo sulle piste larghe l'orlo dei solchi era grigio.

**La neve che vola dagli sci, e la vegetazione col vento leggero** (28 dicembre). Prove: `prove/spinta-passo.mjs cartella curva-dietro,pista-dietro` (stampa anche quanti grani e nuvole sono vivi) e `prove/amalgama.mjs` con `FAI=/prove/vegetazione-vento.js` (mostra che cosa si muove nel quadro).
A spruzzi: in `spruzzi.js` lo sbuffo è disegnato da capo (batuffoli tondi: prima, ingrandito, era un quadrato), in ombra è azzurro tenue e fa ombra sulla neve (`posa()`; spenta sotto `particelle` 0,6). Il tetto dello schermo coperto conta solo le nuvole che si vedono: prima contava anche quelle già alle spalle, si riempiva e in curva gli sbuffi uscivano a scatti. Ora si dirada piano piano. Chi usa `lancia()` non deve cambiare niente.
A vento e bosco: in `palchi.js` rami, punte e arbusti rispondono di più al vento debole, e l'ondeggiare si spegne fra 60 e 95 metri invece che fra 45 e 70. In `vento.js` la brezza non scende più quasi a zero nei momenti di calma: prima col sereno gli alberi restavano fermi per decine di secondi. In `flusso.js` la brezza vale 6 metri al secondo invece di 2,4; le folate e la neve sollevata (`vela`) sono come prima.

**Il saltello senza roccia** (28 dicembre). Prova: `node prove/stacco-roccia.mjs`.
A rocce e urti: in `urti.js` il controllo «chi cade in cima a una roccia» metteva per aria anche dove di rocce non ce n'è (`cima()` torna −Infinito e il confronto passava sempre): alla partenza, e scendendo forte sul ripido con pochi fotogrammi al secondo. Ora scatta solo se la pietra c'è ed è più alta di `BASSA`; sulla roccia non cambia niente.
A rocce e urti: secondo caso nello stesso punto. «Spostati di colpo» misurava la strada di tutto il fotogramma: a 20 fotogrammi al secondo la supera chiunque, a 30 chi va oltre i 68 km/h, e sui trampolini non si staccava più. Ora conta la spinta ricevuta dentro `sciatore()`. A 60 fotogrammi non cambia niente.
