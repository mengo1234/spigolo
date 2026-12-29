# Claude · aereo, pacco e regia degli eventi

Ramo `claude/spigolo-aereo`. Incarico F, 28/12. Visto in partita una volta, giro Mac 52399109359 sul commit `90541012`: esiti A e B riusciti, nessun errore. Il giro 52408497593 sul commit `f518b41e` si è fermato per due errori della prova (imponeva una radura fuori vista, che il gioco ora rifiuta) e del lavoro nuovo ha dato solo due foto, senza aereo: ora la prova va a tratti indipendenti. Il giro 52416394422 su `ba721d50` è passato tutto, 41 foto: atterraggio, mongolfiera, neve in polvere e persone alla cassa visti in partita. L'aereo rifatto è stato visto nel giro 52422232565 su `5d63b9f7`: tutto passato. Il caso senza worker è passato sul PC (11 foto, livello media): aereo e cassa sono gli stessi.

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
- **Aereo che atterra** (`montagna-atterraggio.js`): si posa in salita su una striscia di neve vicino alla pista (45 su tutta la carta), alza la neve con gli sci, lascia i solchi, gira in cima e si ferma. Se vai accanto all'ala il pilota ti saluta; poi riparte in discesa, e se gli scii accanto dondola le ali. Se sei tu sulla striscia riattacca. Se lo ignori restano solo i solchi, da trovare.
- **Mongolfiera** (`montagna-mongolfiera.js`): passa bassa trascinando una fune. Meccanica nuova: la raggiungi, la tieni e scendi alla sua velocità finché tocca terra; se tiri troppo la fune scappa e la riprendi. Tenerla in una volta sola rende di più. Poi il pallone si affloscia e chi pilota scende. Se la ignori butta la zavorra e riparte: un sacchetto resta sulla neve, anche riaprendo il gioco.
- **Neve in polvere** (`montagna-neve.js`): sbuffo e grumi attorno alla cassa, polvere lungo l'orlo del telo, scia degli sci e vento dell'elica, tonfo del cesto.
- **Vassoi**: da un banchetto all'altro vicino a un rifugio. Ogni strattone rovescia un bicchiere.

File nuovi: `aereo-materia`, `aereo-officina`, `aereo.worker`, `montagna-cose`, `aereo-volo`, `aereo-luogo`, `aereo-evento`, `aereo-forme`, `aereo-scena`, `regia-montagna`, `montagna-vie`, `montagna-marmotta`, `montagna-lanterne`, `montagna-vassoi`, `montagna-neve`, `montagna-atterraggio`, `montagna-mongolfiera`, `montagna-pallone`. Agganci in `stranezze.js`: 7 righe. Nessun file altrui, tranne la documentazione in `MONDO_VIVO.md`.

## Dopo le prime foto
- **Il difetto più grosso**: chi scia non vedeva mai il paracadute (0 passaggi su 60) e l'aereo in meno della metà, perché al momento del lancio la radura era già alle spalle. Ora radura e rotta si scelgono per dove sarai fra una quarantina di secondi. Ora su 48 passaggi l'aereo entra nell'inquadratura nel 96%, il telo aperto nel 56%, nessuno dei due nel 4%. Misura: `node prove/aereo.mjs vista 0` e `vista 1`.
- **Niente scatti**: la rotta si cerca a fette di circa un millesimo per fotogramma; i modelli li scolpisce `aereo.worker.js` fuori dalla partita. Senza operaio si fanno in pagina, più semplici.
- **Modelli rifatti** con le sostanze di `sostanze.js`. Aereo: fori veri con guarnizioni e cornice spessa, ribattini, battistrada, comandi che si muovono, pilota, abitacolo. Cassa: cinghie avvolte con fibbia, maniglie di corda, assi smussate. Telo: orlo doppio, si rovescia sottovento e si affloscia a pieghe. Marmotta: saldature incavate, si schiaccia quando rimbalza, si sgonfia in una pelle grinzosa.
- **Aereo rifatto il 29/12**, chiesto da Fabio («fatto molto meglio»): cofano aperto col motore stellare a nove cilindri alettati, aste, cavi e scarico; tre pale svergolate che si vedono a giri bassi e diventano disco in volo; naso dell'ala in gomma, fari, attacchi dei montanti, superfici nervate, puntoni di coda; sci con lame, piastra e molle; targa RC27 e stemma inventati; sporco e fuliggine dietro lo scarico.
- **Tre livelli**: aereo 211.000 triangoli entro 55 m (prima 152.000), 57.000 fino a 190 m (45.000), 22.000 oltre; sui telefoni lenti il più fitto non si chiede.
- `prove/spigolo-aereo.mjs`: il cielo segue la camera (nelle foto di prima era nero per colpa della prova), giro C su una pista vera visto dagli occhi di chi scia, giocatore vicino quando la cassa la apre un altro, foto di marmotta, vassoi e fiaccolata.
- `prove/aereo-anteprime.mjs` disegna le forme in Node, senza browser: serve a giudicare la sagoma, **non è un'immagine del gioco**.

