# Claude · aereo, pacco e regia degli eventi

Ramo `claude/spigolo-aereo`. Incarico F, 28/12. Visto in partita una volta, giro Mac 52399109359 sul commit `90541012`: esiti A e B riusciti, nessun errore. **I modelli e le correzioni di questa pagina sono successivi a quelle foto**: serve un giro nuovo.

## Che cosa c'era già
| Che cosa | Quando | Che cosa si ripete |
|---|---|---|
| 26 trampolini e parco, 12 stelle, 10 pupazzi (`sorprese.js`) | sempre, posti fissi | i pupazzi si rifanno dopo 45 s se sei a più di 80 m |
| telefono, marmotta delle tane, sciatore capovolto, xilofono, porta, pietre e gigante, tazza e yeti | sempre, posti fissi | ricominciano quando ti allontani; il premio vale un quinto |
| lanterne del tramonto | 16.4–20.2, posto fisso | uguali ogni sera |
| disco | di notte, posto fisso | uguale |
| mammut | con neve, bufera o nebbia | uguali |
| cometa | di notte: dopo 25 s sciando, poi ogni 60–150 s | la più frequente |
| pupazzo che precede | dopo 50 s, poi ogni 9–21 s; 7 minuti a storia finita | copre quasi tutta la discesa |
| elicottero dei carabinieri | solo da ricercati | — |

Il tempo cambia ogni 200–400 s, una raffica ogni 26–60 s, un'ora di gioco dura 6 minuti. Mancavano cose grandi, viste da lontano, che vanno avanti senza di te; e niente impediva a due sorprese mobili di sovrapporsi.

## Che cosa c'è adesso
- **Aereo**: arriva in virata, tratto dritto, uscita dall'altra parte; rollio e muso escono dalla curva. Ombra sulla neve dove la mette il sole. Prima di partire si sceglie una radura controllata, e il lancio si calcola facendo scendere un pacco finto nello stesso vento.
- **Rinuncia** con più di 7 m/s di vento a 40 m, brutto tempo, gente nella radura (bambini compresi) o posto occupato. Passa e non lancia; riprova più avanti.
- **Pacco**: caduta, telo che si gonfia, oscillazione, deriva in `campo.soffio`, funi tirate verso la radura, contatto, telo che si affloscia. Se ti metti sotto, si sposta.
- **Chi lo apre**: tu, uno o due adulti che arrivano camminando, o insieme. Dentro: festa, prova di precisione, indizio, scatole comiche. Se arrivi secondo resta metà premio o la prova da battere. Dopo, telo e cassa vuota, anche riaprendo il gioco.
- **Regia**: uno per volta, 150–300 s di quiete, mai uno degli ultimi due, e per 40 minuti mai lo stesso evento entro 380 m. Cometa e pupazzo aspettano mentre un evento è in corso, e viceversa.
- **Marmotta gonfiabile**: arriva da monte, rimbalza, scavalca la gente. Toccandola si sgonfia; se no resta impigliata sull'orlo della pista. Dopo un pacco «festa» è più vicina.
- **Fiaccolata** (16.4–20.5): nove lanterne su slittini. Nella scia se ne accendono fino a nove, che in cielo si mettono a stella; se no ne salgono tre.
- **Vassoi**: da un banchetto all'altro vicino a un rifugio. Ogni strattone rovescia un bicchiere.

File nuovi: `aereo-materia`, `aereo-officina`, `aereo.worker`, `montagna-cose`, `aereo-volo`, `aereo-luogo`, `aereo-evento`, `aereo-forme`, `aereo-scena`, `regia-montagna`, `montagna-vie`, `montagna-marmotta`, `montagna-lanterne`, `montagna-vassoi`. Agganci in `stranezze.js`: 7 righe. Nessun file altrui, tranne la documentazione in `MONDO_VIVO.md`.

## Dopo le prime foto
- **Il difetto più grosso**: chi scia non vedeva mai il paracadute (0 passaggi su 60) e l'aereo in meno della metà, perché al momento del lancio la radura era già alle spalle. Ora radura e rotta si scelgono per dove sarai fra una quarantina di secondi. Ora su 48 passaggi l'aereo entra nell'inquadratura nel 96%, il telo aperto nel 60%, nessuno dei due nel 4%. Misura: `node prove/aereo.mjs vista 0` e `vista 1`.
- **Niente scatti**: la rotta si cerca a fette di circa un millesimo per fotogramma; i modelli li scolpisce `aereo.worker.js` fuori dalla partita. Senza operaio si fanno in pagina, più semplici.
- **Modelli rifatti** con le sostanze di `sostanze.js`. Aereo: fori veri con guarnizioni e cornice spessa, ribattini, battistrada, comandi che si muovono, pilota, abitacolo. Cassa: cinghie avvolte con fibbia, maniglie di corda, assi smussate. Telo: orlo doppio, si rovescia sottovento e si affloscia a pieghe. Marmotta: saldature incavate, si schiaccia quando rimbalza, si sgonfia in una pelle grinzosa.
- **Tre livelli**: aereo 152.000 triangoli entro 55 m, 45.000 fino a 190 m, 20.000 oltre; sui telefoni lenti il più fitto non si chiede.
- `prove/spigolo-aereo.mjs`: il cielo segue la camera (nelle foto di prima era nero per colpa della prova), giro C su una pista vera visto dagli occhi di chi scia, giocatore vicino quando la cassa la apre un altro, foto di marmotta, vassoi e fiaccolata.
- `prove/aereo-anteprime.mjs` disegna le forme in Node, senza browser: serve a giudicare la sagoma, **non è un'immagine del gioco**.

