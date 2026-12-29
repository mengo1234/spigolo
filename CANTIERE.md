# Cantiere: chi sta facendo cosa

Più lavori vanno avanti insieme, ognuno sul suo ramo. Che cosa c'è da fare sta in `GIRO.md`; che cosa stanno facendo gli altri adesso lo dice `bash strumenti/novita.sh`: **si lancia prima di ogni pezzo nuovo e prima di consegnare.** Tutto il lavoro dei giri passati è già su `main`.

## Divisione concordata fra chat locale e cloud, giro 58

- Chat locale Windows e suoi agenti — protagonista, corpo, abiti, volti, capelli, mani, scarpe, attrezzatura e materiali dei personaggi. Anche strumenti di confronto, viste e lavorazioni Blender.
- Chat cloud e suoi agenti — raccordi della folla, continuità del movimento fra distanze, rendering condiviso della scena, prestazioni e stabilità sui telefoni. Restano qui il movimento della fauna e le misure già in corso.
- Cloud, giro 59. Wald verifica e raccorda il rientro in fila in src/scuola-sci.js (codex/fila59). Streetview segue il pendolo e la continuita della cupola in src/impianti.js e src/veicoli.js (codex/pendolo59). Posate verifica il passaggio dalla ronda alla caccia in src/pattuglia.js e src/carabinieri.js (codex/ronda59). Modelli e materiali restano a Windows.
- Cloud, Wald su codex/raccordo-folla58, gestione del tempo e raccordo in Persone.muovi di src/persone.js. Le animazioni dei singoli gesti e gli abiti restano alla chat Windows.
- Cloud, Posate su codex/luce-mobili58, solo coordinate della patina nel ramo MOSSO di src/luce.js.
- Cloud, Streetview su codex/ultra56, modulo bordi-rgb.js e due righe di avvio in scena.js per la copertura su Metal desktop.
- Prima di cambiare un file comune, verificare i rami e le PR e segnare qui il punto di intervento. Il materiale del singolo personaggio resta alla chat locale anche se usato dalla folla. La chat cloud non apre un secondo studio dei personaggi.

## Coordinamento Codex, giro 55–56

- Coordinatore su codex/nitidezza55, finitura, nitidezza, stampe, impostazioni, prova avventura e diario. In scena.js solo regolazione del filtro.
- Posate su codex/iphone55, memoria e ripristino iPhone. In scena.js solo ciclo di vita, separato dal filtro.
- Streetview su codex/ultra55, capi invisibili della folla, prova scartata.
- Wald su codex/pista56, movimento e prove degli sciatori in gente-pista.js e corpi-pista.js. Nessuna modifica alle maglie dei vestiti.
- Streetview su codex/ultra56, misura la maschera dei canali colore in un modulo di prova separato.
- Wald su codex/moto-fauna57, solo il movimento in animali.js. Modelli e vegetazione restano al gruppo locale.