## Voti severi alle foto del giro 52399109359 (modelli vecchi)
| Foto | Camera | Difetto | Voto | Che cosa è cambiato dopo |
|---|---|---|---|---|
| A1, A3, B1 | del gioco, a 190 m dalla radura | aereo e telo non si vedono | 2 | radura e rotta scelte per dove sarai |
| B3 | del gioco | telo tagliato dal bordo in alto, si vede solo la cassa | 4 | come sopra |
| A2 aereo | teleobiettivo, lontano | sagoma giusta, piccola | 6 | modello rifatto; foto da 13 m |
| A4, B4 telo in discesa | 26 m | cielo nero; in A4 mancano le funi | 4 | cielo e funi seguono la camera della prova |
| A5, B5 cassa appena giù | 13 m | telo ancora gonfio sopra la cassa; cielo nero; in A5 niente funi | 3 | foto ogni secondo circa mentre si affloscia (A5b) |
| A6, A7 cassa aperta | 3 e 6,5 m | cassa cruda, palline segnaposto, mani sui bastoncini | 4 | assi, cinghie, fibbie, doni riconoscibili, neve spostata; **le mani restano da fare** |
| A6, B8 telo a terra | 5–10 m | piatto, tre punte rigide in piedi | 3 | pieghe, spessore e cima arrotondata, vista solo nei disegni |
| B6, B7 | 9 e 14 m | non c'è nessuno, cielo nero | 1 | chi gioca sta vicino, così la persona compare |

Il **cielo nero** era solo della prova: la volta segue la camera del gioco e la prova la spostava senza portarsela dietro. In partita non succede. I **blocchi azzurri** di B3 sono i cubi di ghiaccio da raccogliere (`src/cubi.js`), non di questo lavoro.

## Voti severi al giro 52416394422 (aereo ancora vecchio)
| Foto | Difetto | Voto | Dopo |
|---|---|---|---|
| E2, E3, E6 atterra, gira, decolla | nuvola di neve buona; aereo da giocattolo, elica solo disco | 6 | aereo rifatto |
| E4 in sosta | la luce dell'ala è un quadrato rosa | 4 | alone tondo |
| A5, A5b cassa e telo | polvere e affloscio credibili; il telo steso resta un po' rigido | 7 | cima arrotondata |
| A6, A7 cassa aperta | assi, cinghie, stemma e doni si leggono; le mani restavano sui bastoncini | 6 | corretto, vedi sotto |
| B6, B7, B8 persone | ci sono, una apre col gesto giusto | 7 | — |
| C1, C2 dagli occhi | aereo visibile ma minuscolo, telo fuori vista | 4 | aperto |
| E8–E12 mongolfiera | pilota, cesto e fune buoni; chi tiene la fune non la stringe in mano | 7 | aperto |
| E13–E15 si sgonfia | ancora gonfia: scattate troppo presto | — | prova corretta |

## Voti severi al giro 52422232565 (aereo nuovo)
| Foto | Che cosa si vede | Voto | Dopo |
|---|---|---|---|
| E4b motore da vicino | nove cilindri, cavi, scarico, pale: regge a due metri | 8 | — |
| E4c di coda | targa, stemma, nervature, cabina vuota ma leggibile | 7 | — |
| E2, E3 atterra e gira | pale vere che girano, nuvola di neve; ombra a terra finta e sbiadita | 6 | ombra vera entro la carta vicina, sagoma più scura lontano |
| E13–E15 pallone | si corica e si stende col cesto in piedi; a terra resta gonfio, poche pieghe | 6 | aperto |
| E1 | una persona col modello semplice passa davanti alla camera: non è di questo tema | — | segnalato alla regia |