## Misure (Node, rilievo vero, dadi fissi)
- **Lanci**: 468 partiti con dodici venti (da 0 a 6 m/s liberi, metà con raffiche), 440 posati, 28 rinunce per vento, **0 in zone vietate**. Scarto dalla radura: massimo 1,7 m; colpo massimo 8,4 m/s; dal via al contatto 59 s (mediana); l'aereo sta almeno 72 m sopra la neve sul tratto del lancio.
- **Radure**: 117 su tutta la carta, cercate un millesimo per fotogramma. Lo stesso lancio a 20, 60 e 144 fotogrammi finisce entro 2 cm.
- **Esiti**: rinuncia per vento, nebbia e gente; aperto da te con tutti e quattro i contenuti; da altri; insieme; arrivo tardi; allontanamento a 3 km; tracce dopo la riapertura; salvataggio rotto; uscita a metà.
- **Regia**: in dieci ore finte 91 eventi, uno ogni 6,6 minuti, mai due insieme, almeno 156 s di quiete. Zero eventi in quindici minuti di Scuola, dimostrazione, primi passi, gara, griglia, percorso, yeti, seggiovia.
- **Calcolo per fotogramma** (mediana / 99%, con altre sei prove accese): aereo 0,01 / 0,4 ms; discesa 1,1 / 5,9; telo che si posa 1,2 / 6,0 per 6 secondi (il telo più fitto costa di più); cassa aperta 0,01 / 0,1; nessun evento 0,006.
- Come si rifà: `node prove/aereo.mjs lanci 0`, `lanci 1`, `esiti`, `regia`, `altre`, `gente`, `scena`; ognuna sotto i 35 s, anche insieme.

Difetti trovati dalle prove e corretti: col vento forte le funi non bastavano e quattro pacchi finivano sul ripido; sul pendio il tempo di discesa si contava dalla neve sotto il pacco e non dalla radura; `persone.vicine` salta i bambini, quindi per gli spazi liberi si leggono i gruppi.

## Righe chieste agli altri
- **A prossimità**: chi sta entro 400 m alzi la testa. `vivo.su('paracadute', (d) => { if (d.stato === 'visto') … })` con `d.x, d.y, d.z`; per la marmotta `vivo.su('marmotta', …)` con `stato: 'passa'`.
- **A cadute (E)**: per dare tu i premi, `vivo.su('pacco', (d) => { if (d.premio) { d.preso = true; … } })`. Lo stesso per `marmotta`, `fiaccolata`, `vassoio`. Sci solitario, traccia nella neve fresca e gobbe del gatto restano tue: si possono aggiungere a `mondo.montagna.eventi`.
- **A audio (H)**: `vivo.su('motore', (d) => …)` dà posizione e velocità ogni 0,5 s; appena ascolti, il ronzio di ripiego tace. Servono anche apertura del telo, tonfo della cassa, sfiato della marmotta (`stato: 'presa'`), bicchiere (`stato: 'cade'`), con `d.suonato = true`. Nessuna frase nuova registrata.
- **A schermo (I)**: scritte brevi mandate da `A.avviso` in `regia-montagna.js`, metodo `manda`. Nessuno stile nuovo.
- **A trama (L)**: contenuto «indizio» usa le frasi delle sorprese già scritte. Se ne vuoi una della storia, basta un testo da mettere in `indizio()`.
- **Alla regia**: giro Mac con `prove/spigolo-mac.txt` = `<hash di prima> aereo`.

## Limiti
- I modelli nuovi, l'operaio e il giro C della prova non sono mai girati in un browser. Suono e fluidità mai giudicati nel gioco; gesti di chi apre la cassa e vassoio in mano neppure.
- Il vassoio segue la mano, ma la posa di chi scia non cambia.
- Il costo misurato è solo di calcolo, su questo PC; quello della scheda grafica e del telefono non è misurato.
- Un pacco ancora in aria quando si chiude il gioco si perde.
