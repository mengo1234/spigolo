# Corpi e vestiti: il lavoro di Codex portato avanti

Ramo `claude/spigolo-figure`. Facce e capelli sono di un'altra chat; tute, sci e scarponi pure.

## Che cosa c'era nei rami di Codex

| Esito | Rami |
| --- | --- |
| Finito, su main | pantaloni-vicini, giacca-in-pista, spirale, pieghe-rifugi, mani-tavola (la parte del gioco), labbra-rilievo, posa-polso, raccordo-piantata-2, pantalone-spinta-film, sostegno-puntali, mondo-locale (alberi) |
| Era già dentro altri | incroci, rinforzo, muffole, fodera-vicina, ascella, cavo, nocche-leggere, abiti-npc, ghetta-vicina |
| Superato | fianco-leggero, colpo-rilascio |
| Solo prove o studio | invio-oggetti, braccia-seduta (ora agganciata al gioco), costo-piega, perno-bimbo, ik43 |
| A metà, completato | giacca-dos-43 |

Su main: abiti e corpi `bee812d7`, alberi `33f59caf`, volto guanti e piantata `debf1e20`, protagonista `212d049d`.

## Che cosa ho cambiato

- **Spalla** (`src/spalla-gente.js`): a braccio alto il lato di sopra gira prima e si appiattisce, così non resta la tacca vicino al collo. `prove/giro-spalla.mjs` ripete gli stessi conti: vanno cambiati insieme.
- **Gomito**: la punta è più stretta e più sporgente, la manica piegata non sembra un tubo.
- **Fascia** (`src/berretti.js` e `pressioneLana` in `src/filamenti.js`, da cambiare insieme): bordo di sopra quasi in piano, quello di sotto scende sull'orecchio.
- **Figure** (`src/figure-forme.js`, `src/persone-corpo.js`): profilo tondo e continuo con la coscia, stoffa che cade, corporature e stature diverse. I minori non hanno nessuna forma da adulto: lo garantisce `prove/figure-misure.mjs` su 600 minori.
- **Cambio presa**: era rossa anche su main. La punta del bastone correva a 7,7 m/s mentre l'avambraccio le passava accanto e la torsione finiva nel braccio. Ora 6,2 m/s, e nella conduzione il busto sta a 32 gradi e non a 36. La spinta a 30 fotogrammi resta appena sotto il limite (59,94 su 60).
- **Tavola**: chi stringe gli attacchi da seduto porta le mani alla cinghia (`accompagnaMani` in `src/braccia-seduta.js`).
- **Braccia conserte**: una posa sola per tutti, anche per chi ha il piumino. Mani dietro la schiena sopra la gonna.
- **Gonna**: in mezzo i due lati si scavalcavano e da dietro si vedeva uno strappo. Chiuso.
- **Trecce**: si appoggiano alla giacca, prima stavano per aria.
- **Camicia nei calzoni di cuoio**: scende dritta dal petto alla cintura e la cintura segue la vita.
- **Da seduti** (`AZIONI.siede` in `src/movimenti.js`): chi è più pieno siede un dito più su, così non affonda nella panca.

- **Fianco a braccia alzate** (`src/vestiti-tesi.js`): camicia e gilet facevano uno scalino sopra la vita, perché la manica tirava fuori il fianco e la correzione lo riportava solo alla larghezza del busto. Ora rientra fino a 4,5 cm e scende continuo. Visto nello studio a 0, 90 e 180 gradi su sette capi: giacche e piumini quasi uguali a prima.
- **Berretti** (`src/berretti.js`): sul cranio vero erano diventati troppo stretti. Il cappellino lasciava uscire la nuca di 1,3 mm, fascia e norvegese lontano erano sotto la larghezza minima della prova. Allargati di 1 o 2 mm, limiti invariati. Non ancora rivisti in foto.
- **Due prove aggiornate**: `capelli-berretti` misurava anche la testa, che ora porta il segno della lana per le orecchie, e adesso prende solo i capelli; `mondo-ginocchia` aspettava il numero di triangoli delle forme vecchie (2083 e 3583, ora 2081 e 3593). I limiti di qualità non cambiano.

## Quanto costa

Venti persone vicine, sui Mac, main e ramo alternati quattro volte nello stesso giro (`prove/spigolo-figure.mjs`, parte `ms`): main 75,6 / 76,1 / 76,5 / 76,4 ms, ramo 78,1 / 78,5 / 78,7 / 78,4. Circa 2,3 ms in più, limite 3.