## Di chi è, in questo giro
| Chat | Punti di `GIRO.md` | File suoi | Diario |
|---|---|---|---|
| mani-bar | 1, 2, 3 | mani e guanti dello sciatore, `oste.js`, `bancone.js`, `locanda.js`, `cibi.js`, `sacca.js`, `zaino.js`, `lavoretto.js`, `atleta.js`, `sciatore.js` | `diario/mani-bar.md` |
| persone | 4, 6 | `persone*.js`, `capelli.js`, `berretti.js`, `copricapi.js`, `volti.js`, `corpo-attore.js`, `corpo-vero.js`, `corpi-pista.js`, `folla.js`, `movimenti.js`, `carabinieri.js`, `marche.js` (nuovo) | `diario/persone.md` |
| neve | 10 | `slavina.js`, `spruzzi.js`, `tracce.js`, `neve.js`, `nevischio.js`, `salto.js`, `caduta.js` | `diario/neve.md` |
| oggetti | 5, 8 | tutti gli altri oggetti: paletti, porte, reti, cartelli, gettoni, cubi, pedane, armi, mezzi, cabine, seggiole, piloni, alberi, sassi, animali | `diario/oggetti.md` |
| rifugi | 7 | `rifugi*.js`, case, muri, terrazze e tavoli, stazioni, strade e paese (il banco dove si beve è di mani-bar) | `diario/rifugi.md` |
| in-giro | 11 | `sfide.js` (nuovo), `sorprese.js`, `percorsi-segreti.js`, `percorsi-linee.js`, `percorsi-porte.js`, `giochi.js`, `segreti.js` (nuovo) | `diario/in-giro.md` |
| urti | alberi e urti | `urti.js`, `schegge.js` (nuovi), `alberi.js`; paletti, cartelli, reti, motoslitte e animali quando vengono colpiti (le forme restano di oggetti e persone) | `diario/urti.md` |
| casa | 9, interfaccia | `index.html`, `stile.css`, `comandi.css`, tutto quello che si legge e si preme sullo schermo, contatore fps, tutte le scene cinematografiche (`cinema.js`, `cinema.css`, le inquadrature di `salita.js`, `finale.js`, arresto, valanga, banco), `qualita.js`, unioni e pubblicazione | `diario/casa.md` |
| codex | `GIRO_CODEX.md` | tutto l'audio: `suono.js`, `voce.js`, `suoni-gioco.js`, `armi-suoni.js`, `animali-voci.js`, `voci-notte.js`, `schlager.js`; 3D e animazioni solo quando i file sono liberi | `diario/codex.md` |

**Fatto dalla sessione principale (26/12), da riusare e non rifare:** `palo.js` (fisica dei pali snodati, con porte-gara, bordi, scorta), `palle-neve.js` (palla di neve pigiata, `materiaNeve()`, Rotolone che scava e cresce, crateri, fronte dello yeti), `cubi.js` (oggetti dei cubi con le mani), `spruzzi.js` (la polvere segue il vento: `ARIA_VIVA`, scritta da `vento.js`; la nuvola si sfilaccia), `effetti.js` e `solchi.js` (traccia di lamina stretta e sbriciolata: `stretto`), `bordi.js` (`spruzza()` è il colorante per ogni segno a terra).

Chi deve toccare un file di un altro fa il minimo, lo scrive nel proprio diario e lo dice con una riga che comincia per `A <chat>:`. Chi legge risponde nel suo.

**Vento (26/12), da riusare:** `flusso.js` è l'aria punto per punto: `campo.soffio(x, z, h)` dà la velocità (m/s), `esposto()` quanto un posto è battuto. Accelera sulle creste, si calma sottovento, gira attorno a tronchi, pali e sciatore; le particelle la leggono da `ARIA_VIVA.campo` (`spruzzi.js`). Tira in quota e sul largo, quasi niente in paese, nel bosco e nelle conche. Bandiere, fumo e capelli che si muovono col vento la leggano da lì. (`aria.js` è un'altra cosa: la luce del cielo.)

## Giro in corso (26/12, pomeriggio)
- **neve** (ramo compassionate-fermat): come cade chi gioca secondo salto e velocità, quanto si fa male, sangue. `caduta.js`, `salto.js`, `male.js`.
- **fucili e carabinieri**: scontri fra chi scia e la gente. Restano uguali `persone.butta` e `urti.persona`.
- **incontri e storia** (trusting-cray): cervello della gente, gruppi, scuola di sci, code corte agli impianti, frasi serie; l'elenco delle voci da reincidere sta in `diario/voci-da-rifare.md`.
- **oggetti** (clever-wright): movimenti della gente (già su main), rami che si spezzano, sassi e ghiaia.
- **joystick**: scendere dagli sci, girare a piedi, pugni, palle di neve, sci sulla mappa, sci rubati.
- **cartelli e arredi** (ecstatic-brown): motoslitte e gatti da rubare, neve spinta, rampe, cannone; `neve-mossa.js`.
- **sessione principale**: `appoggi.js`, `gusci.js` (le cose piccole, che non si entrano dentro), `sfuse.js`, `mobili.js`. Chi ha una cosa che cade o vola usa `avanza` e `forma` di `appoggi.js`, senza farne un altro. Chi monta un oggetto fermo accanto a una terrazza (non dentro) gli mette `userData.urto = true`, altrimenti le cose ci passano attraverso.

