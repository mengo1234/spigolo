# Vista dal posto di guida (`claude/spigolo-abitacoli`)

Tasto «cambia» (G, o LB) mentre si guida: si passa dentro, su auto, gatto e motoslitta. Cede da sola a dialoghi, riprese fisse e film.

## Che cosa c'è
- **Vista** (`vista-dentro.js`): occhio dove sta la testa di chi guida, inerzia, sguardo che anticipa la curva. Viso e collo del corpo si tagliano nel loro materiale (`atleta.taglio`), l'ombra per terra resta intera.
- **Strumenti** (`strumenti-vivi.js`): giri, velocità, ora, temperatura, spie; sul gatto anche lama e neve.
- **Vetro** (`vetro-vivo.js`): neve che si posa, tergicristalli che la spazzano davvero, condensa ai bordi. **Specchi** (`specchietti.js`), **fari** (`fari-mezzi.js`).
- **Mani** (`presa-volante.js`): due prese nuove, `volante` e `manopola`, aggiunte a `PRESE` senza toccare `prese.js`. La mano rotola attorno alla corona finché il polso segue l'avambraccio. Oltre 42° di volante le mani si staccano una alla volta, si aprono e riprendono. In auto e sul gatto le mani sono nude, in motoslitta coi guanti.
- **Volante** (`volante-vero.js`): pelle, cuciture, razze coi tasti, leve. C'è solo per chi guida: 35 mila triangoli che da fuori non si disegnano. Lo stemma è una cima, non un marchio.
- **Interni** (`abitacolo.js`, `strumenti/abitacoli.mjs`): plancia liscia con cucitura, bocchette, manopole, porte con la leva vera, grana di pelle e plastica, cielo e montanti di feltro.
- Il traffico non paga i dettagli: in `abitacoli.json` `base` dice fin dove disegna chi non è l'auto guidata.
- Seduta cambiata in `guida-posa.js`: in motoslitta più indietro (prima gomito a 70°, ora 104°), sul gatto schiena indietro e volante inclinato.

## Prove
- `node prove/abitacoli.mjs`: vetri, spazzole, strumenti, occhio.
- `node prove/presa-volante.mjs`: contatto delle dita, polso e gomito su nove mezzi, dritti e girati.
- `node strumenti/anteprima-guida.mjs uscita.png familiare 0 occhio mani sinistra`: foto senza browser (senza trame né colori veri).
- In partita: `prove/spigolo-abitacoli.mjs`.

## Interni in Blender (iniziato, non montato)
Fabio: specchietto, schermo centrale e dettagli degli interni sono grezzi. `strumenti/interni.py` (Blender 5.3) modella otto pezzi: specchio, sensori sul vetro, schermo, bocca, clima, cambio, aletta, cielo (circa 76 mila triangoli, da alleggerire: il cambio da solo ne ha 24 mila). Non ancora guardati in foto, non ancora caricati dal gioco.
Da fare: `src/interni-veri.js` che legge `interni.json/bin` e li monta con `materiaFine` solo nella vista da dentro; dare ai pezzi vecchi di `strumenti/abitacoli.mjs` un numero di cosa proprio, così spariscono quando ci sono quelli veri; scrivere nella cottura i punti di aggancio per modello; schermo davanti al ciglio della plancia (ora ci affonda, bordo di sotto tagliato) con una grafica più fitta; vetro dello specchio nuovo in `specchietti.js`; montanti davanti lisci (ora a facce).

