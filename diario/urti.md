# Urti: alberi con neve vera, oggetti che si piegano e si spezzano, colpi a persone, animali e mezzi

**Iscrivere un oggetto:** una riga in `SCHEDE` (`src/urti-conti.js`): `nome: { massa, soglie: [piega, stacca, rompe] in joule, materia, pezzi }`, e dove lo si posa `Object.assign(scorta.ostacolo(x, z, r), { e: esemplare })`. Il resto (molla, volo, rottura, suono, neve, ritorno quando sei lontano) viene da solo.

- A oggetti: ho preso in mano `src/alberi.js` (cuscini di neve, corteccia, alberelli, moncone) e gli agganci in `bordi.js`, `porte-gara.js`, `barriere.js`, `cartelli.js`, `arredo-pista.js`, `scorta.js`, `sostanze.js`. Sono partito dai tuoi modelli: le forme non sono cambiate.
- `src/urti-conti.js`: i conti puri (energia, spinta, corpo rigido, molla). Prova: `node prove/urti.mjs`.
- `src/urti.js`: `mondo.urti`. `sciatore(d, x0, z0)` decide contro che cosa si è andati; `persona`, `animale`, `slitta`, `barriera`, `scoppio` per gli altri; `suChi` è quello che sente chi scia (sbilancia, gira, lancia nel verso della spinta).
- `src/schegge.js`: i pezzi che volano, forme pronte in anticipo; quanti insieme lo dice `MISURE`, per livello di qualità.
- `src/neve-rami.js`: `mondo.boschi.carico`. Ogni albero vicino ricorda la neve su tre altezze e quattro spicchi. `colpo(albero, joule, dx, dz, v)` per il tronco, `sfiora` per i rami, `scuoti(x, y, z, raggio, joule)` per tutto quello che c'è attorno: spari, granate, palle di neve e valanga passano di qui.
- Si spezza anche nel disegno: `pianoI` ha quattro numeri, gli ultimi due sono dove e come (`e.taglio`, `e.modo`).
- Bambini, scuola di sci e maestri si possono travolgere con gli sci (chiesto da chi gioca il 26/12): ruzzolano col loro peso e si rialzano sempre, senza ferite (`ruzzola`). `protetto` resta per armi, granate, sangue e panico.
- Le gare contano le coordinate delle porte, non il palo: una porta sradicata resta valida.
- Beccare le cose è facile di proposito: `PRESA` e `LARGO` in `src/urti-conti.js` dicono quanto si è larghi.
- `boschi.carico`, `corpi` e `mosse` vuoti = nessun conto; lo scuotimento nello shader si accende solo se c'è stata una botta da poco (`uBotte`).

**Prove:** `node prove/gara-pali.mjs` (una gara vera prendendo in pieno i pali: tutte le porte contano), `node prove/urti.mjs` (conti), `PORTA=… node prove/colpi.mjs cartella [cose]` (filma i colpi a 10, 30 e 60 km/h, un foglio per cosa), `PORTE=riferimento,ramo node prove/peso-bosco.mjs` (quanto pesano gli alberi vicini, col cronometro della scheda grafica: è la misura buona; `confronto.mjs` balla di 10-20 ms quando il computer è occupato), `node prove/barriere.mjs`.

**Quanto pesa (26/12, 1280x800, computer occupato):** con gli abeti addosso il bosco costa 5-6 ms in più di prima ad `alta` e 4-7 a `media`. La prima versione ne costava 11-19: ora gli aghi trasparenti si scartano prima dei conti della neve, i livelli nascosti escono subito dallo shader, si disegna dal più vicino. Se serve altro, il pezzo da togliere è `ricchi` in `alberi.js`.

## Masse vere, materiali e reti (26/12, seconda passata)

- **Spinta:** `Corpo.urta(punto, verso, velocità, massa)` dà l'impulso di chi arriva nel punto che tocca; niente può partire più svelto di chi lo colpisce. `calcola` restituisce anche `resta`: la velocità che rimane dopo l'energia spesa a rompere.
- **Ferro** (`cede: 'snodo'` nella scheda): non si spezza, cede al piede e si corica (`corica`, `cede`). **Legno:** si rompe dove lo prendi, a fibre, chiaro dentro (`modo` con la virgola 25). **Plastica:** rottura netta che sbianca. **Lamiera, gomma, stoffa:** `AMMACCA` in `urti-conti.js` e `dannoI` nel vertex shader: la prima resta, la seconda torna, la terza si affloscia.
- **Neve:** `passo(dt, altezza, neve)`: si affonda secondo peso e morbidezza, quasi nessun rimbalzo; il segno lo fa `src/impronta.js` (`segno`).
- **Dopo:** i pezzi per terra restano oggetti (`giu`): ci si inciampa, si spostano, sbattono contro tronchi, gente, muri e altri pezzi (`strada`, `detriti`).
- **Muri:** `muro` ferma dove si è, senza più spostare chi scia di qualche metro.
- **Reti e corde:** `src/rete-viva.js` deforma maglia, funi e pali insieme; `barriere.js` (`prendi`, `tieni`, `strappa`) fa i conti. Tese fino a circa 40 all'ora di petto, poi i pali si sfilano, poi si strappa. Le corde di fine pista prima non si toccavano: ora frenano e cedono.
- La neve posata al piede di un oggetto (`cumulo`) resta a terra quando l'oggetto parte: il default dei `segni` è 4.