La forma nuova del petto portava la differenza a circa 6,6 ms. Per ora il petto resta quello di prima; la forma nuova aspetta nel ramo `claude/spigolo-figure-petto2` (dietro l'interruttore `forma.pieno`) finché non si capisce perché costa.

## Prove

Verdi: cambio-presa, figure-misure (0 fuori su 48000), vestiti-pose, figure-cappelli, figure-giunture, gente-viva, mani-cinghia, guanti-sagome, figure-lontane, mondo-npc, mondo-orli, berretti-misure, capelli-berretti, mondo-ginocchia.

**Rossa per colpa delle figure nuove: `mondo-vestiti-famiglia`.** Da seduto chi è più pieno sta un poco più su, e la coda della giacca sale con lui: resta fino a 31 mm sopra la pelle della panca (prima 7, limite 13). Si corregge allungando la coda della giacca, appena le tute sono su main: passa da `src/persone-corpo.js`. Fino ad allora la prova resta fuori dall'elenco delle consegne, e va detto ogni volta.

Rosse anche senza le mie modifiche: cappucci-giacca, panca-calzoni (i calzoni entrano nella panca al massimo 40 mm, prima delle figure nuove 43; il limite della prova è 20), mondo-orlo-seduta (stesso errore «0/scia/26/0 B» prima delle figure nuove), misure-sagome (0,715 su main, 0,710 qui, limite 0,45), snodi-folla. `mondo-postura-sagome` ha un elenco di pose già vecchio su main; io ne aggiungo due, le conduzioni 15 e 16.

## Dove i lavori si toccano

- `vestiti-tesi.js` e `spalla-gente.js`: prima la stoffa tesa sotto l'ascella, poi la spalla.
- `src/ordine-triangoli.js`: fluidità e spirale.
- `src/anima.js`: postura e spinta.

## Resta aperto

- Puntali che scivolano da 51 a 134 mm in alcune spinte.
- Entrata del braccio sulla tavola; ginocchia che si invertono nelle pose 8, 11 e 21; la taglia 6 è al limite.
- Piede degli alberi non guardato; un avviso della scheda grafica sul volto.
- Il petto nuovo, da far costare meno.
- Segno scuro fra spalla e collo a braccia dritte in alto; bordo alto della fascia che sporge dalla fronte; corporature ancora poco diverse fra loro; manica a sbuffo che pende larga a braccia alzate (anche prima).
- In curva la gamba interna esce di lato dallo scarpone: 20-29 gradi, fino a 45 in conduzione. La correzione della posa è pronta e va su main a parte, dopo la giacca e il petto.
- Le figure nuove sono state viste nello studio, non ancora in partita.

## Gamba interna in curva e prove del bacino

- In curva il ginocchio interno ora entra nella curva insieme all'altro: la tibia resta dentro lo scarpone. Lo storto alla caviglia scende da 44,9 a 29,5 gradi al massimo. Visto nello studio, non in partita. Voto della regia: 8. Su main con `d389132f`.
- Berretti: 8. La fascia resta 7: sulla fronte il bordo alto sta staccato. È un ritocco piccolo, da fare quando si riapre `src/berretti.js`.
- Le prove `mondo-bacino-curva` e `mondo-bacino-43` erano rosse da `b1d10a74` («Chi scia sta più dritto»): confrontavano i pantaloni di prima e di adesso su pose che quel commit ha cambiato. Con le pose di allora passavano ancora.
- Adesso il confronto fra pantaloni si fa sulle pose di allora, scritte dentro la prova. I limiti assoluti si misurano sulle pose di oggi. Nessuna soglia è cambiata.
- `mondo-bacino-curva` è verde. `mondo-bacino-43` resta rossa apposta per un solo punto: nella posa di oggi, a metà del passaggio (fotogramma 90), il solco fra le cosce è profondo 9,14 mm e il limite è 10. Era 9,14 anche coi pantaloni di prima, quindi dipende dalla posa.
- Che cosa si vede: ho disegnato i due casi da dietro, senza luci vere. Nel solco non si nota differenza. Nella posa di oggi c'è una scheggia di stoffa grande pochi millimetri sul fianco sinistro, sotto il bordo del bacino: da guardare quando si riaprono i pantaloni, che sono della chat delle tute.

## Coda della giacca da seduti

- Chi ha più fianchi e sedere siede fino a 23 mm più su, per non affondare nella panca. La coda della giacca però era rimasta della stessa lunghezza, e fra orlo e panca restavano 22-31 mm.
- Ora la coda si allunga di quanto si alza il bacino: la stessa misura, `rialzo` in `src/figure-forme.js`, la usano la seduta e il taglio. Per bambine e bambini è zero. Fra orlo e panca restano 6-12 mm.
- `mondo-vestiti-famiglia` è verde, col limite di prima (13 mm).

## Prove rosse sulla candidata (tute e gente viva insieme)

- `mondo-ginocchia`: nessun difetto. I pantaloni nuovi sono più stretti al ginocchio (2.871 cm² di stoffa invece di 3.111), ma i triangoli sono gli stessi 18.859 e non c'è nessun bordo aperto. Nella finestra della prova ne cadono 22 in meno dietro e 78 in più davanti: aggiornati solo i conteggi. I limiti su rovesci e compressi sono quelli di prima e passano.
- `gente-insieme`, «un circo»: è cadute più scontri al minuto, non gesti uguali. Sugli stessi sei semi da venti minuti la media è 1,44 sulla candidata e 1,39 su main. Sei minuti erano pochi e il risultato dipendeva dal caso: ora la prova dura venti minuti, col limite di 2 di prima.
- `gente-scatti`: difetto della prova, non del gioco. Su main non esiste. Il banco della pista sostituisce la folla mentre carica `gente-pista.js`, ma il banco del paese l'aveva già caricato vero: ora la pista gira in un processo suo.
- `prendi-posto`: pretendeva la quota di prima. Ora la calcola per ogni corpo, con la stessa tolleranza di 1 mm, e confronta 25 persone con loro stesse sedute alla quota vecchia. Bicchiere e piedi uguali; la mano appoggiata si sposta di meno di 4 mm.
- Restano rosse anche su main `panca-calzoni` e `mondo-ginocchia --piega`: non toccate.

## Corpi di profilo: pancia degli uomini, petto e sedere delle donne

- La pancia parte dallo sterno, è più piena in basso e sfuma sui fianchi; giacca e maglione le cadono sopra dritti fino all'orlo. Tre corporature diverse: robusto, pancia solo davanti, massiccio. Chi è già grosso non allarga anche le spalle oltre misura.
- Le donne adulte hanno petto e sedere con volume vero, diversi da una persona all'altra, e la schiena rientra appena sopra il bacino. Bambini e ragazzi: tutto a zero, lo controlla `prove/figure-misure.mjs` su 600 minori.
- Foto: `prove/corpi-foto.mjs`, su Linux. `prove/gente-insieme.mjs` da sola è verde; con altre prove pesanti insieme a volte uno scontro non avviene.

## Giacca di chi gioca in curva, accucciato e seduto

- Il fondo della giacca non segue più un punto alla volta la coscia: `src/giacca-cosce.js` lo appoggia sulle due cosce insieme, a file ordinate dalla cintura all'orlo. Così non si accartoccia, le lampo restano intere e l'orlo scuro si vede in ogni posa.
- La cintura dello zaino si sposta con la stessa stoffa e le resta sopra. Il quadratino nero sotto la lampo era la coda della cintura che spuntava da sotto: adesso sta appoggiata sulla giacca.
- La macchia scura dietro, in curva: erano i pantaloni che premevano da sotto. La giacca sta un dito più in fuori sul sedere e i pantaloni rientrano.
- Foto nello studio: `prove/giacca-curva-studio.mjs`. In partita: `prove/spigolo-giacca-curva.mjs`, sui Mac.

## Tuffo: vivo in volo, camera di lato, testa nella neve fonda

- In volo il corpo corregge di continuo: braccia, spalle, gambe, testa e inclinazione, più spesso quando va forte, e mai uguale a un altro tuffo. Giacca e lacci sbattono di più con la velocità, gli sci vibrano appena, e sterzando di testa ci si inclina.
- Di testa la camera gira di lato di circa sessanta gradi e scende di quasi due metri, con calma. Sceglie la parte senza massi e alberi; se non ce n’è una resta dietro. Guarda sempre in basso, verso l’arrivo.
- Chi arriva di testa nella neve fonda ci resta infilato, scalcia per circa un secondo e poi ricade. Sulla neve battuta cade come prima.
- `prove/tuffo.mjs` controlla tutto questo.

### 30 dicembre, un solo giro di correzione per corpi e giacca
- Donne adulte, di fianco: la schiena scende quasi dritta, il sedere sporge meno e il dietro della coscia è pieno, così non c'è più lo scalino. Nei minori non cambia nulla.
- Nonno: la pancia è appena più leggera in basso.
- Giacca piegata: il fondo davanti scende sulla coscia e i calzoni sotto rientrano, di più in mezzo, davanti al cavallo.
- Il ramo della giacca è unito in quello dei corpi: si prova e si porta su main tutto insieme.

## Corpi di profilo: pancia degli uomini, petto e sedere delle donne

- La pancia parte dallo sterno, è più piena in basso e sfuma sui fianchi; giacca e maglione le cadono sopra dritti fino all'orlo. Tre corporature diverse: robusto, pancia solo davanti, massiccio. Chi è già grosso non allarga anche le spalle oltre misura.
- Le donne adulte hanno petto e sedere con volume vero, diversi da una persona all'altra, e la schiena rientra appena sopra il bacino. Bambini e ragazzi: tutto a zero, lo controlla `prove/figure-misure.mjs` su 600 minori.
- Foto: `prove/corpi-foto.mjs`, su Linux. `prove/gente-insieme.mjs` da sola è verde; con altre prove pesanti insieme a volte uno scontro non avviene.
- La macchia scura in mezzo all'orlo, da piegati, era la fodera che attraversava la stoffa: ora arretra. La coda della giacca è due millimetri più lunga, così da seduti resta appoggiata.
- Vista in partita sul PC il 30 dicembre: seggiovia, curva e gente sulla terrazza, tutto pulito. I millisecondi mancano: la prova si è fermata prima. I punti e i triangoli sono gli stessi di prima, cambia solo dove stanno.
- Visto nella stessa partita, non dei corpi: la gente a mezza distanza (livello 2) spesso è calva, e sopra la testa del fisarmonicista galleggia un ciuffo. È dei capelli: lo dico alla regia.
- La camera attorno al masso resta sul ramo del tuffo finché non si vede in partita.