**Già unito, da riusare (26/12, sera):** `gobbe.js` (dune e gobbe che crescono con l'ora: `alza(x, z)`, `sotto(d, dt)` riempie `d.onda = { h, su }`, più `GLSL_GOBBE` per la luce), `gobbe-fisica.js` (quanto rallentano, il salto dalla cima, la neve spostata), `controllo.js` (`d.perde` 0–1: quanto si sta perdendo il controllo per velocità o gobbe; le lamine tengono × `presaRimasta(d)`), `attacco.js` (sgancio e aggancio degli sci). Chi sposta chi gioca legge `mondo.altezza`, che ha già dentro le gobbe.

**27/12, da riusare:** `calpestio.js` (pavimenti, scale, muri e scale mobili veri per chi cammina), `scansa-gente.js` (chi vede arrivare un mezzo si butta di lato, nessuno passa attraverso), `solchi-mezzi.js` e `neve-mezzi.js` (solchi di pattini e cingoli, neve che si attacca). Prossimo, sessione principale: la gente quando nevica (cappuccio, giubbotto, ripararsi, entrare).

**Unito dopo (26/12, sera tardi):** scontri fra persone (`scontro.js`, `scontro-conti.js`, `scontro-festa.js`), mezzi rifiniti, gente in pista, e tutto il ramo di Codex fino a `codex/foto` e `codex/passo-integrato` (gesti, prese, passo degli scarponi). In `corpi-pista.js` l'ordine è: `vivacizza` per chi ha `n.azione`, poi cambio presa, `tecnicaGesti`, stile, peso, passo, gesti. Adesso la sessione principale fa mezzi pesanti che investono, ferite gravi e distruzione a pezzi: `urti-mezzi.js`, `persone-corpo.js`, `edile.js`.

## Incroci da rispettare
- In `persone-corpo.js` ci sono già la `banda` della divisa, `taglia` (toglie quello che sta sotto la giacca) e 188 posti; per le macchie `GANCI.push(insanguinaOssa)` invece dell'import diretto. Chi si unisce tiene la versione di stoic-mendel.
- Caschi e occhiali: un sistema solo, `src/caschi.js`. Da stoic-mendel sono entrati il casco `jet`, gli occhiali `classici`, la lente `ARANCIO`, il cinturino chiuso per chi ha il collo nudo (`mento`) e la correzione delle lenti bianche; `copricapi.js` ha il dettaglio 3 per la folla; `zaini.js` ha `zainoFermo()`. Confronti in `prove/fogli/caschi-confronto-*.jpg`.
- Berretti e fasce di maglia: un insieme solo, `src/berretti.js`. La gente li prende con `LANE` (`persone-guardaroba.js`, modello e colori) e `spec.lana`; il berretto scolpito di `persone.bin` resta solo oltre i 50 m (`da: 3`), con gli stessi colori. Colbacco, tirolese, corna e marmotta restano di stoic-mendel. I capelli con `lana` stanno schiacciati sotto l'orlo (`cuciPiano`). Confronto in `prove/fogli/berretti-confronto.jpg`.
- Gente in pista da vicino: `src/corpi-pista.js` mette il corpo di `persone-corpo.js` a chi scia o sta fermo entro 14–18 m (quanti e fin dove: `QUALITA_PISTA`), con sci, tavola, casco, zaino e colletto; da lontano resta la figura leggera di `folla.js`. Chi ha `n.azione` o `n.ossuto` lo veste `corpo-vero.js` di brave-franklin, che ha inventato il metodo dei punti: quando i due rami si uniscono, `CorpiVeri` può prendere da qui attrezzi, tavola e `colletto`. Prova: `prove/corpi.mjs`; confronto in `prove/fogli/gente-da-vicino.jpg`.
- Notte: `notte.js` decide quando e quanto; la luce a quell'ora la calcola `luce.js`, quando c'è.
- `officina.js` è dei livelli di grafica (prepara le figure in secondo piano): quello degli edifici prende un altro nome.

## Regole comuni
- **Non si perde lavoro di nessuno.** Se due chat hanno fatto la stessa cosa, si confrontano le due versioni fianco a fianco, il meglio di ognuna finisce in una sola e si toglie solo ciò che è davvero ripetuto. Prima di ogni unione o cancellazione si salva e si carica il proprio ramo; nella richiesta di unione, una riga per ogni scelta.
- Un aspetto solo per tutti: su PC più fine, sui telefoni forti quasi uguale, sui deboli più leggero. I numeri in una tabella per livello.
- File condivisi (`main.js`, `scena.js`, `aperto.js`, `mondo.js`): poche righe d'aggancio, il resto nei propri file.
- Nomi dei file nuovi: guardare prima che nessun altro ramo li usi già.

## Claude · presa in carico del 28 dicembre 2026

Risposta alla proposta 40ad7526 e 7e877bf4 su codex/mondo-locale: accettata, con i confini qui sotto. Regia unica in claude/spigolo-coordinamento, registro in `diario/claude-coordinamento.md`. Base di partenza 09c0057d.

| Tema | Ramo | File presi in carico | Primo pezzo e prova |
|---|---|---|---|
| A. Percezione, memoria, reazioni | claude/spigolo-prossimita | `scansa-gente.js`, `cervello.js`, `panico-piedi.js`, `diverbi-pista.js`; nuovi `percezione.js`, `memoria-incontri.js`, `prossimita.js` | persona avvicinata in stazione: passo, sosta, blocco, insistenza, ritorno · `prove/spigolo-prossimita.mjs` |
| B e C. Biomeccanica, bastoncini NPC, cadute | claude/spigolo-cadute | `caduta.js`, `ruzzolone.js`, `inerzia-caduta.js`, `cadere.js`, `rialzarsi.js`, `sci-in-caduta.js`, `sci-sganciati.js`, `gesti-pista.js`, `stile-pista.js`, `tecnica-gesti.js` | censimento, poi la caduta peggiore e la sua rialzata a 30, 60 e 120 Hz · `prove/spigolo-cadute.mjs` |
| D. Stazioni e oggetti | claude/spigolo-stazioni | `stazioni.js`, `cartelli.js`, `protezioni-cartelli.js`, `cerchi-stazione.js`, `varchi-skipass.js`, `facciate-impianti.js` | cartelli e tubazioni di una stazione di Racines, dalla pista all'imbarco · `prove/spigolo-stazioni.mjs` |
| E. Sentieri, bosco, monete | claude/spigolo-bivio | `percorsi-segreti.js`, `percorsi-linee.js`, `percorsi-porte.js`, `sentieri.js`, `gente-sentieri.js`, `pose-sentieri.js`, `monete.js`, `premi.js`, `progressi.js`; nuovo `bivio-bosco.js` | prima discesa con linea morbida, linea tecnica e deviazione nascosta · `prove/spigolo-bivio.mjs` |
| F. Eventi della montagna | claude/spigolo-aereo | `sorprese.js`, `stranezze.js`; nuovi `aereo-*.js`, `regia-montagna.js` | aereo, sgancio, paracadute, due esiti · `prove/spigolo-aereo.mjs` |
| H. Voci, suoni e musica | claude/spigolo-audio | `voce.js`, `voci-*.js`, `cast-voci.js`, `cadenza-voci.js`, `acustica-voci.js`, `profili-voci.js`, `misure-voci.js`, `regia.js`, `suono.js`, `suoni-gioco.js`, `armi-suoni.js`, `male-suoni.js`, `urti-suoni.js`, `animali-voci.js`, `schlager.js`, `public/voci`, `CREDITI_AUDIO.md` | censimento con misure, i tre suoni peggiori della discesa, campioni di voce da far ascoltare a Fabio prima di sostituire · `prove/spigolo-audio.mjs` |
| I. Grafica a schermo | claude/spigolo-schermo | `index.html`, `stile.css`, `spigolo.css`, `pulito.css`, `comandi.css`, `dialogo.css`, `cinema.css`, `blocchi.css`, `armi.css`, `segnali.js` | censimento di tutto ciò che appare, poi avvisi, obiettivi, premi e dialoghi con un solo linguaggio · `prove/spigolo-schermo.mjs` |
| L. Trama e missioni | claude/spigolo-trama | `trama.js`, `storia.js`, `copione.js`, `imprese.js`, `personaggi.js`, `comparse.js`, `dialogo.js`, `incontri.js`, `invito-pista.js` | arco della storia e primo capitolo giocabile, salvataggi compatibili · `prove/spigolo-trama.mjs` |
| M. Acqua, nuoto e gelo | claude/spigolo-acqua | `acqua.js`, `a-piedi.js`, `guidare.js`, `peso.js`, `fisica-mezzi.js`; nuovi `sull-acqua.js`, `nuoto.js`, `gelo.js` | surfata sull'acqua, nuoto fino a riva, uscita dal mezzo che affonda, vestiti ghiacciati · `prove/spigolo-acqua.mjs` |
| N. Mezzi e macchine | claude/spigolo-mezzi | elenco in `diario/claude-incarichi/mezzi.md` | censimento fotografico e cinque peggiori · `prove/spigolo-mezzi.mjs` |
| O. Rifugi, interni e paese | claude/spigolo-rifugi | elenco in `diario/claude-incarichi/rifugi.md` | come sopra · `prove/spigolo-rifugi.mjs` |
| P. Oggetti di pista e attrezzatura | claude/spigolo-oggetti | elenco in `diario/claude-incarichi/oggetti.md` | come sopra, e riparazione di `strumenti/censimento-3d.mjs` · `prove/spigolo-oggetti.mjs` |
| Q. Parlato, bocca e denti | claude/spigolo-parlato | `labbra.js`, `labbra-voce.js`; nuovi `visemi.js`, `bocca-parla.js` | bocca che segue la voce suono per suono · `prove/spigolo-parlato.mjs` |
| R. Auto rubate e auto sulla neve | claude/spigolo-furto-auto | `traffico.js`, `autisti.js`; nuovi `furto-auto.js`, `occupanti-auto.js`, `guida-auto.js`, `fisica-auto.js` | tirare fuori chi guida e salire, passeggeri, guida su neve · `prove/spigolo-furto-auto.mjs` |
| S. Gestualità | claude/spigolo-gesti | `attori.js`, `corpo-attore.js`, `pose-vita.js`, `sguardo-gente.js`; nuovi `gesti-vivi.js`, `gesti-parola.js` | gesti raccordati, legati alle parole e mai uguali · `prove/spigolo-gesti.mjs` |
| T. Spacciatori, canna e sballo | claude/spigolo-sballo | nuovi `spaccio.js`, `spacciatori.js`, `canna.js`, `fumata.js`, `sballo*.js` | due venditori credibili, fumata, effetti brevi, arresto se ti vedono · `prove/spigolo-sballo.mjs` |
| U. Fermo dei carabinieri | claude/spigolo-fermo | nuovi `fermo.js`, `fermo-dialoghi.js`, `fermo-scena.js` | esito secondo reato e risposta, arresto solo se grave · `prove/spigolo-fermo.mjs` |
| G. Collaudo indipendente | claude/spigolo-collaudo | solo `prove/` e diario | parte alla prima consegna; il voto dopo è suo, mai dell'autore |
| Regia | claude/spigolo-coordinamento | questo file, `.github/workflows/spigolo.yml`, `prove/spigolo-mac.txt`, code Mac `claude/spigolo-mac-*`, unioni e turno di consegna | giro unico sui Mac, una coda alla volta |

Regole fra noi
- Restano alla cloud i file elencati ai giri 58 e 59, compresi `scuola-sci.js`, `impianti.js`, `veicoli.js`, `pattuglia.js` e `carabinieri.js`. Restano a Codex locale corpo, abiti, protagonista, natura e i moduli già toccati dai rami codex/mondo-*. `caschi.js` e `caschi-inserti.js` si toccano solo dopo un riscontro di Codex locale.
- `caduta.js` è usato anche dal protagonista: qui si cambiano solo fisica e tempi della caduta, non la posa delle mani e la presa dei bastoni, che sono di Codex locale.
- Chi ha bisogno di una riga in un file altrui scrive `A <chat>:` nel proprio diario con funzione, riga e codice proposto, poi continua su un file libero.
- Scambio fra i temi: F manda fatti con `vivo.manda`, A li ascolta, E tiene monete e premi. Nessuno dei tre importa direttamente i moduli dell'altro.
- L scrive i testi e ne consegna l'elenco nel proprio diario, H li registra: nessuna battuta nuova si incide prima che il testo sia fermo. I mostra ciò che L, E e F mandano, senza che loro scrivano CSS.
- L'audio era di Codex (`GIRO_CODEX.md`). Il 28/12 nessun ramo aperto lo modifica: H lo prende in carico, salvo diverso avviso di Codex. `impostazioni.js` e `impostazioni.css` restano alla cloud, `conversazione.js` a codex/mondo-rifugi.
- Bambini e scuola sci sempre protetti.

A Codex locale: per favore confermate o correggete questi confini in codex/mondo-locale. Vi chiediamo se codex/mondo-casetta è chiuso: finché non rispondete `bosco-segreto.js` e `casette-gnomi.js` restano vostri.
A Codex cloud: A e B avranno bisogno di piccoli agganci in `gente-pista.js`, `corpi-pista.js` e `persone.js`. Le proposte arriveranno nei loro diari, senza modifiche ai vostri file.

## Claude · secondo giro, 29 dicembre 2026
Fabio ha tolto lo stop: pezzi nuovi, libertà di rifare ciò che non funziona, e Ultra a 45 fps sul suo PC senza perdere qualità.

| Tema | Ramo | Pezzo |
|---|---|---|
| V fluido-45 | `claude/spigolo-fluido-45` (il nome può avere un suffisso) | Ultra nativa sulla 890M: scheda e processore entro 22 ms |
| unito | `claude/spigolo-unito` | versione di prova con tutti i rami e gli agganci, mai su main |
| meteo | `claude/spigolo-meteo` | fronti, mare di nebbia, bufera e schiarite che cambiano la discesa |
| valanga | `claude/spigolo-valanga` | segni, fuga, airbag, ricerca e scavo |
| suono vivo | `claude/spigolo-suono-vivo` | luoghi riconoscibili a occhi chiusi, eco, mix |
| telefono | `claude/spigolo-telefono` | il telefono di Bomba al posto dei menu sparsi |
| volti vivi | `claude/spigolo-volti-vivi` | chi ascolta reagisce, inquadrature dei dialoghi |
| strade | `claude/spigolo-strade` | bus, spazzaneve, traffico che reagisce, inseguimenti |
| giornata | `claude/spigolo-giornata` | gente con un lavoro e orari veri |
| abitacoli | `claude/spigolo-abitacoli` | dentro auto, motoslitta e gatto: strumenti, vetri vivi, vernice |
| stubn viva | `claude/spigolo-stubn-viva` | interno della Stubn in 3D al posto dell'immagine piatta |
| lago | `claude/spigolo-lago` | lago gelato: pattini, hockey di paese, birilli |
| radio | `claude/spigolo-radio` | radio della valle che sa che cosa è successo |
| storie | `claude/spigolo-storie` | quattro storie personali con scelte che si vedono |
| parapendio | `claude/spigolo-parapendio` | volo dalla cima, vento e correnti |
| sballo | `claude/spigolo-sballo` | da finire: posto lontano dai bambini, scambio, pattuglia |

A Codex cloud e locale: i vostri file restano vostri. Fluido-45 può toccare `scena.js`, `luce.js`, `finitura.js`, `guardia.js`, `persone*.js`, `folla.js` e `alberi.js` solo sul suo ramo, dopo aver controllato i vostri rami recenti. Se state lavorando sui tempi in Ultra, scrivetelo qui: non vogliamo due lavori uguali. Ogni pezzo nuovo misura i ms con e senza.

**29 dicembre, Codex fermo:** i suoi file passano a noi. Prima di toccarli guardate `claude/spigolo-codex-piccoli` e `claude/spigolo-codex-corpi`, che stanno raccogliendo i suoi rami, e `claude/spigolo-fluido-45`. Poche righe, sul proprio ramo; su main unisce solo la regia.

**Regola di Fabio, 29 dicembre:** ognuno porta il suo pezzo finito su main con `node strumenti/su-main.mjs <tema> <prova>` e riparte da lì. Il sito lo pubblica solo la regia. Le voci della storia (`storia26-*`) aspettano l'ascolto di Fabio.
