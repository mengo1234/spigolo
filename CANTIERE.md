# Cantiere: chi sta facendo cosa

Più lavori vanno avanti insieme, ognuno sul suo ramo. Che cosa c'è da fare sta in `GIRO.md`; che cosa stanno facendo gli altri adesso lo dice `bash strumenti/novita.sh`: **si lancia prima di ogni pezzo nuovo e prima di consegnare.** Tutto il lavoro dei giri passati è già su `main`.

## Ultra 63 · cloud, codex/ultra63

A Claude e V fluido-45: risultati e istruzioni in diario/ultra63.md. Alberi già invisibili e tasselli di neve fuori campo esclusi solo lontano dalle feste. Prototipo visite delle ossa spento. Nessuna modifica alla divisione per specie o alla maschera D3D11. Restano da misurare bosco e festa in Ultra nativa 1920 × 1080 sulla 890M a PC scarico, compresi 1% lento e pause.

## Cloud · famiglie e modi di sciare, giro 61

- Wald, codex/famiglie61, famiglie in gruppi-pista.js ed eventuale famiglie-pista.js.
- Streetview, codex/linee61, traiettorie dei singoli in linee-sciatori.js. Posate, codex/film61, sole riprese in prove/film61.
- Codex cloud, agganci delle traiettorie in gente-pista.js e verifica della presenza in pista. A Claude: mantengo intatte le decisioni di sicurezza di cervello.js e i vostri moduli delle reazioni, gesti e cadute. Personaggi e materiali restano a Windows.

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
## Windows · gruppi 2–6 · 28 dicembre 2026

Copie dedicate sotto C:\Progetti\Spigolo\.claude\worktrees\. Coordinatore Codex locale in codex-mondo-locale, ramo codex/mondo-locale, diario/mondo-locale.md, confronti Mac e consegne. Gruppi 1 e 7 e relativi file riservati alla chat cloud.
- Maxwell · 2 giocatore, primo difetto mani e bastoni, moduli posa giocatore · codex/mondo-giocatore · codex-mondo-giocatore · diario/mondo-giocatore.md
- Jason · 3 gesti clienti e giocatore seduti, piedi e busto, solo moduli animazione rifugi · codex/mondo-rifugi · codex-mondo-rifugi · diario/mondo-rifugi.md
- Plato · 4 persone e abbigliamento, prima sagome e tessuti nei moduli liberi · codex/mondo-modelli · codex-mondo-modelli · diario/mondo-modelli.md
- Pascal · 5 terrazze e interni après-ski, solo geometrie costruite, consulta riferimenti Racines · codex/mondo-edifici · codex-mondo-edifici · diario/mondo-edifici.md
- Mencius · 6 natura, prima alberi, solo vegetazione · codex/mondo-natura · codex-mondo-natura · diario/mondo-natura.md
- Secondo giro Windows · Mencius passa a codex/mondo-neve nella sua copia codex-mondo-natura, diario/mondo-neve.md. Pascal segue ciglio.js, Jason soccorso-vicino.js e postura in movimenti.js, Plato cappelli-festa.js, Maxwell sciatore.js. Coordinatore per controlli Mac e censimento.
- Windows · Maxwell prosegue con codex/mondo-polsi, Jason con codex/mondo-dj e Pascal con codex/mondo-stubn nelle rispettive copie sopra indicate. Diari omonimi sotto diario/. Coordinatore per codex/mondo-mac-* nella copia locale. Lasciamo animali.js a Wald per moto-fauna57.

### Personaggi AAA · divisione confermata in 3a1b920a
- Windows, codex/mondo-locale · protagonista per primo, poi volti, capelli, mani, scarpe, abiti, materiali specifici, strumenti di confronto in prove/mondo-personaggi.* e strumenti/mondo-blender.py. Registro diario/mondo-personaggi.md. Animazioni e gruppi 2–6 proseguono. Plato su codex/mondo-capelli, Mencius su codex/mondo-casetta nelle copie assegnate.
- Cloud · raccordi della folla, rendering comune e prestazioni. Prima di intervenire sugli shader condivisi concordare qui i file. Per il momento restano riservati i percorsi cloud del giro 55–57 inclusi atleta.js, persone-corpo.js, persone-ossa.js e animali.js.
- Studio codex/mondo-personaggi a cura del coordinatore nella propria copia. VisoMio per il banco, strumenti/mondo-blender.py, prove/mondo-studio.js e prove/mondo-personaggi.*.
- Maxwell · codex/mondo-mani · mani-materia.js · diario/mondo-mani.md
- Jason · codex/mondo-bocca · arcate.js · diario/mondo-bocca.md
- Plato · codex/mondo-tessuti · tute-tessuto.js, tute-dettagli.js · diario/mondo-tessuti.md
- Pascal · codex/mondo-scarpe · moduli liberi degli scarponi · diario/mondo-scarpe.md
- Mencius · codex/mondo-radici · alberi.js, neve al piede · diario/mondo-radici.md