## Voti severi alla prova sul PC (`b417494b`, livello media, 32 foto)
| Foto | Che cosa si vede | Voto | Dopo |
|---|---|---|---|
| C1 scendendo, l'aereo | ora si legge subito, col faro acceso; resta piccolo | 6 | limite |
| C2 scendendo, il telo | la prova lo dà in vista ma nella foto non c'è: era sul bordo | 3 | lo sguardo gira anche di lato (fino a 10°): **non rivisto** |
| A6b mani sulla cassa | la mano vicina stringe l'orlo, a 5 cm dal punto voluto; l'altra tiene il bastone | 7 | — |
| E4, E4c, E6 aereo a terra | ombra vera con ali, sci e code | 8 | — |
| E13–E15 pallone | si corica, si svuota, resta un telo a pieghe | 7 | — |
| E11, E11b fune | non ancora afferrata; causa più probabile (non misurata nel gioco): un saltello sulle gobbe vietava la presa | — | corretto (`montagna-mongolfiera.js`, `montagna-mani.js`): **non rivisto** |

## Ultima prova sul PC (`63472c54`, livello media, 33 foto): cinque NO
| Foto | Che cosa si vede | Voto | Dopo |
|---|---|---|---|
| E12, E15, E16 pallone | fasce a punta col bordo continuo, niente quadretti, sia gonfio sia steso | 8 | — |
| E3, E4b, E4c, E6 aereo a terra | come prima: motore, sci, solchi e ombra tengono | 8 | — |
| C1 scendendo, l'aereo | sopra la cresta, minuscolo | 5 | limite |
| A3–A6c telo e cassa | **non ci sono**: l'aereo è passato senza lanciare | — | orso, lanterne e mano che stringe **mai visti nel gioco** |
| C2 scendendo, il telo | anche qui nessun lancio | — | sguardo di lato **mai visto nel gioco** |
| E11, E11b fune | il capo è ai piedi di chi scia ma le mani restano sui bastoncini; la fune è stata presa solo dopo le due foto | 4 | **aperto** |

- **Perché non ha lanciato**: non si sa. La prova non scriveva il motivo. L'aereo rinuncia per vento, tempo, posto occupato o gente sulla radura; in Node succede 28 volte su 468 e sempre per vento, due di fila sarebbe raro. La stessa prova su `b417494b` aveva lanciato in A e in C, e fra i due commit la parte che decide il lancio (`aereo-evento.js`, `aereo-luogo.js`) non è cambiata.
- **Perché la fune non è presa subito**: non si sa. La correzione del saltello non è bastata, o la causa è un'altra. Ipotesi da controllare: un percorso o una sfida attiva lungo la pista, che vieta di toccare le cose.
- **Millisecondi con l'aereo vicino**: non misurati. È uscito 0 perché la prova leggeva l'orologio finto del gioco, che era fermo.
- **Costo della regia**: 342 ms in 300 passi (1,1 ms a passo), contro 36 della prova prima. Non spiegato: può essere il PC carico, va rimisurato.
- **Prova corretta, non ancora rifatta** (`prove/spigolo-aereo.mjs`): scrive il motivo della rinuncia e riprova il lancio fino a tre volte, scrive tutto quello che può vietare la fune, misura i fotogrammi col tempo vero.

Le mani passano da `d.vesti` e `p.tiene`, lo sguardo da `d.regia`: `src/montagna-mani.js`, nessun file altrui toccato. Fermo entro 3,6 m dalla cassa, chi scia si accosta da solo di fianco.

## Prova corta sul PC (`ca4c3725`, livello media, 37 foto): un NO
Cassa, telo e fune visti in partita, senza errori nella pagina. I voti sono miei, la regia dà i suoi.