## Interni in Blender (montati, visti nello studio sui Mac il 29 dicembre)
`src/interni-veri.js` monta gli otto pezzi nelle otto auto, solo mentre si guarda da dentro; quelli semplici si spengono col bit 20 di «cose». Dove vanno lo scrive la cottura (`pose` in `abitacoli.json`). Circa 75 mila triangoli in una chiamata sola.
Schermo: cartina, radio, velocità, clima, 960×547, ristampato ogni 0,6 s. Montanti: la luce viene da una forma continua, non dai triangoli. Alette contro il cielo. Fiocchi sul vetro: strati girati e caselle vuote, niente più griglia. Specchio del pickup: era buio perché `new Vector4()` parte con w = 1.
Lo studio gira anche sui Mac: le viste stanno in `prove/abitacoli-studio.txt` (se il file c'è, il giro fa solo quelle, 50 foto in un minuto).
Piccoli difetti rimasti: nella compatta la manica sinistra passa un po' oltre il finestrino; chiazze di sporco sulla plancia del gatto.

## Fari, schizzi, angoli dei montanti (29 dicembre)
Fari: `LENTI` in `src/auto.js` dice dove stanno le lenti di ogni modello; parabola e lente sono calcolate nello shader, col fondo 3 cm dietro il vetro. Prima, accesi, erano rettangoli bianchi di trama.
Schizzi di fango sulle fiancate: gocce tonde al posto dei puntini quadrati.
Ruote in Blender (`strumenti/ruote.py`, `src/ruote-vere.js`): montate sull'auto guidata e sulle più vicine (`RUOTATE` in `src/auto.js`: Ultra 5, Alta 3, Media 1, Leggera nessuna). Il guscio nasconde le ruote dipinte quando il freno vale 2 o più. Gomma con scritte in rilievo.
Fanali di dietro: colore dal foglio sfocato, prismi e riflettore nello shader.
Studio: `prove/abitacoli-studio.txt` va scritto solo quando serve lo studio e tolto prima di main, altrimenti il giro `abitacoli` non prova il gioco.
Ruote viste nello studio (otto modelli) e nel gioco sulle auto parcheggiate (suv, berlina, compatta, fuoristrada). In prima persona si spengono anche i denti di chi guida (`vista-dentro.js`): sono una maglia a parte. Da fare: ms sul PC, motoslitta e gatto da dentro in partita.

## Autobus e viaggio a bordo
- Modello da Blender: `strumenti/autobus.py` → `public/auto/autobus.*`, montato a fette da `src/autobus.js`; finché non è pronto si vede quello semplice di `mezzi-strada.js`. Misure (posti, porte, pali, guida) in `src/autobus-misure.js`: le leggono `bordo-autobus.js`, `autobus-viaggio.js` e il modello semplice, vanno cambiate insieme allo script di Blender.
- La porta davanti deve stare tutta sul fianco dritto: prima arrivava dove il muso già curva e l'anta, girando, entrava nel montante. Ora è larga 0,90 al centro z 3,36 e l'angolo del muso è più raccolto (`LM` 0,50 in `strumenti/autobus.py`). Le ante girano verso dentro mentre il perno scorre in fuori (`muovi` in `src/autobus.js`): il bordo libero si ferma sul ciglio del gradino e non taglia il pianale.
- `src/autobus-viaggio.js`: si sale dalla porta davanti, si cammina, ci si tiene a pali e maniglie, ci si siede (vista dagli occhi), si prenota e si scende. La fermata a richiesta vale solo dove le porte non danno su un muro o un parapetto (`largo`): se non c'è posto l'autobus va avanti fino al primo punto buono.
- La gente è quella del tema strade (`bordo-autobus.js`). Corretto lì: chiamava `G.giornata` come funzione, ma ora è un oggetto (il piano è `G.piano`) e dava errore quando arrivava l'autobus.
- Perché restava fermo o si incastrava, e che cosa è cambiato: (1) il sedile davanti sta a un metro dal punto che `traffico.js` usa come muso, e chi ci sedeva era un «pedone in strada» (`sagoma` in `bordo-autobus.js` toglie chi è a bordo); (2) le strisce già passate dal muso contavano ancora, e autobus e pedoni si aspettavano per sempre (`libero` in `traffico.js`); (3) chi era in coda da 5 secondi passava attraverso l'autobus fermo: ora si passa solo se ci si aspetta davvero a vicenda (`giro` in `traffico.js`); (4) chi sale o viaggia non si scansa dal giocatore (`rif.suBus` in `prossimita.js`) e dopo 2,5 secondi passa lo stesso.
- A bordo valgono solo le offerte dell'autobus: «Chiedi scusa» copriva «Scendi».
- Da sistemare in `a-piedi.js` (altro tema): `terreno()` con `y` vuota e pavimenti non pronti ridà `null` dove la quota è negativa (`null > -506` è vero). Qui è aggirato con `terra()`; altrove può mandare in cielo chi scende dagli sci in paese.
- Prove: `node prove/autobus-viaggio.mjs`; in partita `prove/spigolo-autobus.mjs`; studio `prove/autobus-studio.txt` (la gente dello studio sta in `prove/autobus-gente.js`).
- Difetti piccoli: di sera l'interno è illuminato ma le persone sedute restano scure (servirebbe una luce vera a bordo); la neve sul tetto vista da sopra ha il bordo seghettato; con quattro persone in fila la salita dura circa 40 secondi.

## Carrozzerie delle auto
- Guarnizioni e fughe continue (`src/guarnizioni.js`), portellone del pickup in tinta, sporco senza nuvolette, vaschette delle maniglie con l'orlo e lamiera spianata sotto (`spiana` in `src/auto.js`).
- Visto nello studio su tutti i modelli, non in partita dopo le ultime maniglie. Difetto piccolo: la manica sinistra oltre il finestrino nella compatta.

## Cosce che si avvitavano (29 dicembre 2026)
- Sintomo visto in partita: a un uomo alla fermata le righe del fianco dei calzoni finivano davanti. Il disegno era giusto: era la coscia a essere girata. `Posa._punta` riparte dalla rotazione del quadro prima e camminando si accumulava una torsione, fino a 179° in due minuti, per tutta la gente a piedi.
- Rimedio in `src/persone-ossa.js`: `piede()` rimette coscia e stinco a riposo (`_dritta`) prima di `due()`. Prova: `prove/gambe-dritte.mjs` (ora al massimo 6°). Foto: `prove/strisce-calzoni.mjs`, dopo due minuti di cammino, anche su Linux di GitHub.
- Resta: le braccia hanno la stessa deriva (fino a 64° sul braccio), segnalata alla chat dei gesti. Pancia e profili delle corporature: alla chat dei corpi.

## Passeggeri che fanno qualcosa
- `src/passatempi-autobus.js`: chi è seduto guarda il telefono (dalla tasca alla mano e ritorno), fuori dal finestrino, chiacchiera col vicino a turno, dorme. Cambia ogni 34 s; i bambini non hanno il telefono. Stesso codice in partita e nello studio (`autobus:passeggero50+telefono`, `+finestrino`, `+parla`, `+dorme`).
- Gli sci restano nella gerla dietro: chi sale li lascia lì, a bordo nessuno li tiene in mano.
- La prova in partita ora disegna ogni tanto mentre l'autobus arriva: prima la foto alla fermata poteva partire coi programmi ancora da preparare.

## Interni vissuti (30 dicembre)

Fabio: «sembra un render più che un gioco tripla A», e poi «anche dentro macchine ecc». Gli interni erano puliti come appena usciti di fabbrica.

- `src/vissuto.js`: un pezzo di programma solo, in metri. Polvere sui piani con le strisciate dello straccio, ditate sul nero lucido, graffi e segni di scarponi in basso, pelle lucidata con pieghe e crepe, macchie e pelucchi sulla stoffa, sul pavimento acqua, sale, ghiaia e neve. Sfuma da lontano con la grana.
- Lo usano `abitacolo.js`, `materie-dentro.js` (il volante si consuma dove si tiene, e il segno gira con lui) e `sostanze.js` solo per i mezzi con la neve addosso, dentro la cabina del gatto. Lì dentro la neve non si posa più e il cielo entra solo in parte.
- `cabina-gatto.js`: il foglio del turno con la molletta, lo straccio, il raschietto, l'appunto sullo schermo.
- L'autobus ha i suoi segni in `autobus-dentro.js`.
- Viste nuove nello studio: `plancia50`, `sedili50`, `tappeto50`, e `schermo50` per il gatto.

- Il rumore dell'usura sta in una tabella 3D (`rumore()` in `src/vissuto.js`) e non più in conti: i programmi di auto e gatto si preparano senza attese sulla Radeon 890M, quelli dell'autobus in meno di 13 s. Quello che restava in attesa per più di 48 s era il materiale delle persone.
- `strumenti/autobus.py`: il taglio della cornice nera di parabrezza e lunotto può non riuscire e coprire i vetri. Lo script ora controlla coi raggi e riprova; `prove/autobus-viaggio.mjs` lo ricontrolla sul modello, insieme al soffitto (il condizionatore sul tetto sbucava dentro).
- Di sera le strisce facevano grigi i sedili neri: oltre 0,35 la luce cresce solo di un terzo.
- Chi dorme si appoggia allo schienale: chinato in avanti metteva il viso nella maniglia del posto davanti.
- Visto in partita (Mac, ultra): autobus di giorno e di sera, prima dei due ritocchi qui sopra.
- Visto in partita (Mac, ultra, sei mezzi, giorno, sera e neve): auto e gatto. Nello studio la luce di fondo era giusta, in partita le plastiche scure venivano chiare il doppio: `abitacolo.js` è regolato sulla partita.
- Gatto delle nevi: volantino da lavoro a tre razze col pomello, tenuto dalla sinistra, e leva della lama sul bracciolo destro, tenuta dalla destra. La leva segue la lama (`muoviLeva` in `guida-posa.js`). Niente volante d'auto coi tasti del telefono. Visto in partita sui Mac in ALTA: in Ultra la scheda del Mac cade passando alla vista da dentro, e il secondo tentativo della prova riparte in Alta (causa cercata con `prove/spigolo-cabina.mjs`). La versione nuova in Ultra non è ancora stata vista.
- Finestrini: fiocchi più piccoli; la loro profondità è spostata 16 cm in fuori, misurata lungo lo sguardo (di lato non serve a niente: la profondità è in avanti).
- Strada dal posto di guida: `node strumenti/quanta-strada.mjs` conta il vetro libero davanti. La compatta era al 9% del quadro, il fuoristrada e la due volumi al 23%; adesso tutte e otto stanno fra 37% e 58%. Occhio più basso e più avanti (`occhioDi`), volante più basso in quelle tre; nella compatta anche 4,5 cm più in dentro, così il gomito sta 5 cm dentro la portiera. Le figure leggere del traffico seguono il volante: nella compatta la testa bucava il tetto di 2 cm, ora sta 11 cm sotto.
- Chi dorme sull'autobus: tre modi (contro il vetro, braccia conserte, a bocca aperta), il bacino scivola avanti, la testa cala piano, le buche danno un sussulto.
- Cielo delle auto: maglia fine, cucitura doppia lungo il parabrezza e i montanti, maniglia sopra la porta del passeggero (posa `maniglia` in `abitacoli.json`).
- Difetti piccoli: di sera la gente a bordo è più scura dei sedili (aspetta il valore «interno» nel materiale delle persone); bordo della neve sul tetto un po' seghettato.
- `MS=1` con `prove/spigolo-autobus.mjs` misura il costo dell'autobus a bordo e da 40 m; `ATTESA=1` con `prove/mezzi-studio.mjs` elenca i programmi ancora in preparazione.
- Autobus, chi è seduto: nel primo giro in partita chi dormiva stava staccato dallo schienale. Ora la schiena è regolata sul vestito (maglione, giacca, corporatura): da 3 cm dentro la gommapiuma a 2 cm fuori, ginocchia libere di almeno 4 cm. Si misura con `node strumenti/anteprima-sedili.mjs` sulla maglia vera, senza browser.
- Autobus: a bordo le persone stavano un fotogramma avanti rispetto all'autobus disegnato (il traffico lo sposta dopo il disegno): 14-27 cm davanti allo schienale a 30 km/h. `Bordo.fissa()` le tiene dov'è disegnato; prova in `prove/bordo-paese.mjs`.
- Compatta: spostato il volante, si vedevano 15 triangoli del volante comprato e il pannello della portiera piegava verso la mano. `strumenti/abitacoli.mjs` ora li toglie, cercandoli dov'era il volante vecchio (`VECCHIO`).
- Vista da dentro (auto, gatto, motoslitta, autobus): casco e capelli di chi gioca erano spenti del tutto, quindi mancavano anche dall'ombra. `src/testa-nascosta.js` li toglie solo per la camera di chi gioca. Specchi delle auto: chi gioca è spento tutto intero. Vetri e specchi dell'autobus non riflettono la scena. Nelle foto della prova presa da un'altra parte (gioco-dorme) il corpo senza testa era chi gioca.
- Visto in partita (Mac, Ultra): autobus coi passeggeri appoggiati e la testa di chi gioca nell'ombra; due volumi, fuoristrada, furgoncino e pickup con più strada e mani sul volante. Compatta: 15 triangoli del volante vecchio tolti anche da `macchine.bin`, da rivedere; il montante è ancora a spigoli.
- Parabrezza: fascia nera smaltata coi puntini (`smalto` in `vetro-vivo.js`), angoli del vetro riconosciuti come parabrezza (prima lì mancavano neve e appannamento), niente più righe dei triangoli. Sguardo più basso dove il volante è basso. Fuoristrada e furgoncino: quadro a lancette e autoradio (`DA_LAVORO`). Telefono a destra dello schermo.
- Autobus: prima la sola profondità di scocca, interni e ante (`-fondo`). Misurato nello studio con l'immagine identica al pixel: l'autobus costa 4,0–5,6 ms e la passata ne risparmia 0,9–2,0 (la previsione di 3–4,7 era sbagliata).
- Autobus: le plafoniere illuminano anche la gente a bordo, l'autista e chi gioca (`sottoLePlafoniere` in `bordo-autobus.js`), smorzate di notte come le pareti; sfumano sulla porta e si spengono quando si scende. Da vedere in partita di sera.
- Visto in partita (Mac, Ultra): compatta senza schegge e col montante coperto, furgoncino, fuoristrada e pickup coi quadri nuovi; autobus alleggerito identico a prima e gente illuminata di sera.
- Autobus, da seduti: si parte con la camera alle spalle come alla guida, e con G (LB/L1, o il pulsante «Da dentro») si passa ai propri occhi. La scelta è la stessa delle auto e resta salvata. Chiesto da Fabio.
- Autobus, vista da dietro da seduti: la camera si sposta di lato quando avrebbe una maniglia o un palo davanti (`largo` in `autobus-viaggio.js`).
- Specchi tutti arancioni: era lo spazzaneve in coda, con la lama un metro dentro l'auto. In `traffico.js` chi sta in coda conta ora dal muso vero (`muso` in `mezzi-strada.js`); gli specchi guardano dall'abitacolo e non dal baule. Prova in `strade.mjs`; da rivedere in foto.