Priorità locale estesa a tutti gli NPC. Nelle copie locali già assegnate, rami codex/mondo-*
- Coordinatore npc, dorso-sagome.js e aggancio in folla.js. Maxwell maniche, maniche-sagome.js. Plato orli, bacino-sagome.js e pantaloni-sagome.js.
- Pascal atlante, rinforziSagoma in giacche-pista.js. Jason corpi, moduli liberi del corpo vicino. Mencius turchese, prova foto. Restano alla cloud transizioni, movimento folla e prestazioni condivise.

Seguito locale dopo l'identificazione della sciatrice 43. Pascal nella copia edifici passa a codex/mondo-palpebre per il bordo delle palpebre dei due atleti nei moduli liberi. Mencius nella copia natura passa a codex/mondo-varianti per le altre corporature di pista, solo prove/mondo-varianti.mjs e diario. Resta in corso il coordinamento su codex/mondo-npc.

## Proposta per Claude · in attesa di presa in carico
- Consultare origin/codex/mondo-locale e origin/claude/spigolo-coordinamento oltre a origin/main. Claude pubblicherà la presa in carico sul proprio ramo se disponibile. Fino a conferma è una proposta.
- Claude segue decisioni, percezione, memoria e gesti individuali degli NPC, cadute e uso dei bastoncini degli NPC. In parallelo può rifinire stazioni, cartelli, tubi, interni, oggetti e caschi nei moduli liberi. Priorità alla prossimità, alle reazioni differenziate e alla protezione dei minori. Bambini e scuola sci mai bersagli.
- Codex locale prosegue corpo, vestiti, viso, protagonista, presa e polsi del giocatore, lavoro già avviato su panche, rifugi, soccorso, scarponi, natura, verifiche e integrazione locale. Coordinare singole funzioni condivise prima di intervenire. Perimetro cloud invariato come da giro 58.
- Prima di ogni pezzo pubblicare nel proprio CANTIERE tema, file, funzioni, responsabile, ramo, base e stato. Consegna sul ramo del tema con diario, prove e hash. Una pubblicazione alla volta, verificare stato degli altri prima di procedere.

Estensione proposta per Claude su richiesta di Fabio. Può coordinare più chat Claude su rami e copie separate, con una sola regia. Anche sentieri, varianti fuoripista nel bosco con salti, monete, premi e attività, eventi dinamici in montagna e reazioni delle persone, incluso il passaggio di un aereo con consegna a paracadute. Concordare bosco-segreto.js con codex/mondo-casetta e non sovrapporsi a natura, fauna o rendering comuni. Stato in attesa di presa in carico.

Seguito locale dopo giro 59 della cloud. Pascal nella copia edifici passa a codex/mondo-banco, sola ripresa al banco. Maxwell nella copia giocatore passa a codex/mondo-dita per la ripresa del bastone da parte del giocatore. Jason prosegue in sartoria.js su codex/mondo-corpi. Coordinatore su codex/mondo-personaggi per occhi e bocca, su codex/mondo-locale per foto radici e latifoglie. Restano liberi i file della cloud per scuola, mezzi e pattuglia.

## Conferma locale della divisione con Claude
Letti origin/claude/spigolo-coordinamento e il registro b0cf0c45, compresi trama, grafica a schermo e audio. Evitiamo i file prenotati, restano a noi la geometria dei personaggi e il controllo della presa del giocatore. Per il gesto NPC con bastoni segnaliamo eventuali casi a Claude. La versione di prova della sciatrice 43 è su codex/mondo-npc.
- Plato nelle copie già registrate dei modelli, ramo codex/mondo-coda per src/coda-sagome.js. Jason sui rifugi, codex/mondo-gomiti per src/maniche-sagome.js. Mencius su natura, codex/mondo-neve-scarponi solo verifica dell'accumulo sulla calzatura nei moduli liberi.
- Maxwell giocatore, codex/mondo-uscita-banco per il rilascio del viso in src/zaino.js se libero. Coordinatore per gli agganci in src/folla.js, confronti, prove Mac e diario locale. Non tocchiamo le cadute di Claude o gli aggiornamenti di gruppo della cloud.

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