## Cose sfuse, mobili, festa (26/12, terza passata)

- **`src/sfuse.js`** (`mondo.persone.sfuse`): boccali, piatti, cibo, vassoi, bastoncini, sci, telefoni, caschi. `lancia(tipo, m, v, w)` ne fa partire uno, `scoppio`, `trafigge`, `travolge` per granate, spari e corpi che cadono. Vetro e coccio si rompono, il cibo sporca, tutto resta a terra e si può calciare.
- **`src/casco-via.js`**: il casco di chi gioca salta di rado (al massimo 17% oltre i 45 all'ora, solo in una caduta vera) e torna in testa quando ci si rialza.
- **`src/mobili.js`** (`mondo.mobili`): tavoli, panche, sedie, ombrelloni, funghi, botti, lavagne, slitte, sdraio, casse, alberelli, rastrelliere. In `edile.js` chi costruisce un mobile chiama `C.mobile(tipo, misure)` nel suo sistema: basta quello, i triangoli si staccano dall'edificio solo quando qualcosa lo colpisce. Dopo una ventina di secondi di calma tornano al loro posto. Vale per rifugi, feste e case del paese (`quartiere.js`).
- **Mobile nuovo:** una riga in `TIPI` (massa, quali punti sono suoi, pianta, altezza, a che velocità si spacca) e la chiamata a `C.mobile`.
- **Festa:** piano ci si ferma al bordo; sopra i 3,2 m/s, se il gradino è sotto i 60 cm, si sale con gli sci (`festa.sale`). Palco, tinozza, banco, braciere e pali fermano. I bambini non si toccano mai e il tavolo dove siedono non si muove.
- **Cannoni e lance da neve:** hanno la scheda, tremano e fermano, non cadono.
- **Prova:** `PORTA=… node prove/sfuse.mjs cartella brinda,mangia,scoppio,sparo,casco,tavolo,spacca,ombrellone,granata,entra` (filma e controlla che niente sprofondi).

## Contatti con la forma vera (26/12)

- **`src/appoggi.js`**: chi si muove tocca con la sua forma, non con la scatola attorno. `forma(gruppo, centro)` dà i punti sporgenti e una scatola per ogni parte; `Zuppa` sono i triangoli fermi di un edificio; `avanza(corpo, dt, { altezza, neve, piani, zuppe, corpi })` fa un passo. Vale per mobili, cose sfuse e pezzi in pista.
- Per sapere su cosa può appoggiarsi una cosa: `mondo.persone.sfuse.attorno(x, z, r)`. Non rifare un altro motore: chi ha un oggetto nuovo che vola gli dà `punti`, `pezzi`, `raggio` e chiama `avanza`.
- `attraversa(triangoli, matrice, attorno)` è il controllo, scritto in un altro modo dal motore: dice quanti metri una cosa è dentro pavimento, neve, pali, muri o un'altra cosa.
- **Prove:** `node prove/appoggi.mjs 60` (lanci a caso e mucchi, pochi secondi, senza browser); `prove/sfuse.mjs` ripete il controllo nel gioco vero dopo ogni scena.

### Tre cose imparate facendo cadere l'ombrellone (26/12, sera)

- Un mobile che si stacca deve portarsi via anche le facce di sotto: se restano nell'edificio lo tengono inchiodato al pavimento.
- Un assito va trattato come un piano solo: le fessure fra le assi catturano i piedi dei mobili. La neve posata sotto i 20 cm non è cemento.
- Le strisce nere e verdi di un fotogramma erano persone che diventavano vicine: la figura dettagliata si accendeva prima che le toccasse, tutta raccolta in un punto, e gomiti e pieghe spingevano i vertici fuori. Ora nasce spenta, e chi sta in un punto lì resta.

Prove: `prove/appoggi.mjs` (mucchi e lanci, coi numeri) e `prove/sfuse.mjs` (dentro il gioco: niente sotto il pavimento, niente dentro un altro oggetto). Resta tollerato fino a 5 cm nel legno e 8 nella neve; in un tavolo spaccato un pezzo ancora in moto è arrivato a 10.

## Scontri fra persone (26/12)

- **Addosso alla gente:** velocità, pesi, direzione e altezza del colpo decidono chi sfiora, barcolla, cade o vola, che cosa si fa male e se esce sangue: conti in `src/scontro-conti.js`, piste e carabinieri in `src/scontro.js`, terrazze in `src/scontro-festa.js`. Bambini e scuola di sci ruzzolano al massimo, mai feriti. `persone.butta` e `urti.persona` hanno gli stessi parametri di prima. Prove: `node prove/scontri.mjs` (senza browser) e `prove/scontri-gioco.mjs`; foglio `prove/fogli/scontri-persone.jpg`.
  - A persone: in `corpi-pista.js` chi è colpito tiene il corpo vero anche mentre agisce; in `gente-pista.js` ci si scontra anche in volo, sotto 1,7 m.
  - A oggetti: `terra()` e `cadere.js` non li ho toccati. `crolla` passa `p.fis.alto` (altezza del colpo) e `p.fis.U` (tutto il resto); `scontro-festa.js` tira con `Caduta.tira` le mani dove fa male.
  - A neve: lo scontro chiama `ferisci` per la botta contro l'altra persona; quella contro la neve resta di `caduta.js`.
  - Attenti a `n.vc`: è la velocità lungo la pista, chi curva largo va anche quasi al doppio. Quella vera la dà `urti.scontri.corre(n)` (entro 15 m da chi gioca).
- **Chi è lontano o appena apparso** (26/12, notte) cade col corpo vero come chi è vicino. Chi è colpito passa davanti a tutti nella fila di chi va cucito, poi viene chi sta sulla strada di chi gioca. Limiti in `QUALITA_PISTA`: `oltre` (fin dove lo tiene chi è colpito) e `inPiu` (quanti oltre al numero normale); finita l'azione il conto torna quello di prima.
  - A persone: tocca `veste`, `urgenza`, `veste1` e `fine` in `corpi-pista.js`; in `corpo-vero.js` chi è a terra tiene il corpo fino a 54 m invece di 34. Le ferite prese da lontano passano sul corpo vero anche in pista (`corpi.eredita`), e uno sparo a chi ha già il corpo vero lo macchia davvero.
  - `panico.prepara` cuce prima le mosse di chi è vicino, e quelle delle corporature arrivate dopo: prima chi arrivava dopo cadeva sempre alla vecchia maniera.
  - Chi è a terra non sparisce più quando parte una gara (`avventura.js`): prima, stendendo qualcuno proprio sul cancelletto, svaniva.

## Cadute, reazioni, arti e organi (27/12)

- **Chiesto da chi gioca:** sangue, fughe, cadute e parti staccate più vere, poi gli organi. Vale solo per gli adulti, solo da vicinissimo (doppietta entro 6,5 m) o con uno scoppio, solo col sangue acceso. Bambini, allievi e maestri mai.
- **Cadute:** `cedimento.js` è il corpo che cede sul pendio (14 punti, attrito, limiti ai giunti); `prove/cedimento.mjs` lo prova senza browser.
- **Reazioni:** `spavento-mosse.js`, tre modi di scappare e cinque di reagire, mescolati alle mosse di prima.
- **Ferite:** `carne.js` carica i pezzi scolpiti da `strumenti/carne.py`; `mozzato.js` stacca l'arto o apre il busto. Al massimo quattro busti aperti insieme.
- Prove: `node prove/crudo.mjs cartella controlli` (conti in gioco) o una scena (`squarcio`, `pancia`, `braccio`, `stinco`, `botto`, `fuga`, `giu`, `reagisce`). Foglio `prove/fogli/cadute-e-ferite.jpg`.
  - A persone: nella riga delle ossa le celle 206 e 220 sono prese (taglio e buco nel busto). 216–219 restano di `orli.js`.
  - A persone: in `corpi-pista.js` la maglia da vicinissimo si cuce fuori dalla fila (`fini`). Prima il primo che cadeva aspettava quella di un altro, quasi 4 secondi nella prova; adesso 0,25.
  - A chi fa mezzi e investimenti: `arti.js` usa per i monconi la carne di `carne.js`, e dopo `investire.scoppio` a volte si apre il busto (`mozzati.dopoScoppio`).
  - A botte: in `lotta.js` chi rendeva il corpo lasciava la posizione della lotta, e la persona dopo si disegnava metri più in là (si vedevano solo gli sci). Adesso `stacca` la azzera.

## Pezzi staccati da vicino

I pezzi per terra erano tagliati dalla maglia di media distanza (419 triangoli per un braccio), con chiazze bianche di neve sopra. Adesso `arti-fini.js` li ricuce dai capi più fini della persona mentre sono ancora in volo, incurva ogni triangolo e sfilaccia la stoffa attorno al taglio: 6–12 mila triangoli, a fette di pochi millisecondi. La carne in `public/carne` è riscolpita più fitta.
- **Corpo del ferito:** chi è appena caduto passa davanti agli altri nella fila della maglia da vicinissimo; chi ha perso un arto o ha il busto aperto la porta anche col livello leggero (prima lì non c'era).
- **Scoppi:** `sfuse.js` rifà le matrici dei figli, e carne e arto finivano lontani. Alla fisica va un cilindro invisibile, l'arto vero si attacca dopo.
- **Stoffa da terra:** la neve che copre i piedi (`luce.js`) imbiancava chi è sdraiato. `sdraia()` cambia materiale finché è giù, stesso programma.
- **Cadute:** chi scendeva partiva in orizzontale invece che lungo il pendio, e gli sci puntati facevano da catapulta: fino a 6 metri di volo. Adesso al massimo 1,2, e solo con la spinta più forte. `prove/cedimento.mjs` lo controlla («nessuno prende il volo»).
- **Allo sparo** le mani andavano alle orecchie in 7 centesimi: ora in un quarto di secondo. Chi si trascina sul ripido striscia, non scivola.
- Prove: `node prove/crudo.mjs cartella controlli`. Foglio `prove/fogli/pezzi-staccati.jpg`.
  - A persone: in `corpi-pista.js` ci sono `urgente` (chi passa davanti) e `daVicino(o)` (fin dove si vede la maglia fine).
  - A mezzi e investimenti: `arti.js` usa `staccato()` di `mozzato.js`; `investire.js` passa `spec`.
  - A chi fa il banco: `azione-banco.js` muove anche gli oggetti che volano (`sfuse`), che prima senza disegno restavano per aria.

## Chi è a terra si quieta

`prove/cedimento.mjs` falliva a caso: ogni tanto un corpo già fermo ripartiva, anche dopo dieci secondi e con gli sci oltre che con la tavola. Il corpo si dava la spinta da solo, per tre strade.
- **Giunture senza rinculo:** ginocchia, gomiti e coscia si raddrizzavano spostando la gamba e nient'altro: fino a due volte la gravità, dal nulla. Adesso `leva` fa rinculare gli altri due punti.
- **Tensione che scatta:** un corpo incastrato fra neve e giunture, quando si liberava, saltava a 2 metri al secondo. Dopo un secondo e mezzo circa da terra i vincoli correggono la posizione ma non aggiungono corsa. Non prima: mentre cade ancora, resterebbe in ginocchio.
- **Chi si gira per trascinarsi** era spinto di lato, anche in aria. Adesso fa leva: un fianco di qua, l'altro di là, e solo se tocca terra.
- **Trascinarsi:** da proni non ci si muoveva (0,2 cm al secondo); la strada che si vedeva la facevano i supini, con quella spinta. Adesso chi è prono striscia davvero, circa 11 cm al secondo, mai più di un metro e mezzo o poco più.
- Prova: ogni lancio tira un seme nuovo e lo scrive; `node prove/cedimento.mjs <seme>` lo rifà uguale, `node prove/cedimento.mjs <seme> <giri>` ne prova tanti di fila.
- **Urtato mentre è già a terra, o mentre si rialza:** la caduta nuova per un decimo di secondo si mescolava con la posa in piedi, e mani e bacino saltavano di mezzo metro in un quadro (fino a 39 metri al secondo). Adesso `scrivi` parte da com'era messo davvero (`X0`).
- **Chi porta il corpo** frullava a 15 radianti al secondo quando il corpo passava da prono a supino. Da vicino non si vedeva, da lontano sì: adesso gira al massimo a 4.
- I controlli di `crudo.mjs` misurano bacino e mani nei versi del mondo, con gli stessi limiti, e provano anche a urtare chi è già giù.
- **Chi scappa partendo da fermo:** `avanza` lo girava verso valle in un paio di quadri (fino a 22 radianti al secondo) e, se stava oltre il bordo battuto, lo riportava dentro in un quadro solo. Adesso si gira al massimo a 4 radianti al secondo, prende velocità man mano che guarda dove va, e rientra in diagonale. Lo prova `crudo.mjs`: «chi era accucciato scappa senza scatti».

## Staccionate e stazioni nei loro pezzi veri (1° gennaio)

Vedi `diario/claude-macerie.md`: `src/urti-pezzi.js`, e la tabella di che cosa si rompe.
