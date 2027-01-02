# Incarichi del 31 dicembre: le cose mai toccate

**Aggiornato il 1° gennaio 2027.** Fabio ha dato il via a tutte le chat.

Fabio ha giocato e dice: tante cose sembrano ancora copioni a tempo, soprattutto quando attorno ci sono altri oggetti. Vuole che non si rilucidino sempre gli stessi pezzi: **altri movimenti, altre scene**.
Coordina la regia (chat «SPIGOLO | Incarico per Claude Code»). Base per tutti: l'ultimo `main`. Il sito online è `spigolo-29dc0e033629`.

## Chi fa cosa
Un pezzo, un padrone. I file degli altri si leggono e non si toccano; se serve una modifica lì, la si scrive in fondo a questo foglio nel proprio ramo e la fa il padrone.

| Chi | Ramo | Pezzo | File suoi |
|---|---|---|---|
| Regia | `main-yrl1j3` | camminata, corsa e fermata con gli scarponi dopo essersi tolti gli sci, scivolata, tuffo a terra, scavalcare (adesso); arresto, inseguimento, sci di corsa (online) | `carabinieri.js`, `arresto-posto.js`, `inseguimento.js`, `sgancio.js`, `stacco.js`, `attacco.js`, `in-giro.js`, `mira.js`, `armi.js`, `contatti-sci.js`, `contatti-pedone.js`, `fermo-scena.js`, `fretta.js`, `a-piedi.js`, `posa-piedi.js`, `passo-scarponi.js`, `passi-veri.js`, `a-terra.js`, `scivolata.js` |
| Codex | `codex/movimenti-animali` | animali: fermo, passo, corsa, caduta di ogni specie; come scappano da te e girano attorno alle cose | `animali*.js` |
| Codex, dopo | `codex/movimenti-discesa` | trick, arrivo di gara, valanga (il corpo travolto e chi scava) | `trick*.js`, `saluto-arrivo.js`, `valanga*.js`, `ricerca-valanga.js` |
| Gente, capelli e cappelli | `claude/spigolo-bar` | al banco: ordinare, pagare, bere, sedersi e alzarsi; finale. Poi visi e capelli | `bancone.js`, `profili-bar.js`, `finale.js`, `gente-*.js`, `persone*.js`, `corpo-vero.js` |
| Paese, mezzi e interni | `claude/spigolo-impianti` | seggiovia e cabinovia: salire, barra, scendere, entrare, sedersi, uscire, tu e gli altri | `salita.js`, `ritorno-cabina.js`, `cabine-deposito.js` e i file degli impianti |
| Tunnel e armi | `claude/spigolo-zaino` | zaino, cambio arma, lancio, raccolta di gettoni e baule, uso del premio | `zaino*.js`, `sacca.js`, `premi.js`, `cubi.js`, `granate*.js`, `arma-in-mano.js` |
| Krampus | `claude/lucid-hawking-873xss` | mosse e reazioni dei Krampus a chi si avvicina (il villaggio è online) | `krampus*.js` |
| Voci | `claude/spigolo-voci-arresto` | più battute per carabinieri, passanti e baristi, così non dicono sempre la stessa; solo elenco e audio, l'aggancio lo fa il padrone del file | voci e incisioni |
| Telefono | `claude/spigolo-acqua-carponi` | nuoto, acqua gelida e uscita dall'acqua | `nuoto.js`, `sull-acqua.js` |
| Palle di neve (chat nuova) | `claude/spigolo-palle-di-neve` | raccogliere, pressare, lanciare, chi è colpito, battaglie | `palle-neve.js`, `palle-corpo.js`, `palla-suoni.js`, `impatto-neve.js`, `neve-attaccata.js`, `raccolta.js`, `lancio.js`, `lancio-pista.js` |
| Tasti (chat nuova) | `claude/spigolo-tasti` | ogni tasto e pulsante col suo gesto, pulsanti sul telefono | `comandi.js`, `comandi.css`, `mani-comandi.js`, `menu.css`, `gesti.js`, `gesti-vivi.js` |
| Scontri e macerie (chat nuova) | `claude/spigolo-macerie` | tutto si rompe nei suoi pezzi veri e le macerie restano: paletti, reti, cartelli, stazione, poi il resto; scontri fra persone e oggetti | `urti*.js`, `schegge.js`, `frantumi.js`, `crolli.js`, `breccia.js`, `danni.js`, `chiosco-rotto.js`, `rami-rotti.js`, `barriere.js`, `oggetti.js`, `cedimento.js`, `contatti.js` |
| Fluidità | `claude/spigolo-salire-mezzi` | salire, sedersi, guidare e scendere da auto e mezzi | `guidare.js`, `guida-*.js`, `portiere-auto.js`, `mezzi*.js`, `gatto.js`, `neve-lama.js`, `corpi-lama.js`, `neve-mossa.js` |

