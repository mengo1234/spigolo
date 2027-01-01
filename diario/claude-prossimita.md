# Persone che capiscono la situazione · ramo `claude/spigolo-prossimita`

- **Fatto:** i sei difetti delle prime foto, amici, famiglia, pericolo sentito (spento), memoria lunga, bambini in salvo. Prove Node tutte giuste.
- **Visto in partita:** avvicinamento, blocco, insistenza, spalle e amici (giro Mac 52408258050). Sul PC, 29 dicembre: bambino per mano, bambino in braccio, famiglia, colpo vicino, classe dei bambini (nessuno toccato, al minimo 1,68 m; il maestro è quasi sempre fuori dall'inquadratura).
- **Non dimostrati in partita:** la frenata in gara davanti ai bambini e il maestro che raduna (vedi in fondo). `famiglia` e `salvi-braccio` rivisti il 29 dicembre, tutti i controlli giusti.
- **Difetto aperto, si vede in `famiglia`:** se segui da vicino chi porta via il bambino, le code degli sci in spalla ti restano accanto al viso (0,26 m dal centro della testa). Farlo andare più svelto era peggio (il bambino restava indietro, contro il muro): tolto. La via giusta è fermare te contro gli sci: a chi tiene `contatti-pedone.js`, `sciDa(corpo, giro, x, z)` di `prossimita.js` dà la distanza.
- **`parla` e `memoria` viste sul PC (ultra), tutti i controlli giusti:** chi ti parla camminando si volta e ti aspetta se resti indietro, poi riparte con te (sci a 0,60 m, corpi a 0,56 m); chi avevi bloccato ti riconosce cinque minuti dopo e ti guarda storto. I cinque minuti li fa passare la prova: non è una discesa sciata per intero.
- **Sci in spalla con il bambino, corretto ma solo in Node:** il piccolo sta alla sinistra del grande (dalle punte passa ora 0,13 m nel caso peggiore, 0,32 o più negli altri; prima gli finivano sopra), e il grande si gira prima di partire. Se gli stai incollato dal lato degli sci restano a 0,28 m dal centro del tuo corpo: ti sfiorano, non ti entrano dentro.
- **Costo:** con 64 persone che parlano tutte insieme fra 0 e 0,6 ms in più, misura ballerina a PC carico; ogni tanto la prova supera il suo limite di 0,5.
- **Agganci messi** il 29 dicembre, su main: `persone.js`, `main.js`, `carabinieri.js`, `gente-pista.js`, `avventura.js` (mezzi), `azione.js` (arma in mano). Il pericolo sentito ora è acceso.

## Amici e nemici in valle (`src/favori.js`, `src/umori.js`, `src/sci-in-spalla.js`)
Chi ti stima ti porge un bicchiere e lo bevi, ti tiene il posto, ti avverte di un controllo, manda la pattuglia dall'altra parte. Chi ce l'ha con te si alza e va dentro, ti nega il posto, ti rinfaccia il fatto, ti indica alla pattuglia. A piedi il tasto dice «Prendi il bicchiere», «Chiedi scusa», «Offri da bere · 7 monete». Tre umori: stima, diffidenza, paura (busto, spalle, mani, viso). Bambini, scuola e chi ha un bambino accanto sono fuori. Chi gioca si ferma contro gli sci in spalla (0,42 m).
**Node** (`prove/favori.mjs`): la bugia manda la pattuglia da 24 a 70 m, la spia la porta a 5 m; scuse 0,50 → 0,20; bere pagato 1,00 → 0,65; col tempo 0,50 / 0,40 / 0,25 / 0,08 a 0 / 30 / 90 / 240 minuti.
**Visto in partita** (giro Mac 52502628070): posto negato, fatto rinfacciato, uno che si alza ed entra dalla porta vera, pattuglia sviata (14 → 43 m), chi ce l'ha con te dopo aver riaperto. Costo: 0,1 ms su 4,7.
**Difetti trovati e corretti:** a piedi la mano non si muoveva per bere (la posa passava da un'altra strada: `semplice`, `a-piedi.js`); ai rifugi si salvava solo il primo ricordo in otto secondi. I fumetti dentro lo schermo ora li tiene `fumetto.js`.
Sala di posa: `prove/amici-studio.mjs` (terrazza, gente e chi gioca veri, senza montagna).

## Le voci che girano (`src/dicerie.js`, `src/dicerie-segni.js`, `src/mezze-frasi.js`)
Chi ti ha visto o subito tiene al massimo tre storie. La racconta solo a chi gli sta a meno di 2,1 m (2,8 a tavola; dal tavolo accanto qualcuno origlia), si muove con lui e non ha un muro in mezzo, dopo 4-13 secondi secondo quanto è socievole; se arrivi a 2,4 m tacciono. A ogni passaggio (quattro al massimo) cala la certezza, si perde il colore della giacca, chi esagera la gonfia (un blocco diventa spintone o urto) e chi è prudente la smorza.
Chi l'ha solo sentita deve guardarti bene, poi fa la faccia scura, si volta, lo dice al vicino. Chi ti deve un favore non crede al male; sorride, offre, ti copre, indica la pattuglia. Le scuse girano sulla stessa strada e riducono la voce a un terzo. Si dimezza in 12-55 minuti giocati, secondo il carattere.
Se la piazza si spegne perché sei lontano, al ritorno hanno parlato solo quelli che erano fermi insieme. Fra un posto e l'altro la porta chi sale in cabinovia o scende in pista, dopo un tempo calcolato sulla distanza: il viaggio non si vede. Bambini, allievi, maestro con la classe e pattuglia sono fuori: non sentono, non raccontano, e di quello che tocca a loro non si parla.
**Visto sul PC (ultra), con gli agganci messi dalla prova:** una palla di neve butta giù uno in piazza; arriva un amico che non c'era e lui glielo racconta; discesa di 1090 m col pilota del gioco, la piazza si spegne; al ritorno l'amico ti guarda male e borbotta, un terzo a sei metri no. Al Saxnerhütte: occhiate, «Ha messo le mani addosso a uno», e dopo un aiuto «Questa la metto io». Costo: 1,8 ms con e senza.
**Messo dalla prova, non dal gioco:** salita e rientro in paese sono spostamenti; al ritorno le tre persone sono rimesse al loro posto; chi porta la voce al rifugio ci mette tre secondi. La pista finiva lontano dal paese.
**Solo in Node:** scuse, dimenticare, chi non ci crede, chi ti copre o indica la pattuglia, chiudere e riaprire, voci portate dagli sciatori. **Da migliorare:** sui visi giovani il broncio si vede poco.

## La gente si ricorda di te (`src/memoria-incontri.js`)
Il nervoso passa in un paio di minuti; il fatto resta: un blocco qualche discesa, uno spavento a un bambino quattro ore di gioco, un urto dieci, rissa e furto più di un giorno (tempo in cui si dimezza). 96 persone, via prima i fatti lievi e vecchi. Ti riconosce chi ti vede bene da vicino, dal viso o dagli stessi vestiti. Poi sguardo storto, un passo di lato, avvisa l'amico, borbotta, o fa finta di niente: due per volta, mai la stessa scena di fila. Scuse, aiuto, da bere e spazio lasciato fanno pace; chi hai aiutato ti saluta. Per i bambini se ne ricorda il grande.

## Chi ti parla resta con te (`src/chiacchiera.js`)
Finché il discorso è aperto si ferma, o cammina al tuo passo guardandoti ogni tanto; se resti indietro rallenta, si volta, ti fa cenno. Il paziente regge mezzo minuto da solo e quasi un minuto di silenzio; chi ha fretta parla camminando e dopo 15 secondi circa saluta; chi ce l'ha con te non si ferma e taglia corto. Prima finisce la frase, poi saluta, poi si volta. Se te ne vai chiude coi suoi tempi; se torni entro un minuto e mezzo riprende. L'amico aspetta, poi va avanti piano. Pericolo e bambini interrompono subito.
Oggi con chi passeggia in paese non si parla ancora: serve chi apre il discorso (agganci). Gli incontri sugli sci non li ho toccati.

## Bambini in salvo (`src/bambini-salvi.js`)
Prevede la strada di chi arriva fino a 3,4 secondi prima. Il bambino corre dal grande; poi mano, braccio, dietro di lui o dietro un riparo, secondo tempo, distanza, taglia, carattere, mani libere e ultima scelta. Chi è solo va dall'adulto più vicino o si toglie da sé. Dopo, il grande ti fa segno di smettere e se ne ricorda. Al terzo spavento in due minuti e mezzo `senzaBambini(P, x, z)` dice di non farne nascere lì per dieci minuti e parte l'avviso `bambini-spaventati` con fase `chiama`.
Se il tempo non basta, `cedi` (mezzi) e `devia` (sci, tavola) tolgono la velocità che porterebbe addosso: niente colpi, niente cadute.

### Il buco è chiuso (`src/urti.js`, `src/scontro.js`, assegnati a me solo per questo)
Bambini, allievi e maestro non cadono più per colpa di niente e di nessuno. `cede` in `urti.js`: tu curvi e freni prima, a terra scivoli di lato, chi cade accanto a loro pure; un pezzo che vola rimbalza via; `persona`, `travolge` e `ruzzola` si fermano subito. Spari, botti, palle e mezzi erano già coperti: riprovati. La valanga prende solo te, e da travolto vale la stessa regola. Prova: `prove/protetti-urti.mjs`, 1152 corse fino a 119 km/h, mai sotto un metro.
In gara `urti.js` non c'è: ora `avventura.js` chiama `deviaInPista` (`bambini-salvi.js`), che curva e frena, e non butta mai un protetto. Provato in Node con la discesa vera: 1152 corse fino a 97 km/h puntando addosso, minimo 0,90 m, nessuna caduta. Resta voluto che gli allievi si siedano nella neve da soli mentre imparano (`scuola-sci.js` `sbaglia`).

Chi corre col bambino in braccio ora fa passi più corti e larghi (2,35 m/s, piedi a 30 cm) con la suola quasi piatta (10° invece di 25-32°). Solo Node.

## Agganci da mettere
- A incontri: come terzo argomento di `collega`, `{ leggi: (id) => H.storia.T.gente[id], scrivi: (id, n, perche) => incontri.ricorda(id, n, perche) }`, e `d.chi = id` alle persone con un nome.
- A chi fa risse, furti, spinte, aiuti, scuse: `vivo.manda('ricordo', { rif, fatto })`, con `fatto` fra spintone, urto, rissa, furto, scuse, aiuto, bere.
- Al parlato: `vivo.su('borbotta', ({ rif, fatto }) => …)`: la bocca si muove già, manca la voce.
- Al parlato, o a chi apre un dialogo con una persona a piedi: `vivo.manda('discorso', { rif, fase: 'apre' })`, a ogni frase `{ rif, fase: 'battuta', secondi }`, alla fine `{ rif, fase: 'chiude' }`. Ascoltare `'congedo'` `{ rif, perche }` (lontano, fretta, taglia, zitto, finito, pericolo) per dire la frase di saluto e chiudere il dialogo, e `'riattacca'` `{ rif }` per riprenderlo. In `conversazione.js` non serve niente.
- A Codex locale: `movimenti.js`, chi cammina ha scatti del busto e della testa fino a 1270 gradi al secondo (una decina di fotogrammi al minuto o più), anche senza il mio aggancio. Da guardare.
- Al guardaroba: tenere aggiornato `ASPETTO` (`casco`, `maschera`, `abito`) di `memoria-incontri.js`. Senza, vale sempre casco e maschera, stessi vestiti.

## Difetti visti nelle foto e corretti
| Che cosa si vedeva | Che cosa era | Adesso |
|---|---|---|
| gli sci in spalla ti attraversavano | sporgono 1,2 m davanti alla spalla destra; restavano puntati su di te (dentro il tuo corpo per 5-8 s a scena) | si gira e ti tiene di fianco; nessuna rotazione li porta a meno di 42 cm da te o dagli altri; camminando non riparte se te li porterebbe addosso |
| corpi uno nell'altro | si misuravano i centri | si misurano mani, gomiti, ginocchia, testa e sci veri |
| gambe nella neve a bordo strada | contava solo il muro | dal pulito non passa mai su neve, sassi, gradini, auto |
| alle spalle ti guardava solo il 12% | si girava a metà e gli occhi non arrivavano | si gira fino a vederti (la soglia della prova è la stessa) |
| chi infastidivi andava a consolare l'amico | mancava il confronto fra i due | va solo chi ti ha più lontano, una volta, girando attorno e non attraverso |
| camera nel muro, ombra, qualità leggera, posa da sci | era la prova | posto, ora e camere scelti coi raggi; ultra verificato prima di scattare; giocatore a piedi vero; viste di lato e a 2 m |

## Chi muove la gente alle stazioni, prima
- `gente-paese.js`, stazione a valle: ognuno segue un copione (vai, sta, fila, bus, scala). Chi è fermo o in fila ignora del tutto il giocatore; chi cammina ha solo una spinta di lato sotto 1,7 m e un freno sotto 0,75 m. Non guarda mai.
- `figuranti.js`, `chi-sale.js`, `imbarco-npc.js`: la fila dell'impianto, nessuna reazione al giocatore. **Questo giro non la copre.**
- `gente-pista.js` con `cervello.js` e `scansa-gente.js`: reagisce solo a chi arriva veloce. Non toccato.
- Misura nel banco: con il giocatore a 60 cm la persona ferma è identica a quando è sola; se le sbarri la strada striscia attorno a 59 cm senza guardarti.

## Adesso, con l'aggancio
| Situazione | Che cosa fa |
|---|---|
| passi accanto | un'occhiata, i piedi restano fermi, poi riprende |
| ti fermi a 1,5 m | ti guarda, magari un cenno, resta dov'è |
| arrivi addosso davanti | ti vede da 3,3 m circa e fa 0,7 m di passi |
| di lato, alle spalle | se ne accorge sotto il metro, si volta, si sposta di 0,35 e 0,6 m |
| sei sulla sua strada | scarta per tempo e passa a poco più di 1 m |
| le sbarri il passo | si ferma, aspetta, chiede con la mano, gira attorno |
| corridoio chiuso, angolo | aspetta o si stringe, mai nel muro né dentro di te |
| insisti | la tensione sale, palmo avanti, si allontana al massimo di qualche metro |
| smetti | la tensione cala piano, torna al suo posto |
| torni dopo mezzo minuto | ti riconosce da più lontano; chi aveva visto la scena lo sa, chi era girato no |

| amici: vede solo uno | l'altro lo capisce guardandolo; poi si scambiano un'occhiata |
| amici: insisti con uno | l'altro gli si mette accanto |
| amici: uno resta indietro | chi è avanti si volta, aspetta, ripartono insieme |
| famiglia: vai verso il bambino | il grande si mette in mezzo, il piccolo gli va dietro; se insisti lo porta via, poi tornano |

**Pericolo sentito** (`src/pericolo.js`), spento finché nessuno chiama `accendi()`: il suono arriva dopo un istante e con una direzione incerta; ognuno si ferma, cerca, ascolta, si allontana o scappa coi suoi tempi. Chi vede chi ha sparato scappa da lui, gli altri da dove credono. Petardo visto: si calmano. Un grande e il suo bambino partono sempre insieme.

In fila a 75 cm non succede nulla, chi è assorto può ignorarti, un bambino non ti affronta mai, uno sparo interrompe tutto e passa a `panico-piedi.js`. Nessuna parola, gara o chiamata di rete parte da qui.

File: `src/percezione.js` (vista, udito, tempo all'impatto), `src/memoria-incontri.js` (96 persone al massimo, legate a gruppo, seme e tipo), `src/prossimita.js` (scelta e gesto; `TRACCIA.attiva` accende la traccia, spenta di suo).

## Aggancio richiesto
A Codex cloud: `src/persone.js`, funzione `Persone.vive`. In testa al file:

```js
import * as Prossimo from './prossimita.js'
```

e la riga di chi segue un copione diventa:

```js
if (d.recita) { p.saluta = 0; Prossimo.recita(this, p, dt); return } // il copione è suo, prossimita.js ci mette dentro chi gli sta vicino
```

Vale per tutti i gruppi con `recita`, non solo per il paese: nel banco ho provato solo il paese. Il ramo `origin/claude/fluido-codex-ultra55` tocca lo stesso file.

Per accendere anche il pericolo, dopo averlo visto: `import { accendi } from './pericolo.js'` e `accendi()` nel costruttore di `Persone`. `src/panico-piedi.js` è già collegato e, da spento, fa quello che faceva.

## Prove
Tutte a 30, 60 e 120 Hz, senza browser; ognuna sta sotto il minuto tranne la folla.
- `prossimita.mjs`: le scene con una persona. `prossimita-corpi.mjs`: corpi e sci veri, suolo. `prossimita-insieme.mjs`: amici. `prossimita-famiglia.mjs`. `prossimita-pericolo.mjs`. `prossimita-tu.mjs`: il giocatore a piedi delle foto.
- `prossimita-memoria.mjs`: cinque e trenta minuti dopo, ricarica, rimedi, tetto, costo. `prossimita-parla.mjs`: tu fermo, lento, svelto, via e ritorno, tre caratteri, amici, pericolo. `bambini-salvi.mjs`: 48 arrivi da 14 a 108 km/h, spari, muri, chi è solo, scuola vera (circa 70 s).
- `prossimita-folla.mjs`: sei minuti a caso e il costo. 64 persone in 7×7 m con te in mezzo: da 0,4 a 0,9 ms in più a fotogramma secondo quanto è occupato il PC; prima delle correzioni 0,06-0,8.
- `spigolo-prossimita.mjs prima|dopo [filtro]`: le stesse scene in partita, con tre camere.
- `dicerie.mjs`: le voci, a 30, 60 e 120 Hz, e il costo. `spigolo-dicerie.mjs`: danno, discesa, ritorno e rifugio in partita.
- `fuga.mjs`, dopo aver toccato `panico-piedi.js`: due giri su due tutto a posto (prima del ramo era instabile). `scansa.mjs`: tutto giusto.

## Limiti
- Nel giro a caso due persone arrivano a 0,24 m fra loro, con e senza il mio lavoro.
- Non provati: terrazze, gruppi fuori dal paese, fila dell'impianto, sci in mano o altri oggetti lunghi.
- Le famiglie e gli amici reagiscono da fermi; se camminano resta il comportamento della persona singola.

## Bambini in salvo dopo la gente viva (29 dicembre)
Tolto un pezzo alla volta con `bambini-salvi.mjs`, cinque cause:
- **mano 0,38 m**: `strada()` (`intenzioni.js`) restava calma e sfumava le mani per un secondo anche mentre il pericolo le portava alla mano del grande. Ora con `m.salvo_` si fa da parte.
- **testa 523-567°/s**: `voltati()` girava il corpo dopo che testa e mani erano già state calcolate. Ora chi è vicino a te si gira prima (`voltato`), e il collo fa meno strada se il corpo va già da quella parte.
- **mano 0,17 m**: chi corre incontro mirava dov'era la mano, non dove sarebbe arrivata.
- **mano lasciata vicino a un muro (0,70 m, prima non lo misurava nessuno)**: per slancio il bambino passava oltre il grande fermo. Ora il braccio lo trattiene (`trattiene`).
- **muri**: chi accompagna andava a mettersi a filo del muro; `segue()` e `discosta()` (`gente-paese.js`) lasciano il posto per le spalle.
Risultato: fra i polsi al massimo 0,12 m, testa 417°/s, muri mai. Misurato in Node, non guardato nello studio né in partita.

## Bevuta, scuse e umori rivisti (29 dicembre)
Tutto **visto nello studio** (`amici-studio.mjs`, Mac), non in partita.
- Facce di `facce-gente.js`; qui resta il corpo. Via le braccia conserte e le due mani alzate: chi diffida si volta con le mani dov'erano, chi ha paura porta una mano al petto, chi ti stima si sporge con la mano aperta e bassa.
- Il fumetto parte dalla bocca vera (`posa.punto('Head')`): prima copriva gli occhi di chi era seduto.
- Chi si scusa ha il palmo sul petto; prima il pugno restava a mezz'aria. Chi beve lascia un dito nel bicchiere e tira su la testa.
- Con due arrabbiati vicini il tasto parla a quello che guardi.
- `favori.mjs` fa partire la bevuta con giocatore, Zaino e viso veri: rimettendo l'errore di `z.viso` diventa rossa.

## Alzarsi dalla panca, posto negato, sorso, allegria (29 dicembre)
- **Chi si alza** (`lascia-panca.js`): mani al tavolo, su, di lato fino in fondo alla panca, poi si volta e va; in testa al tavolo passa largo, perché lì ci sono i bastoncini. Vale anche per chi entra perché nevica. Chi è chiuso fra due vicini non sceglie di andarsene.
- **Posto negato** (`nega` in `favori.js`): si sposta col sedere, prende il casco e lo posa accanto, braccio aperto verso di te, testa che dice no. Il casco resta finché siede e tu sei vicino.
- **Sorso**: il manico guarda di lato, quindi inclinando il bicchiere la mano non sale più sulla maschera. La cannuccia arrivava a 2 mm dagli occhiali: ora pende dall'altra parte, a 22 mm.
- **Allegria**: mano o bicchiere in alto, busto indietro, spalle che ridono, si gira verso i vicini. Prima era uguale alla stima.

I due limiti di allora (neve, casco sotto il tavolo) sono chiusi nel capitolo qui sotto.

Il controllo rosso dell'allegria nello studio: non era un difetto del gioco. Nei giri 9 e 11 la stessa persona, appena prima, aveva avuto paura e si era alzata per andare dentro (`alza`): al tavolo non c'era più nessuno. Lo studio ora in quella scena toglie la porta. Altri «non reagisce» venivano dalla pausa di 14-30 s fra due reazioni, che lo studio saltava male.

Panca, bastoncini, posto negato, sorso e allegria: **visti nello studio** (giri 52547139461, 52548817036 e 52551222877, l'ultimo tutto verde), non in partita. L'uscita con la neve non è stata guardata.

## Ultimo pezzo: neve, casco, giro in partita (29 dicembre)
- **Neve, chiuso fra due vicini:** si alza prima il vicino, poi lui esce di lato. Se i vicini sono bambini non li fa alzare: si copre e resta. **Visto nello studio** e in Node a 30, 60 e 120 Hz.
- **Casco:** è già sul tavolo da quando il rifugio si riempie (al massimo tre per rifugio). Per negare il posto lo prende da lì, lo alza oltre il bordo e lo posa sulla panca. Chi non ha un casco posa la mano. **Visto nello studio.**

**Giro in partita** (Mac 52580516881, Saxnerhütte, ultra, scheda grafica mai caduta):
- Visti: posto negato con la mano, uno che si alza ed entra dalla porta, scusa (0,95 → 0,65), da bere pagato (0,65 → 0,30), chi ti tradisce indicandoti. La pattuglia riceve la tua posizione, ma nei secondi ripresi non si è avvicinata.
- **Sorso: NO.** Fra te e chi offriva c'era una panca: camminavi sul posto contro il legno e il bicchiere non arrivava. Corretto: te lo offre, e il tasto compare, solo se c'è strada fino a un braccio da lei; chi si scusa o paga da dietro una panca resta lì e si gira.
- **Caschi sui tavoli: zero**, anche dopo aver aspettato che siano seduti (secondo giro). In partita chi nega il posto lo fa con la mano. Sulla terrazza della Saxnerhütte montata in Node nessuno ha insieme un posto vuoto accanto e una mano che di solito non tiene niente (chi mangia ha le due posate, gli altri hanno un vicino a meno di un metro); per la gente dei tavoli in partita non l'ho contato. Il casco resta un caso raro.
- **«Sei ore dopo non te ne vuole più»:** sbagliava la prova. Una rissa si dimezza in 25 ore di gioco: dopo sei ore il rancore va da 0,30 a 0,25, come deve. Ora la prova aspetta tre giorni.
- **Maestro:** la classe era già raccolta prima del tuo arrivo e la distanza minima è stata 27 m: non dimostra che raduni per te.
- **Gara:** un bambino c'era (7 · Kalcher Alm), ma le foto finiscono a 16 m, a 12,4 m/s: la frenata comincia, la fine non è ripresa.
- Costo: 4,1 → 4,4 ms a metà classifica, 10,4 → 13,3 nel 5% peggiore.

**Secondo giro** (Mac 52591945987): il sorso ora funziona, **visto in partita**: preso di mano, bevuto, restituito, scalda. Chi non ha strada fino a te tiene il posto invece di offrire. Provato anche in Node (`favori.mjs`).

## Strada e orari (29 dicembre, sera)
- **Orari** (`src/orari.js`, un posto solo): quanta della gente possibile è in giro a ogni ora in paese, sulle piste, sui sentieri, a lezione, a tavola; col brutto tempo meno, sabato e domenica si comincia prima e si finisce tardi (la settimana avanza a ogni mezzanotte del gioco). Le piste tirano vicino agli impianti al mattino, vicino ai rifugi a pranzo, verso valle alla fine. I numeri massimi non sono cambiati.
- **Fila del pulmino** (`src/strada-viva.js`, `FilaBus`): posti veri lungo il bordo interno del marciapiede, coppie vicine, si sale uno per volta e gli altri avanzano; il pulmino aspetta al massimo 26 s. Prima otto persone si ammucchiavano fino a 0,13 m.
- **Chi aspetta** (`attende`): guarda la strada, l'ora, incrocia le braccia, si scalda le mani, parla con chi ha accanto. Non si appoggia: alla fermata non c'è niente a cui appoggiarsi.
- **Incontro a te** (`devia`): comincia a 5 metri, una curva sola, sempre dalla stessa parte; senza posto gira la spalla. `prossimita.js` ora passa dalla stessa parte: prima poteva scegliere l'altra e le due spinte si annullavano.
- Le foto di prima senza sci in spalla e senza carrozzerie: la prova non disegnava fra una foto e l'altra, e il gioco prepara gli oggetti nuovi disegnando. Da confermare con le foto nuove.
- Prove: `orari.mjs`, `strada-viva.mjs`; in partita `spigolo-strada.mjs`, `spigolo-orari.mjs`.
- **Sci appesi per aria** (visto in partita, difetto vero): `bordo-autobus.js` avvolgeva `G.sci` e perdeva `dt`; conti nulli, sci fermi dov'erano. Corretto, da solo su main. Prova `sci-in-spalla.mjs`.
- **Si tirano indietro** (`src/scansa.js`): chi è grande si scosta di lato se arrivi veloce con sci o macchina, e arretra da un'arma in mano che vede. Usa la `minaccia` di `bambini-salvi.js`. In Node ti passa a 1,8 m invece che addosso, poi torna al suo posto. Prova `scansa.mjs`. In partita non ancora visto.
- Chi accompagna non cammina più nel mucchio di neve a bordo strada (ci spariva fino alla vita).
- **Coppie ferme come statue** (`compagnia.js`): chi restava indietro si fermava a 1,58 m, l'altro lo voleva entro 1,4 e aspettava 14 secondi. Ora se si è fermato lì vicino si riparte. Era la prova `prossimita-insieme` rossa su main.
- **Ti sfioravano** (0,56 m in partita; in Node 11 incontri su 60 sotto i 60 cm): la deviazione segue la strada di chi cammina, e dove la strada gira riportava addosso. Ora c'è anche il mezzo passo di lato (`mezzoPasso`), calcolato su dove sarete fra poco: 3 su 60, tutti di chi si sta fermando o fra due ostacoli.
- **La spalla non si vedeva** perché lo sguardo la cancellava: chi ti guardava riportava il busto dritto (`mostra` in `prossimita.js`). Ora le due cose si sommano, e il busto accompagna di più la testa.
- **Piste piene** dalle 9:12 alle 15:48 (regia, 30 dicembre).
- **Sci in mano:** finché il modello da vicino non è pronto resta quello leggero, invece di sparire.
- **Sul PC:** `PC=1 SOLO='^(fronte|spalla|fermata|ms)$' … node prove/con-server.mjs prove/spigolo-strada.mjs dopo` misura anche i ms. Per la fermata, se in 30 s non arriva nessuno, è la prova a mandarcene sette.
- Chi gioca fermo in mezzo alla strada ferma i mezzi, e quindi anche chi vuole attraversare: ingorgo visto alle strisce, da decidere se far suonare e passare di lato.
- **Mezzo fermo sulle strisce** (regia, 30 dicembre): chi attraversa non lo aspetta più. Se è fermo da un secondo e mezzo conta solo se sta proprio sul passaggio, e allora gli si gira attorno, davanti o dietro (`attorno`, `sbarra`). In Node 5 casi su 5; in partita da vedere.
- **Piste, più gente** (regia, 30 dicembre): piene al 94% alle 8:42 e al 100% dalle 9:06 alle 16:30, anche a pranzo; poi si scende, la sera resta vuota.
- **Niente posa senza oggetto** (`siVede` in `persone-cose.js`, `maniVuote` in `persone.js`): finché la scheda grafica prepara sci, attrezzi, bicchieri o telefoni, chi li porta in piedi tiene le mani lungo i fianchi. Chi è seduto a tavola è escluso: con la mano giù entrerebbe nel tavolo. Prova `mani-vuote.mjs`.
- **Ginocchia piegate:** in Node chi porta gli sci e chi no piegano uguale (mediana 44° e 43° sul marciapiede in pendenza, 33° e 36° in piano): non viene dalla posa degli sci ma dal passo di tutti. Non toccato, è misurato dalle prove `passi-*`.
- **Chi ce l'ha con te ti fissa** anche se ti stava già guardando: notarti da più lontano gli toglieva lo sguardo lungo.

## 30 dicembre — la folla fitta costa meno (456b9f97)
- Causa: in prossimita-folla ci si muove di corsa in mezzo a 64 persone, e quasi tutte si tirano da parte (si-scansa.js). Ognuna rifaceva tutti i conti a ogni fotogramma.
- Adesso chi non ha niente di urgente ragiona ogni 0,03 o 0,06 s; entro 1,1 m, o con un pericolo nuovo, sempre. Il corpo si muove a ogni fotogramma. A 30 fotogrammi al secondo il turno da 0,03 s non fa risparmiare: lì contano gli altri tagli e il turno da 0,06.
- Il nome per la memoria si compone una volta sola; gli ostacoli guardano solo chi è entro mezzo metro; il moto di chi gioca si calcola una volta.
- Linux: prima +1,37 ms su 2,58 (e +1,59 su 2,56), dopo +0,62 su 1,87. Erano macchine diverse e il confronto ingannava: sulla stessa macchina (giro 52652223941, tre volte ciascuno) si passa da +0,38 a +0,29 ms, circa un quarto in meno. Sul PC di Fabio occupato la prova resta rossa (+2,03 su 4,75). Limite 1 ms non toccato. Giro 52649798667: 17 verdi, 0 rosse.
- Strumento nuovo: `strumenti/dove-va-il-tempo.mjs` (profilo di una prova Node; `SOTTO=regola` per il tempo compreso).
- I 127 salti nel negozio: in Node, quattro volte 90 s in paese, se ne trovano solo 27, tutti di 0,6 m, nei primi quattro secondi: chi accompagna compare addosso all'altro e al fotogramma dopo va al suo fianco. Non spiega i 127: causa ancora ignota.
- **Partita sul PC, 30 dicembre 04:52** (c1fcf208, Ultra, fermata a 6 minuti: il caricamento ne ha presi oltre quattro). Visto in partita: chi porta gli sci ti guarda, si sposta e passa a 0,85 e 0,87 m; sci in mano e mano piena; nessun salto, cambio di forma o comparsa. Difetto: fermo davanti a te aveva le code degli sci sul tuo petto. `dritti` guardava solo la gente, ora guarda anche chi gioca. Da rivedere in partita.
- Piste in Ultra: chi scia per conto suo da 38 a 45, in tutto al massimo 100 (tetto riferito dal tema media distanza).
- **Di taglio mentre ci si affianca:** la spalla tornava dritta proprio nel momento del passaggio (busto a 10-20°); ora resta di taglio finché non ti ha passato: a metà 45° in Node (`prove/spalla.mjs`, `spalla` in `strada-viva.js`).
- **Se gli vai addosso la spalla cede** e torna come una molla, circa 16° in più (`cede` in `mostra`, `prossimita.js`), uguale a 30, 60 e 120 al secondo. In partita da vedere: scena `urta`.
- La prova della strada scrive quanto dura ogni fase del caricamento.

## Chi si accovacciava per strada
- **Visto in partita sul Mac** (giro 52676540168): una ragazza si inginocchiava quando la si scostava vicino al bordo di neve.
- Causa: un piede restava giù dal gradino e tratteneva il bacino. Ora, sul filo di un marciapiede, il piede si posa più in dentro, sullo stesso piano (`filo` in `movimenti.js`).
- I bambini avevano la cadenza di un adulto e lasciavano il piede mezzo metro indietro: passi più svelti sotto 0,88 di statura. Gli adulti non cambiano cadenza.
- `prove/in-piedi.mjs`: circa 1200 quadri bassi prima, 113 dopo su 56 mila; nessuno da fermo. **Ancora da vedere in partita.**
- Resta: chi scende di colpo da un muretto di circa 60 cm (verso 209,-1350) si abbassa ancora per meno di un secondo.
- Caricamento sul Mac: mondo fino a sciare 83 s, scendere a piedi in paese 50 s, gente del paese 39 s.
- «Salti» alla fermata: la prova ha nominato 26 volte chi sta salendo o viaggiando sull'autobus; da confermare con la scena `salti`.
- **PC, 30/12 (Ultra, misura sporca: processore al 100%)**: persone 12,7 ms con le reazioni e 13,1 senza, nella stessa partita; con 6 persone entro 5 m 15,2. Valori assoluti da non usare. Caricamento: mondo 86 s, gente del paese 35 s.
- I tre «salti» da 13 a 19 m di quella partita erano un errore della prova: ripartiva da posizioni vecchie dopo i ms. Corretta.
- `filo` costa 0,009 ms a quadro con 64 persone. `prossimita-folla` rossa su Linux: macchina lenta il doppio, rossa anche su main.

## Consegna e berretti sospesi, 30/12
- Consegna su 9fd5c85d4: ramo `claude/spigolo-prossimita` (lo stesso codice di gioco di `claude/spigolo-sci-in-spalla` 8256adbe7), 38 persone sole in Ultra. I 45 restano da rimettere quando la partita regge.
- **Visti in partita sul Mac**: busto girato, sci dritti. Zero salti nel giro 52762769721: gli spostamenti di scatto erano solo di chi è in autobus. Spalla che cede: vista il pomeriggio, qui sotto.
- Visti nello stesso giro quattro berretti sospesi senza la persona (base 947898f41). Correzione sul ramo `claude/spigolo-berretti-sospesi`, provata solo in Node.
- `giro-mac.sh`: con lo stesso «prima» il giro non partiva, in silenzio. Corretto.
- Restano: persone basse mentre camminano scendendo da un gradino (3 in quel giro), cambi di forma a 7-8 m, appoggiarsi, cerchi di 3-4, mani con telefono, borse, cane e passeggino, sera.

## Berretti sospesi: chiuso, 30/12
- Causa: `posaCose` accendeva cappello, zaino e cose in mano anche quando la scheda saltava il corpo (non ancora pronto, o persona uscita di scena). Ora `colCorpo` in `persone.js` chiede a ogni quadro `siDisegna` (`guardia.js`): senza corpo, niente cose.
- Mac, giro 52766860565, stesso paese e stessa ora: cappelli disegnati senza corpo **7 persone in 332 quadri prima, 0 in 270 dopo**. Contato su quello che la scheda disegna davvero.
- Nuvola, giro 52774046581: costruzione, protetti-urti, bambini-salvi, berretti-sospesi, prossimita verdi; gente-compila verde su Windows.
- Restano, non toccati: chi scende da un gradino si abbassa per qualche quadro (3 persone, c'era già); cambi di forma a 4-9 m. I millisecondi del controllo in più sono **da misurare sul PC**.
## La spalla che cede, vista (30/12, pomeriggio)
- Nella partita la molla dava solo 6 gradi: vicino al contatto chi gioca rallenta, e la spinta seguiva la velocità nuda. Ora ha un minimo (`cede` in `prossimita.js`).
- `prove/spigolo-sci-in-spalla.mjs`: una persona sola con gli sci in spalla, contatto vero a 0,53 m da destra e da sinistra, camera davanti, uno scatto ogni quindicesimo di secondo.
- **Mac 52779161234**: su main il busto resta fermo (0,2-0,4 gradi); sul ramo la molla dà 18 gradi, il busto ne gira 9 in un decimo e mezzo di secondo e torna. Poi la persona fa il passo di lato. Foglio: `prove/fogli/spalla-che-cede-3012.jpg`.
- **Nuvola 52779174748** verde: costruzione, protetti-urti, bambini-salvi, prossimita, spalla, in-piedi, gente-compila su Windows.
- **Difetti**: le code davanti al petto quando arrivi dal lato degli sci: corretto la notte, vedi sotto. Il suo braccio libero sfiora il tuo. Chi scende da un gradino alto si abbassa ancora per meno di un secondo.
- Da misurare sul PC: niente di nuovo da pesare, la molla è un conto per chi ti tocca.

## Gli sci di lei, 30/12 notte
- «Compaiono a metà incontro»: la prova arrivava di colpo, con le cose ancora in preparazione. Ora aspetta che ci sia tutto. Se nel gioco arrivano tardi, compaiono già dritti in mano (`sci` in `gente-paese.js`).
- **Dal lato degli sci**: li alza prima che arrivi, guardando dove sarai fra 0,8 secondi. **Dall'altro lato** li alzava per niente, perché il conto ti faceva passare attraverso di lei: ora si ferma al contatto.
- `prove/sci-in-spalla.mjs`: sedici arrivi, dai due lati, da 1 a 5 m/s. Col conto di prima gli otto da sinistra sono rossi. La prova delle foto ora aggiorna la tua velocità come fa il gioco.
- **Mac 52860150467 e nuvola 52860120996** verdi (Windows compreso). La spalla cede 19 gradi dai due lati. Foglio: `prove/fogli/spalla-che-cede-3012.jpg`, prima (fab239f9) e dopo.
- **Difetti**: al contatto, da destra, gli sci dritti stanno fra voi due e ti sfiorano la giacca; se qualcuno corre a più di 5 m/s fa in tempo ad arrivare mentre si alzano ancora. Giri fatti sulla consegna di fab239f9 più gli edifici, non su quella di adesso.