| pezzo | voto | che cosa si vede |
|---|---|---|
| telo in discesa e a terra | 8 | si gonfia, si adagia sottovento, le funi restano legate alla cassa |
| cassa e doni | 8 | legno, orso cucito, lanterne, tromba, ombre giuste; le mani arrivano sull'orlo (scarto 0 cm), i bastoni restano in mano |
| fune in mano | 5 | la fune faceva angoli secchi attorno alle gambe ed era spessa 4 cm; mani lontane 17 e 10 cm dal punto voluto |
| pallone | 8 | cuciture, spicchi a freccia, cesto; a terra l'ombra è quella vera del sole |

Le cause, e che cosa è cambiato dopo quella prova (**non ancora rivisto nel gioco**):
- **L'aereo rinunciava per il vento.** Rotta scelta col vento di quell'istante, lancio quaranta secondi dopo: una folata o un vento girato bastavano. Rifatto in Node con vento che cambia: 21 rinunce su 50. Ora il vento è una media di cinque secondi e l'aereo riprende la mira e si sposta di lato con le ali fino a 75 m: 0 rinunce su 50, massimo 1,5 m dalla meta. Sopra 7 m/s non si lancia, come prima.
- **La presa arrivava tardi per una gara.** La fune era a portata dopo 4,9 s, ma passando sotto l'arco era partita la gara della pista, e in gara gli eventi non si toccano: 25 s dopo la prova toglieva il divieto da sola. Ora entro 60 m dal pallone, o con la fune in mano, `gare.tregua` resta a 1 come fanno già i mezzi e il copione. Le gare già cominciate non si toccano.
- **La fune.** Si stringe il punto teso, non la fine: il resto striscia dietro. 34 nodi invece di 18, spessa 2,6 cm, spigolo massimo 3 gradi in Node. Se è troppo lontana si tira verso di sé con tutt'e due i pugni.
- **ms veri** (Radeon 890M, 1024×640, media): 15,6 con l'aereo fermo davanti, 13,6 senza, cioè 2,0 ms. Regia degli eventi mentre passa la mongolfiera: 0,32 ms per passo, non 1,1; di questi 0,25 sono la mongolfiera.

## Visto nello studio, 29 dicembre (non in partita)
Pagina `prove/montagna-studio.html`, corpo e mani veri, sui Mac: `giro-mac.sh montagna-studio dopo` (giri 52523564114 e 52526674042).
- **Fune, da 5 a 8.** Passa dritta nei due pugni, a 2–8 mm dal centro della presa, con le quattro dita chiuse attorno. Tolti: il ritardo di un fotogramma, gli spigoli da vicino, la frustata della coda alla presa (la punta da 173 a 10 m/s). Resta che nei primi due decimi, mentre le mani si chiudono, la fune sta a 4–5 cm.
- **Ombra del pallone, 7.** Larga e chiara in alto, raccolta e azzurra in basso. Trovata e tolta l'ombra del pallone precedente, che restava sulla neve per sempre. L'orlo a 2,4 m è stato ammorbidito ancora dopo le ultime foto. Resta un ovale, non la sagoma vera.
- **Vassoio**: suona una volta sola quando ci pensa l'audio (`d.suonato`).