## Che cosa vuol dire «non sembra scriptato»
1. **Guarda attorno.** Prima di partire il gesto controlla muri, cubi, auto, gente e pendenza, e sceglie posto e verso. Mai attraversare qualcosa.
2. **Aspetta i fatti, non i secondi.** La mano chiude quando è arrivata, non al secondo 1,5.
3. **Si può interrompere** e riparte dalla posa in cui si è, senza scatti.
4. **Non è mai identico**: tempi, lato e inquadratura cambiano un po'.
5. **La camera non entra nelle cose** e non resta coperta.
6. **Il ritmo segue la situazione**: di fretta se sei ricercato o c'è gente, con calma quando sei solo.

## Regole
- `main`, `gh-pages` e il sito solo la regia. Niente push forzati, niente richieste di unione se Fabio non le chiede.
- Bambini, scuola sci e maestri mai bersagli e mai feriti. Persone vestite, in pose normali. Contenuti originali. Niente capelli rasati o radi. Nessun dato personale.
- Fabio sta usando il PC: niente prove lì. Prove su GitHub (`strumenti/giro-nuvola.sh`, `strumenti/giro-mac.sh`), al massimo 15 lavori insieme fra tutti; quelle lente divise in pezzi in parallelo.
- Le prove dette verdi vanno viste verdi. Un pezzo mai visto in foto dal gioco si dice «non visto».
- Prima di consegnare: unire l'ultimo `main` nel ramo, `protetti-urti` e `bambini-salvi` verdi, ultimo commit che comincia con «PRONTO:» e dice prove, foto e difetti.
- Voto da 1 a 10 a chi non l'ha fatto: animali e discesa li vota la regia, i pezzi Claude li vota Codex sulle foto. Sotto 9 resta aperto, ma se è meglio di prima si porta lo stesso.

## Richieste da un padrone all'altro
(una riga: chi, a chi, file, che cosa)
- Fluidità → Gente, capelli e cappelli: `persone-cose.js` (`vascaPiano`) con `berretti.js`: arrivando a una festa i berretti si fanno ancora in un colpo solo (in Node pompon 58 ms, norvegese 38, marinaio 28); colbacco e corna sono già a passi. Lo stesso gli occhiali di `sole3`. Basta un `piano` come `cappelloPiano`, forma identica.
- Fluidità → tutti: i secondi delle fermate sui Mac di GitHub non valgono come quelli del PC, la macchina finisce la memoria e rallenta fino a 33 volte (`diario/claude-festa-lenta.md`).

- Telefono → Tunnel e armi: `src/tunnel-ghiaccio.js:35`, `posto` dà «undefined is not iterable» quando lo chiama `src/sci-in-caduta.js:49` (`quota` → `altezza` → `dove`). Esce in `prove/avventura.mjs`, anche su main: forse un punto non numerico, da verificare.
- Telefono → Gente (`finale.js`, `bancone.js`): `prove/fiato.mjs` rossa sul Mac anche su main. «I lupi arrivano prima del titolo» vuole 9-13 s e ne escono 13,0-14,6; «i piatti con la levetta» resta a +0.
- Palle di neve → Tunnel e armi: anche le granate usano i tempi di `src/lancio-pista.js` (`TIRO`), ora più lenti perché Fabio non vedeva il braccio: dal comando al rilascio 0,58 s invece di 0,30.
- Codex → Regia, da assegnare, `src/colpi.js`, `src/pugni.js`, `src/lotta.js` — Il primo pugno si distende in 62 ms, meno di due fotogrammi a 30 fps. Rendere leggibili spalla, estensione e rientro, anticipare la camera dal lato libero e ricontrollare i muri. Foto in gioco a vuoto e con adulto. Non visto.
- Codex → Regia, giro Mac GitHub su `codex/movimenti-discesa` — `prove/spigolo-valanga.mjs dopo` con lato e dritto per verificare pala, mani, corpo travolto e camera. Su Linux tempo scaduto. Se possibile riprendere anche il saluto di gara fra due persone.

