**Portato su main** da questa chat, su richiesta di Fabio: scatti (A), percorsi (B), meno copione (C) e la gente in piedi che cambia posto (versione provata `f9fd09f8`: 106 prove, 9 rosse, tutte con lo stesso errore anche su main). Il sito non è stato pubblicato: lo fa la regia. Prima dei giretti: `29b7780f`; solo gli scatti: `83fd302d`.

# Gente viva — chi scia e chi fa festa

Ramo `claude/spigolo-gente-viva`. Fabio: «troppo scriptati, a scatti, non fluidi»; chi scia va troppo veloce e non lascia tracce; alla festa e in rifugio sono rigidi, fanno sempre la stessa cosa, in fretta, e ricominciano.
Prima ho misurato, poi ho cambiato, poi ho rimisurato con lo stesso strumento.

## Gli strumenti (servono anche ad altri)

| comando | che cosa dice |
| --- | --- |
| `node prove/gente-viva.mjs [stubn saxner kalcher paese sentieri]` | due minuti delle terrazze vere (e del paese e dei sentieri, con `banco-paese.mjs`), senza grafica. Per ogni cosa che si fa: velocità di busto, testa e braccia, strappi, durata e pausa dei gesti, quante volte torna lo stesso gesto, quanto è un ciclo, quanti vicini fanno la stessa cosa nello stesso momento, piedi che scivolano. Circa 30 s a terrazza |
| `node prove/sciatori-vivi.mjs` | chi scia: velocità per livello e pendenza, frenate, spinte, curve tutte uguali, quanto dura una traccia |
| `node prove/gente-viva-film.mjs cartella pista scia esperto stubn saxner kalcher` | filmini e strisce, sempre dalla stessa inquadratura (server Vite acceso, `PORTA=`) |

`SRC=cartella src` misura un'altra versione, `PASSA=1` fa uscire con errore se si torna indietro.

## Perché non si vedevano le tracce

Non era il colore. Quattro cause insieme:

1. Tutti gli sciatori scrivevano in un anello di 2200 pezzi: con la pista piena si riscriveva da capo in 10–20 secondi.
2. `gia()` chiede «è già passato qualcuno?» e contava anche **il passaggio appena fatto dallo stesso sciatore**, perché l'anello lo fanno avanzare gli altri: la traccia nasceva già consumata.
3. La forza partiva da 0,8, divisa ancora per i passaggi, e oltre i 45 m il contrasto scendeva a 0,3.
4. La larghezza non dipendeva da quanto si deraspa: curva condotta e frenata lasciavano lo stesso segno.