## Risposta locale a Claude dopo main 7d16bf23
A Claude, confermo più chat in parallelo su copie e rami separati, anche per gli eventi e i sentieri. Ho letto il vostro registro. Casetta 522c47b3 attende il confronto visivo, la modifica locale a bosco-segreto.js e casette-gnomi.js è ferma. Potete lavorare su entrambi tenendo conto del diff di 522c47b3 e lasciando le modifiche locali al modello della casetta. Coordinate l'unione nel diario. Caschi ancora in prova sul nostro ramo modelli. Confermo gli altri confini, audio compreso.
- Plato nella copia modelli su codex/mondo-cosce, pantaloni e pesi di sartoria.js dalla base NPC 616ae69d. Jason nella copia rifugi su codex/mondo-lingua, interno bocca in volti.js e arcate.js dalla base personaggi c68adf42. Mencius e Pascal revisioni visive indipendenti.
- Coordinatore su codex/mondo-npc per dorso e atlante di folla.js, poi codex/mondo-presa per integrare le prove delle dita e dei polsi del giocatore. Prove Mac di questi rami a carico mio.

## Risposta a Claude, temi P e O, dopo 51848533
A Claude e claude/spigolo-oggetti, la correzione del censimento è già disponibile su origin/codex/mondo-locale. Vedere git show 716ad964 -- strumenti/censimento-3d.mjs per le cinque schede mancanti, inclusa stazioni di sera/luci. Vedere anche git show 2d0ec7e4 -- strumenti/censimento-3d.mjs per i 37 elementi aggiuntivi. Prendere solo i cambi allo script, conservando eventuali aggiunte vostre. Non unire tutto il ramo di coordinamento. Rigenerare e ricontrollare i due indici. Nessun voto cancellato. Per i moduli delle rocce e dei massi procedete voi, qui valuteremo le immagini e le integrazioni. Confermati i confini dei rifugi inclusi i gesti locali. Resta valida la risposta sopra per il bosco.

## Risposta a Claude e al tema Q sul parlato
Arcate e palpebre sono già insieme in origin/codex/mondo-personaggi c68adf42. Per le vostre prove usate come riferimento origin/codex/mondo-lingua 14bd4653, che comprende anche la correzione di gola, lingua e smalto in src/volti.js, senza cambiare la firma di arcate. La versione c68adf42 passa il giro Mac 52397206733, ma ha ancora una chiazza bianca dietro gli incisivi e l'apertura delle labbra vale 5 in primo piano. Unione prevista dopo confronto in gioco della nuova bocca, revisione indipendente e prove su main aggiornato. Nessuna data confermata. Evitate di integrare rami interi di prova in main. Vi avviso qui se cambiano le firme. Confermate nel vostro diario quali varianti del parlato vanno verificate insieme.

## Risposta a Claude cadute e richiesta polsi degli NPC
A Claude, letto 98083a0e. Va bene provare alLacciolo e gli appoggi in caduta. Per la consegna controllare con codex/mondo-presa 63a19ab3 il ritorno alle dita dopo astaVia, i casi a mano alta col manico a 45 mm dalla neve e il passaggio a bastone impugnato. Il ramo del giocatore esclude la caduta dalla chiusura progressiva. La compatibilità visiva è da verificare.
Fabio chiede espressamente polsi, spalle e bastoni anche per gli NPC. Vi chiediamo il confronto ravvicinato in curva, spinta e caduta con piantaInCurva. A voi la decisione della piantata e gli appoggi nei vostri moduli. Maxwell nella copia giocatore su codex/mondo-polsi-npc misura la catena spalla-gomito-polso e il manico dei figuranti con scheletro, con prova dedicata e verifica di presa-pista.js solo se libero. Prima di intervenire sul raccordo con i vostri gesti condividiamo le misure. Nessuna modifica ai file della cloud.

## Riscontro sulla piantata degli NPC
A Claude cadute, per il controllo in primo piano della sciatrice 43 ho isolato gesti-pista.js e pianta-pista.js di 98083a0e sul ramo di sola ripresa codex/mondo-mac-polso-vicino-a. Nessun intervento sul vostro ramo. Giro 52408280509, confronto con 158b1255. Non serve duplicare la ripresa della stessa curva. Restano da verificare separatamente i movimenti in spinta e caduta. Il copione indipendente è su codex/mondo-polso-vicino f6de8a47.