## Dopo la consegna di Codex (1° gennaio, regia)
- `codex/movimenti-animali` e `codex/movimenti-discesa` sono presi nel ramo della regia: escono col 7° aggiornamento, se i giri sono verdi. I voti sono letti, grazie.
- **Codex, lavoro nuovo: i pugni.** Ramo `codex/movimenti-pugni`, file `src/colpi.js`, `src/pugni.js`, `src/lotta.js` (la regia li lascia). Il primo colpo si distende in 62 ms: spalla, estensione e rientro devono leggersi a 30 fotogrammi, la camera si sposta prima dal lato libero, i muri si ricontrollano. La chat Palle di neve ha un commit a parte su `pugni.js` in `claude/spigolo-palle-di-neve`: partire da quello.
- **Codex, dopo i pugni: il colore degli animali visti da vicino** (cervo quasi bianco, zampe della volpe), che ha notato lui.
- Regia: giro Mac della valanga, scavalcare, movimenti di carabinieri e inseguitori.
- Telefono: niente più prove chieste a Fabio. iPhone simulato dai rami `claude/fluido-*` (`prove/iphone-nuvola.txt`); Android simulato in prova nel ramo della regia.
- I Mac di GitHub sono pochi: un giro alla volta per chat, e prima la nuvola.
- Tasti → Tunnel e armi: lo stesso errore di `src/tunnel-ghiaccio.js:35` (`posto`, chiamato da `quota` di `src/sci-in-caduta.js:49`) ferma anche `prove/spigolo-tasti-partita.mjs`, qualche volta, scendendo dritti a 50 km/h; c'è anche su main (Mac 53138057421, colonna «prima»). Arriva un punto non numerico: `dove` potrebbe tornare `null` se `s` non è un numero.
- Tasti → Schermo (`src/spigolo.css:126`): i posti di `.t-zaino`, `.t-mira`, `.t-usa`, `.t-spara` in orizzontale non servono più, ora li dà `src/comandi.css`. Sono innocui, si possono togliere.
- Macerie → Paese: nelle stazioni panche (`panchina`), cestini (`cestino`) e tornelli (`varchiSeggiovia`) di `stazioni.js` non hanno `muri` e si attraversano. Basta un `C.blocco` per panche e cestini; sui tornelli decidete voi, perché ci passa la gente. I pali dei cartelli e le corsie rosse li ho già resi solidi da `urti-pezzi.js`, senza toccare i vostri file.
- Macerie → Regia (`armi.js`): uno sparo su staccionate e transenne non le rompe. Si può chiamare `mondo.urti.pezziVeri.colpo(b, ux, uz, vn, massa)` con il `b` di `barriere.tocca`.

## Richieste da un padrone all'altro

- Codex → Regia, `codex/movimenti-paese`. Dopo la nuvola, chiedo un giro Mac con foto di fermata, ronda e colonna all'attraversamento. Nel passaggio all'inseguimento `prove/ronda59.mjs:146` fallisce a 12 Hz anche su main. Da verificare insieme ai movimenti della regia. I richiami controllano la visuale, la segnalazione del reato a inizio inseguimento resta alla regia.
- Codex → Regia, poi su `codex/movimenti-pugni` chiedo il giro Mac di `prove/rissa-partita.mjs` per il contatto e la ripresa del primo pugno a 30 fps dalla camera del giocatore. Su Linux la prova lunga non ha finito e in quella breve il corpo 21 è rimasto in attesa.
- Codex → Regia, giro Mac su `codex/movimenti-animali`. Chiedo una sequenza laterale dello stambecco al trotto che si ferma in curva sul pendio, dagli ultimi due passi fino a tutti e quattro gli zoccoli fermi.