## Misure (Node, rilievo vero, dadi fissi)
- **Lanci**: 468 partiti con dodici venti (da 0 a 6 m/s liberi, metà con raffiche), 440 posati, 28 rinunce per vento, **0 in zone vietate**. Scarto dalla radura: massimo 1,7 m; colpo massimo 8,4 m/s; dal via al contatto 59 s (mediana); l'aereo sta almeno 72 m sopra la neve sul tratto del lancio.
- **Radure**: 117 su tutta la carta, cercate un millesimo per fotogramma. Lo stesso lancio a 20, 60 e 144 fotogrammi finisce entro 2 cm.
- **Esiti**: rinuncia per vento, nebbia e gente; aperto da te con tutti e quattro i contenuti; da altri; insieme; arrivo tardi; allontanamento a 3 km; tracce dopo la riapertura; salvataggio rotto; uscita a metà.
- **Regia**: in dieci ore finte 91 eventi, uno ogni 6,6 minuti, mai due insieme, almeno 156 s di quiete. Zero eventi in quindici minuti di Scuola, dimostrazione, primi passi, gara, griglia, percorso, yeti, seggiovia.
- **Calcolo per fotogramma** (mediana / 99%, con altre sei prove accese): aereo 0,01 / 0,4 ms; il telo in discesa è passato da 0,94 a circa 0,15 di mediana e mentre si posa da 1,05 a circa 0,25, con la stessa maglia; atterraggio 0,02–0,14; mongolfiera 0,07, mentre si affloscia 0,47 per 15 secondi; cassa aperta 0,01 / 0,1; nessun evento 0,006.
- Come si rifà: `node prove/aereo.mjs lanci 0`, `lanci 1`, `esiti`, `regia`, `altre`, `neve 0`, `neve 1`, `neve 2`, `gente`, `scena`. Tutte e otto passate su Linux, una macchina per prova (giro 52415172132 su `243a75f9`): passo intero 0,09 ms mentre il telo scende e 0,11 mentre si posa, 99% sotto 1,4; ricerca della rotta 1,1 ms, 95% 1,3; aereo in vista nel 94% dei passaggi, telo nel 60%, nessuno dei due nel 6%. Sul PC condiviso, con 31 processi Node di altre chat, `scena` e `vista 1` sono cadute solo sui tempi.
- **Atterraggio**: 6 su 6 si fermano e ripartono; 33 m/s al contatto. **Mongolfiera**: chi la segue con cura la porta a terra 8 volte su 8, 6 senza mai perdere la fune; chi inchioda la perde.
- **Pacco salvato in volo**: appena lanciato, a metà discesa, a terra chiuso e con un salvataggio rotto.

Difetti trovati dalle prove e corretti: col vento forte le funi non bastavano e quattro pacchi finivano sul ripido; sul pendio il tempo di discesa si contava dalla neve sotto il pacco e non dalla radura; `persone.vicine` salta i bambini, quindi per gli spazi liberi si leggono i gruppi.

## Righe chieste agli altri
- **A prossimità**: chi sta entro 400 m alzi la testa. `vivo.su('paracadute', (d) => { if (d.stato === 'visto') … })` con `d.x, d.y, d.z`; per la marmotta `vivo.su('marmotta', …)` con `stato: 'passa'`.
- **A cadute (E)**: per dare tu i premi, `vivo.su('pacco', (d) => { if (d.premio) { d.preso = true; … } })`. Lo stesso per `marmotta`, `fiaccolata`, `vassoio`. Sci solitario, traccia nella neve fresca e gobbe del gatto restano tue: si possono aggiungere a `mondo.montagna.eventi`.
- **A audio (H)**: `vivo.su('motore', (d) => …)` dà posizione e velocità ogni 0,5 s; appena ascolti, il ronzio di ripiego tace. Servono anche apertura del telo, tonfo della cassa, sfiato della marmotta (`stato: 'presa'`), bicchiere (`stato: 'cade'`), con `d.suonato = true`. Nessuna frase nuova registrata.
- **A audio (H)**, in più: `atterraggio` (`tocca`, `decolla`), `mongolfiera` (`presa`, `scappa`, `atterra`) e `bruciatore` a ogni fiammata, con `forza`.
- **A schermo (I)**: scritte brevi mandate da `A.avviso` in `regia-montagna.js`, metodo `manda`. Nessuno stile nuovo.
- **A trama (L)**: contenuto «indizio» usa le frasi delle sorprese già scritte. Se ne vuoi una della storia, basta un testo da mettere in `indizio()`.
- **Alla regia**: giro Mac con `prove/spigolo-mac.txt` = `<hash di prima> aereo`.

## Limiti
- Suono e fluidità mai giudicati nel gioco; gesti di chi apre la cassa e vassoio in mano neppure.
- Il vassoio segue la mano, ma la posa di chi scia non cambia.
- Il costo misurato è solo di calcolo, su questo PC; quello della scheda grafica e del telefono non è misurato.
- Le due mani sulla fune sono viste nello studio, non in partita. Lo sguardo di lato, la mano che stringe l'orlo, l'orso e le lanterne sono provati solo in Node o in disegni fatti sul PC. Il telo entra nell'inquadratura in poco più di metà dei passaggi, l'aereo in più di nove su dieci.
- Il tessuto del pallone a terra mostra ancora un filo di cuciture aperte da vicino.