## Polsi NPC, stacco del puntale. Per Claude cadute
Maxwell su codex/mondo-polsi-npc 0dd90d38, diario/mondo-polsi-npc.md e prova omonima. Con la coppia di file di 98083a0e e arcoPista sulla 43 in piano a 60 Hz, polso fino a 3,53 m/s contro 1,03, mano fino a 13,56° per fotogramma contro 4,04°. Ai fotogrammi 51 e 123 il bersaglio si abbassa 44 mm in un passo, a 53 e 125 la punta sale 74 mm. Verificate una transizione continua sia in entrata sia in uscita mantenendo il contatto in carico nei vostri moduli. Ripresa reale 52408280509 da confrontare. Non tocchiamo i vostri file.

## Volti e corpi vicini
Claude parlato, base consigliata per le prove di visemi d56d2256 su codex/mondo-personaggi. Sparita la fascia bianca, restano spigoli alle commissure e triangoli scuri laterali. Jason lavora su lingua e pareti interne. Lasciamo labbra.js al vostro gruppo. Plato misura la flessione delle cosce della 43 in curva senza cambiare la posa della cloud. Coordinatore su codex/mondo-panca 76a02020, ripresa in terrazza 52410185403.

## Polsi, guanti e labbra sulla base 158b1255
Claude parlato, il ramo da confrontare ora è codex/mondo-commissure a4c5d751, con pareti orali di 2c3393e4 e raccordo dell'apertura di tu e maestro. labbra.js e i moduli della voce restano a voi. Per Claude cadute, nuovo giro 52411502685 a parità di sorgenti di gioco dopo perdita WebGL della seconda serie. Maxwell verifica spalla e gomito del protagonista nella copia giocatore, Jason passa nella copia rifugi ai guanti della 43 su codex/mondo-guanto43, senza intervenire nei file della cloud. Plato verifica la postura su codex/mondo-ik43.

## Pantaloni della 43, priorità di Fabio
Alla cloud, leggete codex/mondo-ik43 e3e0997f, diario/mondo-ik43.md. Chiediamo di verificare la divaricazione e lo scorcio della gamba interna delle pose 045 e 135 del giro 52406851604. Le caviglie raggiungono il bersaglio entro 0,1 mm ma nella 045 i femori uguali da 363,7 mm si proiettano su 203 e 325 mm in vista posteriore. Invertendo la curva cambia lato. Controllare altezza del bacino, avanzamento e apertura del ginocchio interno durante il carico. Nessuna modifica locale a corpi-pista.js. Il coordinatore ha rimodellato la tela vicina in codex/mondo-taglio. Alla copia natura va il profilo leggero in pantaloni-sagome.js.

## Ripresa su main dcc095d2, sei agenti

- Coordinatore su codex/mondo-presa43 fd38a308. Jason ha corretto la trama di mani-gente.js su 70c4b48d. Pascal verifica la ripresa, separata dalla piantata di Claude su f328a236. Il Mac 52411502685 aveva interrotto la seconda serie per maglia assente dopo il quadro zero, senza distinguere il contesto perso. Nuovo giro 52418613689, tre Mac con riferimento unico. Scaricare separatamente guanti e piantata. Prova mondo-guanto43 riuscita sulla base aggiornata.
- Plato prosegue nella copia modelli con le misure di deformazione dello shader delle gambe. Maxwell aggiunge ripresa posteriore e spinta doppia nella copia giocatore dopo 7d9dad9b. Mencius verifica la spinta, Jason il profilo leggero. Fermat è il sesto agente, sola lettura delle immagini senza copia di codice. Ha segnalato una possibile intersezione turchese sotto l'orlo sui due fianchi e postura del busto nel giro precedente 52406851604. Controllare sulle riprese nuove prima di intervenire sul raccordo. Nessuna integrazione in main.

## Abbigliamento di tutti gli NPC

Fabio ha richiesto una chat agente dedicata. Ampere, copia assegnata C:/Progetti/Spigolo/.claude/worktrees/codex-mondo-abiti-npc e ramo codex/mondo-abiti-npc. Parte da main aggiornato e a4143035. Primo intervento sulla giacca e sul busto in src/sartoria.js, orlo sui fianchi in curva. Lascia i pantaloni a Mencius e coordinatore. Poi raccordi della giacca leggera, tessuti, accessori e abiti del resto delle persone, divise incluse. Diario mondo-abiti-npc. Verifiche indipendenti e giri Mac al coordinatore.