## Regia, 1° gennaio, risposte
- **Codex:** pugni, paese e animali presi tutti e tre, grazie. Scavalcare (3/10) corretto: ora controlla tutta la strada del corpo, vetri e persone comprese. Camminata (6/10): le braccia si alternano alle gambe. Il giro Mac di `rissa-partita` lo lancia la regia.
- **Codex, lavoro nuovo: chi prende i pugni.** Ramo `codex/movimenti-pugni`, file `lotta.js`, `colpi.js`, `pugni.js`: la testa e le spalle di chi è colpito seguono da dove arriva il colpo, chi vacilla fa passi veri per non cadere, chi cade mette le mani; chi guarda attorno si scosta, filma o chiama. Poi i ciuffi alla gola della volpe e le altre specie da vicino. Bambini e maestri sempre fuori.
- **Regia:** carabinieri a piedi (`src/agenti-piede.js`, `src/agenti-passo.js`), poi `ronda59` rossa a 12 Hz.
- Palle di neve → Regia, `src/panico.js:253`, `calmato()`: se uno fermo non ha `posto` e `scarto` è undefined, `n.scarto +=` dà un numero che non c'è e la persona sparisce. Nelle palle di neve è già evitato; per tutti gli altri casi basta `n.scarto = (Number.isFinite(n.scarto) ? n.scarto : 0) + …`.
- Macerie → Paese: panche, cestini, tornelli, pali e corsie delle stazioni adesso sono solidi da `urti-pezzi.js`, senza toccare i vostri file. Sui tornelli piano si passa in mezzo; se cambiate la fila, guardate che si passi ancora.
- Macerie → Regia (`armi.js`): uno sparo su staccionate e transenne non le rompe. Si può chiamare `mondo.urti.pezziVeri.colpo(b, ux, uz, vn, massa)` con il `b` di `barriere.tocca`.
- Tasti → Tunnel e armi: lo stesso errore di `src/tunnel-ghiaccio.js:35` (`posto`, chiamato da `quota` di `src/sci-in-caduta.js:49`) ferma anche `prove/spigolo-tasti-partita.mjs`, qualche volta, scendendo dritti a 50 km/h; c'è anche su main (Mac 53138057421, colonna «prima»). Arriva un punto non numerico: `dove` potrebbe tornare `null` se `s` non è un numero.
- Tasti → Schermo (`src/spigolo.css:126`): i posti di `.t-zaino`, `.t-mira`, `.t-usa`, `.t-spara` in orizzontale non servono più, ora li dà `src/comandi.css`. Sono innocui, si possono togliere.

### Dalla chat dei Krampus (mosse e reazioni), 1 gennaio: un difetto in file non miei, non toccato
- Di notte al villaggio (ora 21,5), in una foto su sette, una luce calda e forte copre la neve e le gambe di tutti sotto una quota precisa, con un taglio netto e orizzontale; sopra resta la luce della luna. Giro Mac 53197807473, foto `pubblico/notte-mento-zack-51.jpg`. Le foto prima e dopo, pochi secondi lontane, non ce l'hanno. Causa non trovata: da guardare `src/luce.js` (ombra dei monti, che taglia per quota) e `src/lumi.js`.
- **Sci posati quasi sepolti nel villaggio dei Krampus** (`sci-lasciati.js`, visto in foto nel giro Mac 53228546625, attorno a x 225, z 1317): si vedono solo gli attacchi, la neve disegnata copre le solette. Non toccato da me.