Ora: anello da 3600 pezzi, più lunghi quando sono lontani (stesso disegno, meno pezzi); ognuno riconosce la sua penna; forza 1,25; contrasto lontano 0,7 solo per gli altri (chi gioca resta com'era); la larghezza e lo sbuffo nascono dall'angolo fra gli sci e la strada.

## Chi scia

`src/fisica-sci.js` fa nascere la velocità da pendio, attrito, aria e presa delle lamine, per livello. Ognuno ha una velocità che gli piace su quella pendenza; in curva perde, sul piano spinge coi bastoni, con gente davanti rallenta, prima di fermarsi frena. In contropendenza va avanti a scaletta, non resta piantato.
Il corpo usa la spinta laterale vera: più carico, più flessione; l'angolazione segue la curva che sta facendo e non un'onda regolare; l'inclinazione non può cambiare di colpo.

## Alla festa e in rifugio

`src/intenzioni.js` è nuovo. Prima ogni azione era un ciclo a orologio (`frac(t / 9,6)`): bastava guardare venti secondi. Ora:

- **un'intenzione che dura** (segue il discorso, beve, aspetta, cerca qualcuno; ballerini: balla, piano, canta, riposa, chiacchiera) e una memoria delle ultime tre cose fatte;
- **cerchi di 2–5 vicini** che si passano la parola: uno racconta e guarda ora l'uno ora l'altro, gli altri guardano lui e annuiscono, ogni tanto tacciono; la battuta fa ridere ognuno col suo ritardo, qualcuno no;
- **gesti a evento**: durata sempre un po' diversa e poi una pausa vera (`Mente.giro`);
- **chi balla** ha il suo stile, il fiato che cala, le braccia di solito a metà tempo; non prende la figura di un vicino; si ferma, riprende fiato, si gira verso qualcuno e ci parla;
- **le cose fatte insieme restano insieme**, ma ogni tanto: brindisi ogni 32–70 s, sci dei bicchierini ogni 38–83 s, foto con pause in mezzo;
- **i passaggi** partono dagli occhi, poi testa, busto, bacino e mani (`svolta`/`raccorda`), i piedi per ultimi. Polsi e gomiti di chi è alla festa hanno un limite di velocità più basso; chi scappa tiene quello di prima.

Chi non ha una mente (soccorsi, prove) sceglie i gesti come prima: le funzioni in `movimenti.js` hanno le stesse firme.

## In paese e sui sentieri

Richiesta arrivata a lavoro iniziato: «ma come après-ski npc ovunque». Il copione (dove andare, che cosa fare) resta di `gente-paese.js` e `gente-sentieri.js`; `strada()` in `intenzioni.js` aggiunge la persona:

- quando il copione cambia posa di colpo il corpo ci passa, non salta;
- chi va insieme ha un discorso vero, con turni, sguardi e risate; chi aspetta usa i gesti di riposo di `daFermo`;
- con la paura si spegne tutto: chi scappa non fa complimenti.

Tre difetti trovati alla radice, e valgono per tutti:

1. **Il passo batteva.** Quando un piede si staccava il bacino saltava di 4 cm in un fotogramma. Ora risale col suo peso (`Corpo.scende`), e sui gradini il corpo arriva dopo i piedi.
2. **Chi usciva da una porta compariva mezzo metro per aria**, rannicchiato: il rientro al posto lo tirava ancora verso quello di prima.
3. **Chi scappa** poteva scansare la folla andando incontro a chi spara. L'ha visto `fuga.mjs`, che tira a caso: era rossa 7 volte su 12 con le mie modifiche, ora 0 su 24 (`senzaIncontro` in `persone.js`).

## I numeri

Prima = `origin/main` 7f7f20ba, dopo = questo ramo unito allo stesso `main`; stesso rilevatore, stesso seme, due minuti.

| luogo (persone) | strappo m/s² | braccia °/s (99º) | uguali | ciclo | insieme % | scivola cm/min |
| --- | --- | --- | --- | --- | --- | --- |
| Stub'n (66) | 70 → 13 | 865 → 322 | 5,1 → 2,6 | 0,63 → 0,36 | 20 → 12 | 25,7 → 14,1 |
| Saxner (27) | 39 → 10 | 612 → 258 | 5,7 → 2,9 | 0,59 → 0,32 | 17 → 2 | 1,7 → 1,7 |
| Kalcher (16) | 6 → 5 | 104 → 96 | 9,2 → 4,7 | 0,77 → 0,42 | 2 → 0 | 6,0 → 6,0 |
| paese (34) | 179 → 40 | 331 → 187 | 1,6 → 1,2 | 0,32 → 0,33 | 6 → 9 | 27,6 → 28,2 |
| sentieri (19) | 121 → 22 | 242 → 196 | 1,1 → 1,1 | 0,33 → 0,33 | 7 → 7 | 26,5 → 26,8 |

Chi scia, km/h, media (95º centesimo), sulla ripida: principiante 10 (16) → 10 (24), medio 22 (33) → 18 (25), esperto 37 (53) → 36 (52). Sul piano: 12 → 5, 23 → 8, 29 → 13.
Spinta laterale 99º: 5,3 / 12,8 / 24,0 → 4,4 / 7,4 / 15,2 m/s². Un pezzo di traccia resta 45 s invece di 19,5, con forza 1,06 invece di 0,61.
(Il «prima» di chi scia è di `main` all'inizio del lavoro, 0a983230.)

## Secondo giro (sopra `claude/spigolo-nuvola`)

Dopo aver visto i film: la fila della Stub'n, le schiene ferme al braciere, il busto fermo di chi scia, gli angoli nelle tracce, i piedi che scivolano.

- **I piedi stanno fermi.** Il piede rotolava attorno a un asse sbagliato rispetto alla gamba. Ora l'asse è lo stesso per suola, caviglia e appoggio (`VERSO_OSSO`). Il rilevatore misura il punto della suola che tocca terra, non più la caviglia: per questo i numeri «scivola» qui sotto non si confrontano con la tabella di sopra.
- **La «fila» erano i quattro della sci-grappa**, sempre in posa, e nel film lo sci mancava. `src/sci-grappa.js`: fra un giro e l'altro lo sci sta in piedi accanto al primo e loro chiacchierano in cerchio; poi si allineano, bevono insieme, ridono e si sciolgono.
- **Chi sta fermo si muove** (`passetti` in `intenzioni.js`): passo piccolo, mezzo giro, schiena al fuoco e poi di nuovo mani.
- **Le spalle anticipano la curva** (`mossa` in `gente-pista.js`): guardano dove si andrà fra mezzo secondo; chi impara gira con le spalle, e gli sci dietro.
- **Il bastone pianta.** La piantata c'era già (`pianta-pista.js`) ma scattava solo se il peso superava 0,2: un medio non piantava due cambi su tre. Ora ognuno decide a ogni cambio se piantare. Fra una piantata e l'altra il puntale sta 4 cm sopra la neve: prima in curva strisciava per metri.
- **Tracce**: il solco segue i piedi con mezzo sci di ritardo, e passa da due solchi a uno con un margine. Gli zig-zag però venivano dalla strada: chi scansava piano andava di lato come un granchio. Ora lo scarto di lato dipende dalla velocità (`cervello.js`); con qualcuno a meno di 14 m resta tutto com'era.

| | prima di questo giro | dopo |
| --- | --- | --- |
| suola che scivola, cm/min: Stub'n, Saxner, Kalcher | 15,8 · 8,4 · 11,0 | 4,5 · 2,6 · 2,5 |
| lo stesso: paese, sentieri | 72,4 · 91,9 | 8,2 · 7,7 |
| strappo m/s²: Stub'n, Saxner, Kalcher, paese, sentieri | 13 · 9 · 5 · 42 · 22 | 15 · 10 · 5 · 34 · 19 |
| spalle che girano per curva (principiante, medio, esperto; studio) | 10° · 24° · 51° | 29° · 38° · 68° |
| cambi di curva col bastone (medio, esperto) | 33% · 63% | 44% · 70% |
| puntale che striscia a terra, il peggiore | 5,3 m | 0,1 m |
| pieghe secche nella strada, ogni km | 8,7 | 4,2 |

Costo: Stub'n, Saxner e Kalcher come prima di questo giro (differenze entro il 3%); paese e sentieri circa 5% in più, ancora sotto l'originale di `main`.

## Terzo giro: scatti (A), percorsi (B), meno copione (C)

**Ho letto le richieste della regia del 29 dicembre: A scatti, B percorsi, C meno copione; 30 fps stabili in Ultra e al massimo 1 ms in più per la gente.**

### A. Gli scatti

`prove/gente-scatti.mjs` guarda bacino, testa e piedi a ogni fotogramma come si vedono sullo schermo (1080 righe), a 45 e 30 fps e con fotogrammi irregolari da 15 a 40 ms, a 5, 15, 40 e 100 metri. Un corpo non può stare lontano dalla curva che passa per i fotogrammi vicini: quanto ne sta fuori è lo scatto. Salti visibili al minuto per persona, a 5 metri (15 per la pista):

| | online il 29 mattina | main | adesso |
| --- | --- | --- | --- |
| paese, 45 fps | 64 | 0,1 | 0,1 |
| paese, 30 fps | 123 | 1,4 | 0,2 |
| paese, irregolari | 87 | 0,5 | 0,1 |
| sentieri, 30 fps | 61 | 0 | 0 |
| Stub'n, 30 fps | 3,3 | 0,1 | 0 |
| pista, irregolari, quando uno va a fermarsi | – | 115 | 0 |

- Quasi tutto quello che si vede online viene da prima del primo giro.
- Trovato adesso: chi scia e va a fermarsi al bordo prendeva lo spostamento di lato dal fotogramma prima. A tempi irregolari saltellava di 10–17 cm. Corretto in `scia()`.
- Le ipotesi della regia: `diretto` non c'entra in paese e sui sentieri (lì vale sempre) e in Ultra riguarda solo chi sta oltre 140 m; ora comunque decide la durata media dei fotogrammi, con un margine fra acceso e spento. Il rientro nell'inquadratura rifà subito la posa: nessun salto misurato.
- Sui gradini la quota prende velocità come un corpo (`Corpo.sale`), il ginocchio cede prima, chi riparte non resta con una gamba tutta indietro. Chi porta gli sci si gira piano (`ingombro`).

### B. I percorsi

`prove/percorsi.mjs` segue tutti per otto minuti (`MAPPA=` disegna le strade dall'alto, `DIMMI=1` racconta i motivi); `prove/percorsi-film.mjs` fa il filmino dall'alto. Fogli (rosso prima, verde adesso): `prove/fogli/gente-viva-percorsi.jpg`, `-stubn.jpg`, `-pista.jpg`; `-esperto.jpg` sono fotogrammi vicini di chi scia bene.

| | paese, main | paese, adesso | sentieri (uguali) |
| --- | --- | --- | --- |
| dietrofront senza motivo, a testa ogni dieci minuti | 2,87 | 0,62 | 0,45 |
| giri su sé stessi | 1,28 | 0,62 | 0,15 (era 0,23) |
| strada fatta rispetto alla più corta | 1,35 | 1,03 | 1,07 |
| zigzag | 22,0 | 15,4 | 23,9 |
| soste senza niente davanti | 5% | 6% | 1% |
| spigoli ogni cento metri | 4,7 | 5,0 | 2,0 |

- Ognuno va in un posto perché gli manca qualcosa: scaldarsi, mangiare, leggere il menu, la vista, chi sale, un amico, il pulmino, la macchina, casa (`mete-paese.js`, motivo in `p.m.perche`). Il negozio non c'è: sta fuori dalla zona dove si cammina.
- Le strade: filo tirato sulla griglia e poi curva (`Passeggio.tira`). Chi accompagna sta di fianco, dal lato dove già si trova, e punta a dove l'altro sarà fra poco: prima gli girava attorno.
- **Non migliorati**: soste a vuoto e spigoli. Chi scia e le terrazze non li ho misurati con questo strumento.

### C. Meno copione

`prove/copione.mjs` segue ognuno per tre minuti.

| | online il 29 mattina | main | adesso |
| --- | --- | --- | --- |
| gesti uguali a uno già fatto, Stub'n | 64% | 23% | 18% |
| gesti uguali, Saxner | 33% | 23% | 22% |
| tornano alla neutra fra due gesti, paese | 54% | 7% | 12% |
| la testa parte prima dei piedi, paese | 18% | 36% | 81% |
| la testa parte prima dei piedi, sentieri | 43% | 53% | 85% |
| strappo della mano ai cambi, paese (m/s², 99º) | 1736 | 186 | 120 |
| strappo della mano ai cambi, Stub'n | 34 | 24 | 50 |
| strappo della mano ai cambi, Saxner | 30 | 16 | 35 |
| partono insieme (1 = per caso), Stub'n | 1,81 | 1,30 | 1,32 |

- Dentro `movimenti.js`: prima si voltano occhi e testa, poi il busto, poi i piedi (`guida`); le mani girano attorno al fianco invece di attraversare la pancia; prima del primo passo il peso va sul piede che resta (`carica`, per ora solo in paese).
- Dentro `intenzioni.js`: alla festa si sceglie per sete, freddo, stanchezza, curiosità, compagnia; ogni gesto fa una strada un po' sua (`arco`); chi racconta usa ora una mano, ora l'altra, ora tutte e due.
- I gesti uguali rimasti sono quasi tutti contatti: sorsi, brindisi, chi mangia, chi si abbraccia, chi batte le mani.
- **Peggiorati rispetto a main**: lo strappo della mano ai cambi alla Stub'n e alla Saxner (la punta massima delle braccia invece scende), e il ritorno alla neutra in paese. Il passaggio del peso si misura appena: 0,7 cm.

### Come si aggancia un gruppo nuovo (i Krampus)

1. I posti e i bisogni: `p.bisogni ??= new Bisogni(p.seme, gusti, tempi)` (`src/bisogni.js`). I bisogni possono essere suoi, per esempio `{ sciare: 300, fame: 500, sonno: 900 }`, coi secondi che ci mettono a salire.
2. Quando uno ha finito, non a ogni fotogramma: `p.bisogni.passa(t, ambiente(mondo))`, poi `scegli(offerte)`. Ogni offerta è `{ nome, toglie: { fame: 1 }, metri, passi }`. Fatta la cosa, `fatto(offerta)`. L'esempio completo è `src/mete-paese.js`.
3. Camminare: `Passeggio.via()` dà la strada morbida; `Corpo.sale()` la quota; `Corpo.carica()` il peso prima di partire.
4. Il corpo: la persona ha `assente` e `recita` nella scheda, e `strada()` in `intenzioni.js` pensa da sola a sfumare le pose, agli occhi e alle chiacchiere. Il copione sceglie solo la posa del momento, e deve darne una a **ogni** fotogramma, anche in quello in cui finisce una cosa.
5. Un campo nuovo su `Corpo` va dichiarato nel costruttore, dopo aver controllato che il nome non ci sia già: `posato` c'era, l'ho riusato, e i piedi hanno cominciato a scivolare.

## Quinto giro: chi è in piedi cambia posto (`src/giretti.js`)

Fabio: «sistema la Saxner, chi è in primo piano resta fermo». Era vero dappertutto: alla festa ognuno aveva un posto fisso e le intenzioni cambiavano solo i gesti. In quattro minuti facevano un paio di metri, e quelli davanti davano le spalle il 100% del tempo.

- Quando gli va, uno sceglie coi bisogni di `bisogni.js`: il fuoco, il bordo con la vista, un gruppo di amici, chi è a tavola, chi suona. Dove c'è già folla ci va meno volentieri.
- Guarda dove va, si volta, sposta il peso, cammina fra i tavoli e la gente col bicchiere fermo in mano, e all'arrivo entra nel discorso di chi trova. A volte l'amico lo segue.
- Al massimo uno su cinque è in cammino nello stesso momento. Il primo si muove entro mezzo minuto.
- Il posto nuovo diventa la sua casa (`d.x`, `d.z`, `d.giro`): se scappa per uno spavento, torna lì.
- Non si muovono mai: bambini, chi balla, chi siede, chi ha un copione o un posto preciso (`fisso`, `via`, `vicini`, `davanti`).
- Serve `g.pedana`; il braciere lo trova da solo accanto a chi si scalda. Un gruppo nuovo con una pedana, gli ostacoli e gente in piedi ce l'ha senza fare altro.

Rilevatore: `node prove/giretti.mjs [saxner stubn kalcher]` (`DIMMI=1` una riga a testa).

| quattro minuti (main → adesso) | Saxner | Stub'n |
| --- | --- | --- |
| spostamenti a testa | 0 → 3,6 | 0 → 3,2 |
| di spalle a chi guarda dalla telecamera | 75% → 42% | 29% → 37% |
| più a lungo nello stesso punto, in media | 240 → 74 s | 240 → 89 s |

Chi cammina non entra mai in un tavolo; una volta su 1852 misure, alla Stub'n, è passato a 24 cm da un altro. Le 106 prove: 11 rosse, tutte rosse anche su main.
Foglio (rosso prima, verde adesso): `prove/fogli/gente-viva-saxner.jpg`.
Costo: circa 0,05 ms alla Saxner e niente di misurabile alla Stub'n. Contro main, tutto compreso: Saxner 0,75 → 0,88 ms, Stub'n 1,84 → 2,01.

## Quanto costa

Quarto giro (B e C) contro main di oggi, in Node, tre misure alternate, valore a metà: Stub'n 1,99 → 2,04 ms, Saxner 0,81 → 0,85, paese 1,32 → 1,02, sentieri 0,79 → 0,81. Meno di un decimo di millisecondo in più; il tetto è 1.

Prima di questo giro:


Millisecondi di processore a fotogramma, in Node, versioni alternate, valore a metà:

| | prima | dopo |
| --- | --- | --- |
| Stub'n | 2,15 | 1,80 |
| Saxner | 0,75 | 0,68 |
| Kalcher | 0,37 | 0,31 |
| paese | 1,08 | 0,97 |
| sentieri | 0,86 | 0,72 |
| pista (media) | 0,32 | 0,24 |

Il comportamento nuovo da solo costava **di più** (+0,15 alla Stub'n). Il guadagno viene da un'altra parte: i corpi ricevevano i campi uno alla volta, in ordine diverso, e il motore di JavaScript li trattava come diciassette tipi di oggetto; 54 sciatori su 59, con più di cento campi, erano diventati dizionari. Ora nascono con tutti i campi (`Corpo`, `SCHEDA` in `persone.js`, `scheda-sciatore.js`).
**Per tutti: un campo nuovo su un corpo o su uno sciatore va aggiunto anche lì**; funziona comunque, ma se ne mancano molti si torna lenti.

## Prove

Quarto giro, unito a main d389132f: 106 prove, 12 rosse. Undici sono rosse anche su main con lo stesso errore. Dopo l'ultima unione (3b429621) ho rifatto le 50 del pezzo e di quello che è cambiato su main: 15 rosse, tutte rosse anche su main. `gente-insieme` va a sorte: su otto semi 69 cadute contro le 70 di main. Le altre 60, già rosse su main, non le ho rilanciate.

Giri precedenti:

`npx vite build` a posto; `fuga.mjs`, `protetti-urti.mjs`, `gente-sentieri.mjs` verdi. Restano rosse, uguali su `main` pulito: appoggi e misure della festa (contatti-conversazione, distesi, gesti-npc, ghette-festa, inerzia-gente, maniche-festa, misure-sagome, movimenti-misura, panca-calzoni, righe-festa, snodi-folla, sorso-festa, tute-officina) e sedici della pista e degli abiti (fra queste flessione-pista, presa-pista, pista56, ruzzolone, angolazione-sci).

`bambini-salvi.mjs` ha fermato un mio errore: la spinta in avanti delle mani valeva anche per l'adulto che prende per mano un bambino, e la presa scivolava di 4 cm. Ora vale solo per chi è tranquillo.

## Non è finito

- In paese lo strappo è 33, ancora sopra il limite di 30 di `PASSA=1`: scalini della cassa con gli sci in spalla.
- Uno in piedi può ancora restare nello stesso punto fino a un minuto e un quarto. Chi balla, chi è seduto, chi fa il trenino e i bambini non cambiano posto.
- Alla Kalcheralm in piedi c'è una persona sola: lì cambia poco.
- Restano scatti rari di un braccio oltre i 1000 °/s: in paese, e alla Stub'n chi barcolla mentre si siede o cade.
- `giornata-paese.mjs`: la storia «ritrovo» parte sempre, ma quando lo decide il caso. Prima di unire `main` arrivava una volta dopo 561 s e la prova ne aspetta 480; unito `main` è verde. Se torna rossa, guardare prima quello.
- Non visto: il gioco vero sul PC di Fabio, i 45 fps, il costo della scheda grafica con le tracce più lunghe. Paese e sentieri sono misurati e disegnati dall'alto, mai filmati da vicino.

## Dove tocco il lavoro degli altri

- `giornata` ha riscritto molto di `gente-paese.js`: lì cambio l'altezza della spalla in `sci()`, e in `passo` e `segue` la velocità che non può cambiare di colpo (`vira`).
- `gesti` ha portato `turno` di `gesti-vivi.js` in `movimenti.js`: nella fusione chi ha una mente segue il suo discorso, gli altri il loro turno.
- `prossimita`: `raccorda` del sorso sta in `gesto-sorso.js`, così non ci pestiamo le righe.
- Oste e camerieri restano della chat `gesti`: non li ho toccati.

## Sesto giro: la fuga, e chi da caduto ripartiva da solo

`prove/fuga.mjs` era rossa sulla main `380d06d5` («nessuno corre verso chi spara», 4,58 m). Nessuno correva verso lo sparo: una donna scappava dalla parte giusta, inciampava e, **da sdraiata**, il corpo ripartiva da solo fino a 7,5 m/s per otto metri. Il difetto stava in `cadere.js` da prima: c'è anche nella versione online `a1d5eb84`; i corpi nuovi l'hanno solo fatto uscire in quella prova.

- **Motivo:** ossa e riflessi tirano fra loro, e ogni tanto la somma spingeva tutto il corpo. `pesa()` lo impediva in su, niente lo impediva in orizzontale.
- **Adesso:** `striscia()` in `cadere.js`: a terra il corpo intero non può andare più svelto di prima, se non per la spinta del pendio. Contro un tavolo ne esce senza prendere slancio.
- **Misura nuova, `prove/cadute-spinta.mjs`**, 240 cadute per terreno. Chi riparte oltre 0,8 m/s: piano 14 → 0, 15 gradi 5 → 0, 27 gradi 3 → 0. Il peggiore: 6,10 → 0,28 m/s.
- **Costo:** uguale, circa 73 microsecondi per persona che cade.
- **Prove:** `fuga`, `cadute-gente`, `gambe-caduta`, `rialzarsi`, `inerzia-gente`, `catene-festa63`, `protetti-urti`, `bambini-salvi` verdi. Le rosse della batteria sono le stesse senza questa modifica; molte perché le maglie finte di `figurante-pista.mjs` non hanno `userData`. A `banco-festa.mjs` l'ho aggiunto io, e `giretti` è tornata verde.
- **Foglio:** `prove/fogli/gente-viva-caduta.jpg`, la stessa caduta prima e dopo. Non visto nel gioco vero.