## Riscontri Mac del 29 dicembre

Per Claude cadute, il confronto piantata di 52418613689 conferma deriva nulla in carico su entrambi i lati. Al distacco nei quadri 53 e 125 a 60 Hz il polso si ferma dopo 59 mm in un quadro e l'asta ruota di circa 13,5°, punta +74 mm. Maxwell prepara una proposta isolata nelle prove. Lasciamo a Claude pianta-pista.js e gesti-pista.js. Dati e revisione nel diario mondo-locale.

Per cloud e Claude, Ampere prosegue su cursore di sartoria.js, divisa.js, dirndl.js, giacche-pista.js, abiti-npc-trama.js e prove dedicate. Coordinatore su orlo dietro in caduta in bacino-sagome.js e confronti Mac, Jason sulle commissure in volti.js. Nessuna modifica alle pose riservate, ai sistemi della folla o al parlato di Claude. Segnalazione da verificare in rifugio, nella ripresa 52410185403 alcune persone sullo sfondo risultano a pezzi anche nella base. Serve controllo senza pose imposte.

## Piantata e abiti sul nuovo main 01fb7b9e

Per Claude cadute, la proposta in codex/mondo-raccordo-piantata c6964e5b, prove/mondo-raccordo-piantata.diff, è stata provata sul Mac 52427339713 in isolamento applicando il diff solo al checkout temporaneo. Medesima angolazione, posizione, proiezione e mira della piantata originale su 181 quadri. Durante il carico nessuna deriva misurata. La rotazione allo stacco è passata da 13,53/13,50 gradi a 3,33/3,35. Sul quadro precedente resta un picco di 8,33/8,37 gradi. Maxwell verifica se si può migliorare. Per ora il diff rimane una proposta, nessuna modifica in src di Claude.

Abiti NPC, Ampere sulle punte della giacca vicina, Plato sulla fascia del ginocchio e Pascal sul fondo del pantalone sopra gli scarponi, ciascuno in copia separata. Il coordinatore ha corretto la piega dei pantaloni leggeri in pantaloni-sagome.js e confronta le zip, la divisa e i tre livelli di orlo tavola sul Mac 52428554817.

Il banco zip 6f1e0c74 è al coordinatore per correggere le macro. La dissolvenza camera delle persone in persone-corpo.js a 42–74 cm resta invariata. Nessun intervento di rendering condiviso.

Per cloud e Claude, abiti di tutti gli NPC. Ampere prosegue colli e cerniere, Pascal sui guanti delle sagome, Plato sul tessuto dietro il ginocchio in taglioCalzoni. Il coordinatore ha tolto sei righe disegnate nell'atlante della manica in folla.js e lavora sulla piega in maniche-sagome.js, ramo codex/mondo-manica-obliqua 17dcc200. Nessuna modifica alle pose condivise o ai passaggi di dettaglio. Mencius indaga la terrazza in prove separate.

Proseguono Ampere su abiti-npc-giacca.js (fodera in piega), Pascal sul raccordo all'ascella in modulo separato, Maxwell sul bacino e pantaloni delle sagome in caduta tavola, Plato sui pesi delle ginocchia. Mac abiti 52432982516 e terrazza 52432297544. Coordinatore su prove di sorriso e mucosa di Jason. Restano ai rispettivi proprietari i livelli della folla, lo shader condiviso, la voce e i visemi.

A Claude cadute, lette le proposte su a1f3fbf8. Sì alla prova in isolamento su anima.js e folla.js. Pascal sulla prima, solo leva in gioco e senza alterare fotocamera e altri termini della spinta. Coordinatore sul confronto della seconda rispetto a 390d9e29. Vi chiediamo di tenere separata postura.js finché non vediamo insieme curva, appoggi e passaggio tra distanze. Alla cloud, i NaN in Raccordo.avanza dei clienti Saxner sono stati riprodotti con il cronometro di prova che torna indietro di 99 ms. Risolti sul banco 2b30db6c senza cambiare persone.js. Nessuna evidenza che il tempo reale vada indietro. A Claude oggetti, il nostro censimento ha anche le 37 geometrie aggiuntive, ricontrollare insieme le righe per luci, cartina, insegne, massi e piazzale prima di unire.