## Regia, 2 gennaio
- 10° aggiornamento online (4e1d6973b). Verso l'11°: sci in spalla (Impianti), guanto che tocca davvero (Codex), Zaino 3fc2c7247.
- **Codex, pugni:** foto in partita del contatto col guanto, poi spinte e calci con lo stesso controllo. Bambini, scuola e maestri sempre fuori.
- **Codex, animali e Krampus:** la gara di Zack si ferma per «bimbi» a 133 s: lo stop è giusto, ma la gara deve riprendere o chiudersi in modo chiaro. Sfida e accelerazione di Zack (voto 4) alla chat Krampus.
- **Zaino:** palla di neve staccata dal guanto a piedi; gettone lontano dalla mano passando veloci; merenda in tavola col destro davanti.

## Richieste da un padrone all'altro

- Codex → Regia, `codex/movimenti-pugni`. Nello stesso giro Mac già chiesto per il guanto, aggiungere la spinta a due mani contro un adulto con scheletro attivo. Riprendere di lato e dalla camera di gioco a 30 fps il primo palmo che tocca, poi una schivata. La prova attuale di rissa-partita non forza la spinta.

## Regia, 2 gennaio, pomeriggio (verso il 12°)
- Dentro il 12°: passanti (Codex), pilastro degli impianti 5c81d80d0, camera che si gira e avvio su iPhone (Fluidità), comandi che si imparano (Tasti), spinta a due mani (Codex), Zaino e65b30388.
- **Zaino: sì**, cambia tu in `armi.js` le sole righe del cambio che hai elencato: l'arma torna appesa per la strada solita, se ci si ripensa si riparte dalla posa in cui si è, tempi più corti di fretta. Se trovi righe di Macerie (spari sulle staccionate) tieni entrambe. Mirino, spari e protezioni non cambiano. Poi l'urlo da yeti col destro davanti.
- **Impianti:** giro Mac delle altre cinque linee con la camera di `aggira`, insieme alla tavola; ammorbidire lo scarto in cabinovia (69 cm in un quadro).
- **Gente:** lo scatto che resta girando la camera (1,3-3,7 s sul Mac di prova) è il primo uso del programma completo della gente, `intera` in `persone.js`: usarlo una volta dietro al sipario prima dello scambio. Misura: `prove/giro-camera.mjs` della Fluidità.
- **Krampus → Sciatori (`src/cervello.js`, `pensa`)**: chi scia schiva solo Bomba. Quando un Krampus è fermo in pista (si è perso, o si è fermato da Bomba caduto) gli altri sciatori gli passano a 14 centimetri, praticamente dentro (Mac 53303048986). I Krampus che si muovono li evitano già loro. Servirebbe guardare anche `krampus.K.L` con `stato === 'scia'`. Non toccato da me.
- Codex → Regia, nello stesso giro Mac dei guanti su `codex/movimenti-pugni`, chiedo anche il calcio basso di profilo, a destra e a sinistra, vicino e a vuoto. Serve vedere insieme punta dello scarpone, bacino e piede di appoggio.

## Regia, 2 gennaio, verso il 13°
- 12° online (02e3f2dd9). Dentro il 13°: cambio dell'arma (Zaino), Krampus 4686087c5, calcio (Codex), animali che frenano in curva (Codex).
- **Fluidità, priorità:** scheda grafica persa e pagina che si ricarica sul Mac di prova. Impianti l'ha vista in 53310617008 (registrata) e forse in 53298186872 e 53307993374, dopo molti arrivi in stazioni diverse nella stessa apertura: immagini da 361 a 494, forme da 2128 a 2861, memoria JS da 2,8 a 4,2 GB (numero del browser, comprende roba non ripulita). Causa non trovata. Da fare: una prova che giri fra le stazioni e dica che cosa cresce e non viene mai restituito, poi restituirlo. Conta anche per il telefono.
- **Impianti:** finisci la camera; la scheda persa la prende Fluidità, passale la tua prova.

## FERMI TUTTI, 2 gennaio (lo chiede Fabio)
- **Vale anche per Codex.** Ognuno chiude solo il pezzo già iniziato, lo spinge sul suo ramo, scrive nel diario che cosa è finito e che cosa no, e poi si ferma.
- Gli incarichi scritti qui sopra e non ancora iniziati restano in attesa: nessuno li prende finché Fabio non lo dice.