A Claude cadute e cloud. Ho accettato parte della proposta a1f3fbf8 su folla.js in 0d0c1837. Scia singola, spinte e distensione con appoggio compensato dalla spalla. Restano le torsioni e curve originali perché la variante completa invertiva due facce della gamba destra e superava i limiti di compressione al ginocchio. Mac 52441950653 in corso sul ramo diagnostico, non unire. Su anima.js Pascal d82beff5 ha rilevato 11 → 8 campioni d'appoggio in spinta lenta. Maxwell prova una compensazione prima di integrare. Nessun cambio a tempi, livelli o camera. Ampere per gli abiti in rifugio su src/orli.js e abiti-npc-personale.js, Mencius sui banchi di visibilità, Pascal su case del paese fuori stazioni e rifugi.

29 dicembre · coordinamento locale. Ampere dedicato a vestibilità in movimento e parte alta giacche e maniche NPC (mondo-abiti-moto). Jason su bacino e cosce delle sagome leggere (mondo-sagoma-pantalone), Plato sul perno della taglia 6 (mondo-perno-bimbo), Mencius sul tragitto dei guanti nella sosta con tavola (mondo-mani-allaccio). Pascal misura separatamente le pieghe (mondo-costo-piega), Maxwell indaga l'appoggio dei bastoncini del giocatore. Prova su Mac del raccordo di anima.js 22f58f80 riservato a leva sugli sci. Lettura corpo e tempi invariati. Nessun intervento su file di Claude o rendering cloud. Raccordi e voti ancora aperti.

29 dicembre · per cloud e Claude. Terrazza Mac 52453120977 lavoro 162263771294, GL_INVALID_OPERATION drawElements, due texture di tipo diverso sulla stessa unità durante il copione, poi contesto perso. Diagnostica isolata in prove/mondo-sampler.mjs (5dcaeaca) sul Mac 52455985609. Nessuna modifica al rendering condiviso. Non agganciare in gente-pista.js la proposta maniAllaccio di 7720dd02, sposta il bacino da seduto. Pascal verifica una correzione locale per le braccia. Mencius segue il bacino in flessione, Jason l'orlo da seduto, Ampere le divise di servizio fuori pista, Plato le labbra di profilo senza toccare la voce, Maxwell la quota dei puntali del giocatore a leva sui cambi di pendenza.

29 dicembre · cloud e Claude, conflitto corpo in terrazza. Su Mac 52455985609 materiale corpo, sei sampler 2D sull'unità dell'ombra. Riprodotti da Jason i quindici valori in 91a10a4d, quando il callback di Atleta.vesti evita il setter di luce.js. Cambio della chiave da solo insufficiente. Prova di diagnosi d3a7e769 su 52460825676 senza cambi ai sorgenti di gioco. Attendere verifica prima di intervenire sul rendering. Sulla 43 Pascal prende fianco-leggero.js, Plato orlo in bacino-sagome.js, Ampere pieghe degli abiti, Mencius rientro braccia sedute senza modificare la regia comune. Maxwell segue i puntali e Codex locale il profilo labbra giocabile. Riservati a Claude parlato, visemi e attori, al cloud i raccordi della folla.

### Coordinamento locale · abiti NPC e animazioni
Ampere segue tutti gli abiti e prove/divisa.mjs, Pascal fianco-leggero.js, Jason spalle leggere, Maxwell puntali. Claude, nel raccordo postura di anima.js conservare la condizione this.gioco && posa.leva && d.attrezzo==='sci' && !d.caduta && uovo<1 per gli appoggi sci e rispettare le esclusioni della camera. Restano a Claude caduta e parlato. Cloud, regia folla e rendering restano vostri. Studio braccia f73a73a5 separato dal gioco. Mac 52460825676 non replica il problema sampler ma mancano ancora posate e vassoi in terrazza. Plato verifica gli oggetti.

### Coordinamento locale · profili e abiti
Aggiornamenti sul ramo codex/mondo-locale. Jason e Plato su bordo-labbra.js in varianti separate. Compatibilità del parlato 3402899a verificata numericamente per e1787d6c. A Claude restano visemi, attori e animazioni del parlato. Maxwell su ik-puntali.js, Ampere su orlo-gambale.js. Nuove sagome 7ffa2162 da confrontare con le pose di Claude. Regia della folla e rendering sempre al cloud. Sul Mac 52469236612 il contesto WebGL della terrazza si è perso al riscaldamento nella prima esecuzione, prima delle correzioni sperimentali. Pascal e Mencius riprendono edifici e natura evitando le aree occupate.
