# Claude · audio (tema H)

Ramo `claude/spigolo-audio`, base 091a19df. Quello che segue è **misurato**: in Node e, dove scritto, nella registrazione vera dei Mac. Nessuno ha ancora ascoltato questi suoni: i voti a orecchio li dà Fabio.

## Da ascoltare
`prove/ascolto-audio/index.html` (si apre con un doppio clic): quattro confronti prima/dopo della discesa e dieci voci: nove attuali e nuove affiancate, più Bomba in tre timbri.

## Censimento
Voto: solo sulla parte misurabile, 1-10. «Orecchio» è ciò che i numeri non dicono.
Uscita = livello medio / picco in dB dopo il compressore simulato. Ripetizione: 1 = lo stesso suono ritorna identico, 0 = mai.

| Suono | Quando | Come è prodotto | Difetto | Prima | Dopo | Voto prima → dopo | Orecchio |
|---|---|---|---|---|---|---|---|
| Vento | sempre, cresce con la velocità | rumore filtrato | giro di 3 s che ritorna uguale, tutto al centro | -19,8/-6,5, ripetizione 0,97, larghezza 0 | -20,0/-5,1, 0,03, 0,61 | 3 → 8 | se le raffiche sembrano vere |
| Neve battuta | sci piatti | rumore filtrato | giro uguale, sepolta dal vento: 1% dell'energia sopra 2,5 kHz | -25,5/-12,1, 0,96 | -28,2/-11,8, 0,02, 41% sopra 2,5 kHz | 3 → 8 | se è troppo frizzante |
| Lamina | curva condotta | rumore filtrato | giro uguale, il carico non contava | -23,1/-9,5, 0,88 | -24,3/-7,7, 0,03, cresce col carico | 4 → 8 | se si sente il peso |
| Raschio | sterzata, frenata | granelli a caso | 20 scatti secchi in 22 s, grana che ritorna 0,73, attacco 70 ms | -24,9/-5,0 | -25,1/-7,1, 0 scatti, 0,12, attacco 40 ms | 4 → 8 | se gratta o frigge |
| Fresca | fuoripista | rumore basso | giro uguale 0,74 | -22,0/-7,3 | -23,0/-9,6, 0,03 | 5 → 7 | quasi mono, è voluto |
| Ghiaccio | lastre | granelli + 3 schiocchi incisi | 34 scatti | -23,9/-4,4 | -24,3/-6,2, 0 scatti | 5 → 8 | |
| Tavola | snowboard | rumore + cassa | giro uguale 0,85 | -24,9/-11,1 | -27,0/-10,6, 0,03 | 4 → 8 | più bassa di 2 dB |
| Discesa di 42 s | tutto insieme | | picco vicino al limite, 8 scatti | -22,7/-1,7 | -24,2/-2,9, 0 scatti | | |
| Stacco | salto | inciso | identico ogni volta 1,00 | -31,6/-10,7 | mai uguale: -0,03 | 5 → 7 | |
| Caduta | botta | inciso + note | quasi identica 0,92 | -22,7/-6,6 | 0,22 | 5 → 7 | |
| Ruggito dello yeti | caccia | corde rotte + gola + valle | prima identico 0,95 e da sintetizzatore | -25,0/-3,5, dura 1,0 s | -18,5/-2,8, dura 3,4 s con l’eco | 4 → 7 | se fa paura |
| Atterraggio | salto | inciso + note | dava il picco della discesa | -21,3/-2,1 | -25,6/-5,7 | 6 → 7 | |
| Pedana, gettone, premio, segreto | giochi | note | uguali apposta | -28…-30 | non toccati | 6 | se stancano |
| Ululato, ringhio | notte | onde + eco | ululato simile 0,68 | -20,7 / -19,4 | non toccati | 6 | |
| Urti, rami | ostacoli | note + rumore | rami deboli: -39 | -20…-39 | non toccati | 6 | |
| Voci incise | ovunque | Supertonic 3, 4890 battute, 153 minuti | sotto | | non toccate | 6 | naturalezza |
| Motoslitta | guida | scoppi irregolari, scarico, meccanica | era un dente di sega filtrato | -24,1/-9,3 | -18,8/-7,5 | 4 → 7 | motore o sega elettrica |
| Gatto delle nevi | guida | come sopra, sei cilindri | come sopra | -20,9/-7,7 | -17,3/-7,0 | 4 → 7 | se pesa |
| Elicottero | ricercato | pale + rumore | dente di sega a 26 Hz | -18,6/-8,0 | -19,7/-4,8 | 4 → 7 | |
| Sparo vicino | armi | rumore + petto + sette ritorni | 12 campioni saturi, copia quasi identica 0,97 | -28,7/+1,4 | -30,6/-1,8, 0,68, coda 2,4 s | 4 → 7 | se è troppo più basso |
| Sparo a 220 m | armi | come sopra | eco assente: finiva in 0,25 s | -46,7/-19,2 | -44,3/-20,0, coda 2,3 s | 3 → 7 | |
| Esplosione | granate | come sopra | uguale 0,99 | -25,7/-0,4 | -27,6/-3,0, 0,87 | 5 → 7 | |
| Aereo | evento | elica + riflesso sulla neve + aria | ripiego a due note, quasi muto | -36,5/-17,6 | -20,0/-6,8 | 3 → 7 | se copre troppo |
| Eventi, ronzio dei pali | montagna, storia | nuovi | non esistevano | | -32,0/-2,3 · -21,4/-4,1 | 7 | |
| Musica dei rifugi | festa | sei brani incisi | tutti fra -20,8 e -20,6 LUFS, dinamica 1,0-1,4: pari ma piatta. Ogni brano è un giro di 29 s suonato due volte | non toccata | | 5 | se stanca |
| Animali | bosco | onde | non misurati | | | | |

### Voci, 4890 battute misurate una per una (`strumenti/misura-voci.mjs`)
- A posto: nessuna satura, livello fra -21,9 e -17,2 dB, silenzio in testa 40 ms di mediana.
- **Difetto principale: l'emozione non cambia il volume.** Il 90% sta in 1,6 dB. «Valanga! Dritto, non frenare!» è a -19,7 dB, come una battuta tranquilla: il montaggio pareggia tutto.
- **Dieci timbri per tutto il cast.** M2 fa 18 ruoli, F3 14, M5 11. Il colore aggiunto in gioco li distingue solo in parte.
- Da ritoccare: 16 partono con più di 120 ms di vuoto («Frena!» compreso), 56 corrono oltre 19 lettere al secondo, 10 sono lentissime, 2 hanno un buco sopra 0,6 s.

## Che cosa è cambiato
- `src/strati-discesa.js` (nuovo): ogni strato pesca pezzi a caso da una traccia di sei secondi e li sfuma. Volume, timbro e fittezza seguono velocità, spigolo, carico, sbandata, fresca, ghiaccio, tavola. La trama della pista segue i metri percorsi.
- `src/chi-parla.js` (nuovo): musica, vento e neve si abbassano finché parla almeno una bocca. Prima un passante interrotto poteva rialzarle mentre parlava il maestro, e vento e neve non si abbassavano mai (ora -5 dB).
- `voce.js`: una frase con una sola registrazione non riparte entro 6 secondi. `voci-vicine.js`: un muro in mezzo la rende più bassa e scura; un tronco no, sotto i 6 metri mai.
- `src/scoppi.js` (nuovo): file di scoppi per motori, elica e pale. Le tracce si preparano una per volta appena parte l'audio. `guida-suoni.js` non era assegnato e non è nell'elenco del tema N (mezzi): riscritto con la stessa interfaccia.
- `armi-suoni.js`: ogni sparo varia e i versanti rispondono con sette ritorni sempre più scuri. Il ritardo fisso `valle()` non c'è più.
- `src/ruggito.js` (nuovo). `src/montagna-suoni.js` (nuovo): ascolta `motore`, `aereo`, `paracadute`, `pacco`, `marmotta`, `fiaccolata`, `vassoio`, `ronzio`. Lo accende `voci-eventi.js`: `main.js` non cambia.
- `regia.js`: Bomba ha il suo interprete anche fuori scena. `prove/voci.mjs` salta le missioni con `capitolo`.
- `effetti-neve.js` non era assegnato a nessuno: una riga, l'altezza dello stacco.

## Costo e ritardo (Node, PC di Fabio, con più prove insieme)
- `scia()`: da circa 10 a 20-40 µs per fotogramma. Nodi fissi 32 → 40, più 2-7 sorgenti brevi al secondo.
- Avvio del suono: da circa 18 a 55-75 ms, una volta sola, al primo tocco. Su telefono non è misurato.
- Attacco della sterzata: da 70 a 40 ms.

## Prove
- `node prove/audio-discesa.mjs [versione] [cartella wav]`: livelli, saturazione, scatti, ripetizioni, attacco. Con la versione vecchia misura senza limiti.
- `node prove/audio-mondo.mjs [versione] [cartella wav]`: motori, spari, yeti, aereo, eventi, ronzio, e l'arrivo dei fatti dal bus vero. Riuscita. Prima traccia di un motore: 3-14 ms sul PC, telefono non misurato.
- `node prove/regia-voci.mjs`, `node prove/voci.mjs`, `node prove/identita-voci.mjs`, `node prove/misure-neve.mjs`: riuscite.
- `prove/spigolo-audio.mjs prima|dopo`: per il Mac. Riuscita nel giro 52399600922 (prima main 7d16bf23, dopo ab834a5c). La parte `mondo` è riuscita nel giro 52404231254 (dopo 05263cb8), tabella sotto.

### Registrazione vera, giro 52399600922
| | Livello / picco | Scatti | Ripetizione | Larghezza |
|---|---|---|---|---|
| Partita di 20 s, prima | -34,1/-18 | 0 | 0,96 ogni 2,6 s | 0 |
| Partita di 20 s, dopo | -31,0/-4 | 0 | 0,04 | 0,18 |
| Discesa di 42 s in Chrome, prima | -23,4/-3,3 | 5 | 0,86 | 0,01 |
| Discesa di 42 s in Chrome, dopo | -24,9/-5,3 | 0 | 0,03 | 0,34 |

Il picco a -4 è una voce a 12,5 s (altezza mobile fra 120 e 290 Hz), assente nell’altra partita: sta 13-16 dB sopra il vento. A velocità bassa vento e neve stanno a -40/-33 dB medi. `scia()` 19 → 40 µs, avvio 40 → 62 ms sul Mac. Il giro è a ab834a5c, prima di motori, armi, yeti ed eventi.

### Suoni del mondo in Chrome, giro 52404231254 (dopo 05263cb8)
| Livello / picco | Prima | Dopo |
|---|---|---|
| Motoslitta | -26,5/-11,7 | -19,6/-8,2 |
| Gatto | -23,3/-8,9 | -18,3/-7,9 |
| Sparo vicino | -30,1/+1,2, 2 campioni saturi | -32,0/-3,1 |
| Sparo a 220 m | -47,1/-21,1 | -46,5/-23,4 |
| Yeti | -25,9/-5,0, 21 scatti | -19,0/-3,6, 1 scatto |
| Aereo | -37,8/-18,6, 406 scatti (ripiego) | -19,6/-7,7, 0 scatti |
| Eventi | assenti | -33,6/-4,7 |

Fotogramma più caro di tutta la sequenza: 4,9 → 6,8 ms. `scia()` in questo giro 21 → 101 µs (nel giro prima 40): da tenere d'occhio. Sono i suoni veri in un browser vero, ma non ancora durante una partita guidata.

## Costo di vento e neve
- Fra i due giri che davano 40 e 101 µs il codice di `scia()` era identico: la differenza è della macchina o della lunghezza della prova, non di una modifica.
- Il costo vero erano i comandi all'audio: 30 per fotogramma, anche per strati muti. Ora 13,5 a 60 Hz e 15 a 30 Hz. Si salta ciò che è muto o cambia meno di 0,1 dB, e si aggiorna una trentina di volte al secondo; una sterzata passa subito (ritardo 45 ms, come prima).
- In Node il tempo del solo codice resta circa 1,5 µs: il guadagno si può vedere solo in un browser. Giro Mac 52408636278: `scia()` 19 µs nella discesa registrata (nei due giri di prima 40 e 101 con lo stesso codice, quindi la macchina pesa molto).

## Musica che segue la partita (`src/colonna.js`)
- Cinque strati originali a 100 battiti sullo stesso orologio: aria (archi), cetra, polso (tamburi e bassi), tensione, corsa. Entrano sul battito. Due chiuse brevi per missione riuscita e persa.
- Tranquilli: musica per 70 s e silenzio per 80. Velocità: entra il polso. Stelle e yeti: tensione che sale con le stelle. Gara, percorso, sfida: corsa. Caduta: ovattata. Festa del rifugio: tace, e `battito()` non è toccato. Fuori partita o con la voce spenta: zitta.
- `node prove/colonna.mjs [cartella]`, partita finta di 82 s: calma -26,5 dB, veloce -25,1, una stella -24,4, quattro stelle -20,9, gara -22,1, caduta -29,7. Picco -3,6, niente saturazione. I 24 «scatti» sono attacchi di corde e tamburi: lo strato di archi ne ha zero. Circa 5 µs per fotogramma.
- Peso: 1,2 MB per formato, caricati solo quando servono. Volume dalla manopola «Musica» che c'è già.
- A orecchio restano da giudicare melodia, volume rispetto al vento e quanto stanca.

## Partita guidata
La parte `guidata` di `prove/spigolo-audio.mjs` sale su motoslitta e gatto coi tasti, spara, sveglia lo yeti e scia mentre passano i fatti di aereo ed eventi. L'aereo vero sta sul suo ramo: qui i suoi fatti sono mandati a mano sul bus. 
- Giro 52408636278: **prova sbagliata, non i suoni.** Partiva dal giro dimostrativo, dove il gioco non lascia guidare, sparare né svegliare lo yeti, e la musica tace apposta. Valgono solo aereo (52 fatti su 52 suonati, -20,0/-3,2) ed eventi (tutti suonati, -28,7/-2,7), senza saturazione né scatti.
- Ora parte con le levette, e ci sono anche una sciata e un inseguimento per la musica. 
- **Giro 52410179257, prima partita guidata vera (171 s).** Ha trovato un difetto che la sequenza preparata nascondeva: col gatto a tutto gas, un urto e la musica insieme si arrivava a fondo scala (+0,7 dB, 16 campioni, a 77,4 s). Rimedi: freno morbido all'uscita (`argine` in `suono.js`, sotto -3 dB non tocca niente), gatto -2 dB, musica -3 dB. Da riprovare nel giro 52416174245.
- Riusciti: sciata, gatto, due spari, inseguimento a cinque stelle, 48 fatti dell'aereo su 48, tutti gli eventi. Falliti nella prova, non nei suoni verificati: salita sulla slitta e risveglio dello yeti. Ora la prova dice perché.
- La musica segue la partita: aria e cetra sciando, tensione appena rubi il mezzo, tensione piena e spazzole con cinque stelle, poi si scioglie.

## Storia nuova: 447 battute da incidere (29/12)
- Elenco della trama: `diario/battute-da-incidere.json` sul ramo `claude/spigolo-trama` (visto a 3d2012e1), 39.244 lettere. Prima avevano la voce 149 battute su 324, ora 4 su 400: le altre le legge la voce del dispositivo.
- I dodici personaggi principali sono tutti in `strumenti/cast-timbri.json`; Bomba ne ha 89. Mancano quattro passanti (`p1`, `p2`, `p4`, `p5`), una battuta ciascuno.
- Due battute sono in tedesco. Gli umori (`serio`, `sornione`, `felice`, `triste`, `preoccupato`, `seccato`, `stupito`, `arrabbiato`) vanno tradotti in ritmo, pause e forza.
- **Non si incide ancora:** i testi possono cambiare. Si parte quando la regia ha unito il ramo della trama e Fabio ha ascoltato i timbri. `prove/voci.mjs` va rilanciata dopo l'unione.

## Voci di prova incise (28/12, dopo il sì di Fabio)
- Supertonic 3 dalla pagina ufficiale di Supertone, versione `3cadd1ee`, licenza Open RAIL-M, circa 401 MB. Dimensioni e impronte dei file grandi verificate. Pacchetto `supertonic` 1.3.1 in un ambiente separato.
- Tutto fuori dal repository, in `C:/Progetti/Spigolo-dati/supertonic-3`: `modello`, `ambiente` (229 MB), `ciak` (prese grezze).
- Rifare i campioni: `C:/Progetti/Spigolo-dati/supertonic-3/ambiente/Scripts/python.exe strumenti/incidi-campioni.py C:/Progetti/Spigolo-dati/supertonic-3/modello C:/Progetti/Spigolo-dati/supertonic-3/ciak [id ...]`.
- Nove battute rifatte con lo stesso timbro: cambiano pause, ritmo e forza. Bomba in tre timbri: M1, M2, M4.
- Misurato: nessun campione saturo. Prima le nove stavano fra -20,2 e -18,7 dB, ora fra -22,5 (Toni sottovoce) e -16,1 (Milo che urla). L'altezza mediana di Milo sale da 153 a 178 Hz, quella dello speaker da 175 a 216.
- Da giudicare a orecchio: pronuncia, naturalezza, stacchi fra i pezzi, accento di Bomba. Le code nuove sono corte (20-80 ms contro 80-140): sentire se la fine della parola è tagliata.
- **Nessuna voce del gioco è cambiata.** Si sostituisce solo dopo la scelta di Fabio.

## Voci: 27 timbri diversi, scelti (29/12)
- Giro 52404292771: parole capite, ma gli uomini si somigliavano fino a 0,89 (1 = stessa voce). Giro 52409626568: 800 timbri provati su cinque macchine, 549 buoni, scelti i 27 più lontani fra loro. Somiglianza massima misurata nelle prese con accento: **0,63**; fra i timbri di serie è 0,69.
- I timbri sono fissati in `strumenti/cast-timbri.json`: rifarli dà la stessa voce. Alternative di Bomba in `cast-alternative.json`.
- Whisper capisce 26 personaggi su 27 con errore sotto 0,09. Jonas era a 0,16: rifatto più lento, giro 52416072019.
- Scena di prova: «ronzio» della trama, 25 battute fra Bomba, Sepp e Thea (`strumenti/scena-prova.json`), con gli umori tradotti in ritmo, forza e pause (`UMORI` in `timbri.py`). Stesso giro.
- Giro 52416072019 finito: scena di 130 s nella pagina. Bomba quasi sempre capito; **l'accento altoatesino di Sepp e Thea è troppo forte nelle frasi lunghe** (Whisper sente «tu» per «giù», «cacca» per «giacca»). La misura sulle lettere (0-0,12) lo nasconde: contare le parole. Jonas, stesso accento, è ancora a 0,12.
- **Prossimi passi, solo quando Fabio riprende:** 1) alleggerire `altoatesino()` in `accenti.py` (tenere v per w e poche altre, leggere in italiano le parole con «gi», «chi», «gli») e rifare la scena; 2) leggere il giro Mac 52416174245 (freno dei picchi, slitta, yeti); 3) incidere le 447 battute dopo la sua scelta; 4) tiro, brace e mondo ovattato.
- **Storia incisa (giro 52418750081), su richiesta di Fabio senza aspettare l'ascolto:** 447 battute, 43 minuti, 51 pacchetti `storia26-*` per scena, 30 MB (ogg e m4a insieme). In 407 battute su 447 Whisper ritrova tutte le parole. Prove voci, regia-voci e identita-voci riuscite. Nessuno le ha ancora ascoltate, né sentite in partita.
- Da rifare per prime, se all'ascolto non convincono (numero in `strumenti/battute-storia.json`): 205, 345, 109, 369, 320, 72, 2. Altre segnalate (230, 48, 15, 440) sono quasi tutte numeri scritti in cifre o parole brevi saltate da Whisper.
- **Resta da fare:** A parlato: tempi della bocca per i pacchetti `storia26-*` con `allinea-parlato.mjs --nuove`, dopo l'unione dei rami. A regia: unire anche `claude/spigolo-trama`, senza il quale i testi nuovi non ci sono. Se la trama cambia un testo, quella battuta va reincisa. Le voci vecchie degli altri dialoghi non sono state cambiate: chi parla in entrambi ha per ora due timbri diversi.
- **Giro Mac 52416174245 letto (codice 44c5f408).** Freno dei picchi: zero campioni a fondo scala in 206 s; massimo -0,2 dB col gatto, solo 5 campioni sopra -1 dB (prima 16 a fondo scala). Slitta riuscita, 16 m/s; gatto, spari, inseguimento, aereo ed eventi riusciti. Unico errore lo yeti: rimasto a dormire. Nel gioco si sveglia solo se il giocatore è libero, e la prova lo provocava subito dopo l'inseguimento, spegnendo le stelle a metà. Quale condizione lo bloccasse non era scritto.
- **Corretto in `prove/spigolo-audio.mjs`, non nel gioco:** chiude davvero l'inseguimento, aspetta di essere libera, prova tre volte e, se fallisce, scrive tutte le condizioni. A regia: serve un nuovo giro Mac `audio` per confermare lo yeti; non l'ho lanciato.
- **Pagina per Fabio: `prove/ascolto-storia.html`** (4,1 MB, un file solo): scena di 133 s, due o tre battute a testa, 11 dubbie col numero. Si rifà con `strumenti/pagina-storia.py`. Niente incisioni finché non ha ascoltato.
- Da giudicare a orecchio: naturalezza, emozione, accenti rispettosi. **Nessuna voce del gioco è cambiata.**

## Agganci del parlato (messi)
`src/incisioni.js`, `src/regia.js` e `prove/voci.mjs`, da `strumenti/agganci-parlato.mjs` di 0bd2fde4. `prove/voci.mjs` ora accetta sia la bocca di oggi sia quella nuova: riuscita con tutte e due.
Dopo ogni incisione per il gioco: `node strumenti/allinea-parlato.mjs --nuove` (ramo parlato, da f25bd9ca in poi) rifà i tempi della bocca; `--controlla` dice cosa manca. Se cambia tutto il cast va lanciato senza opzioni, 10-20 minuti. I testi in `prove/testi-voce.json` devono essere tanti quanti i tagli di `src/battute-incise.json`, nello stesso ordine.

## Fischio, accendino, sbuffo (`src/fumo-suoni.js`)
- Cinque varianti ciascuno. Il calcolo gira in disparte (`fumo.worker.js`): in pagina costava fino a 90 ms la prima volta.
- **A sballo:** `const m = { che: 'accendino', x, y, z }; vivo.manda('fumo', m)`. Dopo, in `m`: `suonato`, `variante`, `dura` in secondi e, per l'accendino, `accesa` (dopo quanti secondi prende la fiamma: usatelo per accendere la luce) e `resta` (falso se si spegne). `variante` si può chiedere: fischio `chiama, corto, dolce, dita, distratto`; accendino `subito, secondo, terzo, metallo, vento`; sbuffo `lungo, calmo, corto, naso, anelli`. `dita` e `vento` escono solo se chieste. `forza` 0-1,3. Senza x si sente addosso.
- Mancano tiro, brace e mondo ovattato: aspetto momenti e durate nel vostro diario.
- Prova: `node prove/fumo-suoni.mjs [cartella]`.

## Per le altre chat
- A aereo: i vostri fatti sono tutti ascoltati, il ripiego tace da solo. Una cosa sola: `fiaccolata` `accesa` e `vassoio` `cade` suonano anche la vostra nota, perché non guardate `d.suonato`. Per me va bene la nota della lanterna; per il bicchiere proponete `else if (d.stato === 'cade') { if (!d.suonato) A.suono?.nota?.(1900, 0.12, 0.10) }`.
- A trama: il ronzio è pronto. Fatto: `vivo.manda('ronzio', { x, y, z, forza, vicino })`, forza e vicino da 0 a 1, almeno ogni mezzo secondo; i colpi li faccio io e si spegne da solo. In `imprese.js`:
  - `Ronda.passo`, al posto della riga `if (ultimo && r < 70 …)`: `if (ultimo && r < 70 && (this.colpo = (this.colpo ?? 0) - dt) <= 0) { this.colpo = 0.4; vivo.manda('ronzio', { x: p.x, y: d.y, z: p.z, forza: 1, vicino: 1 - r / 70 }) }`
  - `Ascolto.passo`: stesso fatto con `x: this.F.x, z: this.F.z, forza: this.sente ? 1 : 0, vicino: forza`, ogni 0,4 s, al posto dei colpi con le note.
  - `Leggero.passo`, al posto di `this.X.suona('scelta')`: `vivo.manda('ronzio', { x: d.x, y: d.y, z: d.z, forza: 1, vicino: 0.8 })`.
  - In testa: `import { vivo } from './vivo.js'`. La tinta di Bomba in `regia.js` la metto quando `BOMBA` è su main.
- A trama: nessun testo inciso, aspetto l'elenco fermo. Bomba oggi non ha una voce sua.
- A regia: `prove/spigolo-audio.mjs` è pronta per un nuovo giro Mac, prima = main 7d16bf23.

## Resta aperto
Scelta di Fabio sulle voci, animali, fatti del tema acqua. Ascolto in partita di tutto.

## Il paesaggio sonoro (29 dicembre, ramo `claude/spigolo-suono-vivo`)
**Yeti, chiuso.** Giro Mac 52458535733 su f66c228b: otto tappe riuscite, lo yeti si sveglia e insegue. Era la prova, non il gioco: `carabinieri.azzera()` non manda `ricercato {stelle: 0}` e gli incontri credevano ancora alle cinque stelle. Nel gioco vero l'arresto lo manda; chi usa `azzera()` da solo se lo ricordi.

**Dieci minuti di partita, com'era** (giro 52457435408, 15 tappe, 580 s). Misurato, non ascoltato da una persona:
- **La musica stava al contrario.** Andava a orologio: suonava da fermi in cresta e nella conca, coprendo tutto (-26 e -30 dB, suono quasi mono 0,03), e taceva in piena discesa.
- **Vuoti.** Bosco da fermi -47 dB, niente sopra 1000 Hz: solo un soffio. Interno del rifugio -42 dB, mono, come fuori: né porta, né gente, né stufa.
- **Nessun luogo riconoscibile:** cresta, bosco e conca avevano lo stesso vento.
- **Suoni secchi:** l'eco c'era solo per gli spari (finta, sempre uguale) e per le voci (fissa).
- **Voci in velocità:** il fondo scendeva di 5 dB, ma solo vento e neve; motori ed effetti no.
- **Sci:** neve piatta e lamina avevano quasi lo stesso timbro (2572 e 2508 Hz); neve bagnata e pista battuta non esistevano.

**Rifatto**
- `src/luoghi.js`: guarda chiome, rilievo e case attorno, una direzione per volta, e ne ricava fondo, segni (cince, picchio, corvo, gracchi, civetta di notte, rami, neve che cade, cane, campana all'ora del gioco), tronchi che passano accanto, stazioni, porta del rifugio.
- `src/eco.js`: quattro riflessi col ritardo della distanza vera, due versanti, una coda corta. All'aperto si stacca.
- `src/strati-discesa.js`: pista battuta che canta con la velocità, ghiaccio che stride, neve bagnata, fresca larga, respiro fra una curva e l'altra.
- `src/colonna.js`: la musica cresce con lo slancio della discesa, si scioglie da fermi, tace in cima e nel rifugio.
- `src/suono.js`: in volo e dopo una botta il fondo si ritira; quando qualcuno parla si scava tutto il mondo fra 1 e 4 kHz.
- `strumenti/incidi-luoghi.py` fa i suoni: tutti nostri, nessun download. 3,4 MB fra ogg e m4a; se ne carica solo quello che serve.
- Prove Node: `prove/suono-luoghi.mjs` (nuova), audio-discesa, colonna, audio-mondo e le cinque prove delle voci riuscite.

**In partita, com'è ora** (tre giri Mac con prima e dopo sulla stessa macchina: 52461018234, 52467346467 e 52472101104; l'ultimo è sul codice finale dfca05bc). Misurato:
- Cresta, bosco, conca, rifugio e notte riconosciuti giusti dal gioco. Cresta ferma da -29,5 a -33,7 dB, larghezza da 0,05 a 0,58; conca da -30,1 a -38,6; bosco da -45,5 a -36,3; dentro il rifugio, livello mediano da -45 a -30. In paese il fondo entra solo in parte (peso 0,45 vicino alla Stub'n): lì comanda la musica della terrazza.
- Musica: ferma in cresta e in conca tace, in discesa cresce.
- Voce del maestro a 19 m/s, fra 1 e 4 kHz: 19,0 dB sul fondo contro 13,1 (giro prima 17,4 contro 12,7).
- **Costo, filo principale:** `luoghi` ed eco 1,5 µs medi per fotogramma in Node, col contesto audio finto; sul Mac `scia` più `intorno` 0,17 ms contro 0,05, con un orologio che segna solo i decimi.
- **Costo, filo audio:** sul giro finale 45 ms di calcolo per secondo di suono senza eco e 63 con l'eco sempre piena, contro 92 della versione vecchia. **Non è una prova solida:** nei due giri prima, con l'eco a due canali e un'altra misura, il nuovo costava 70 ms in più (231 contro 161, 152 contro 82). Le macchine ballano: il peso su Ultra va misurato dalla chat delle prestazioni.
- Ultimo giro segnato rosso per un solo campione a fondo scala in «veloce» (1,13). Il freno finale taglia a 0,9: con ogni probabilità è la compressione della registrazione. Zero nel giro 52467346467.

**Da ascoltare:** `prove/ascolto-luoghi.html` (11,5 MB, un file solo): gioco «A occhi chiusi» e dodici confronti prima/dopo. Si rifà con `strumenti/pagina-luoghi.py CARTELLA_DEL_GIRO`.

**Non verificato:** nessuna persona ha ancora ascoltato. Da giudicare a orecchio: uccelli e corvo (sintetici), porta, brusio, eco vicino alle case, quanto cresce la musica. Mai sentiti in una registrazione: neve bagnata, campana all'ora, tronchi che passano presi da soli. La pagina non è stata aperta in un browser.

## Il suono vivo passa su main (29 dicembre 2026, ramo `claude/spigolo-suono`)
Ramo rifatto da `origin/main` con un solo commit: luoghi, eco, sci, musica che segue la partita, voci dei personaggi agganciate alla bocca, motori, spari, eventi e strumenti d'incisione.
**Fuori, e fuori anche dalla cronologia:** i 102 file `storia26-*`, le loro 447 voci nell'indice, la pagina d'ascolto della storia. Aspettano le orecchie di Fabio e stanno solo su `claude/spigolo-audio`. Senza, `src/battute-incise.json` e `prove/testi-voce.json` sono quelli di main, e le battute della storia si comportano come prima. Per rimetterle, dopo il sì: `strumenti/pacchi-storia.py` con le cartelle `storia-*` del giro d'incisione.
Fuori anche, per non appesantire il repository, le registrazioni in `prove/ascolto-*`: restano sui rami `claude/spigolo-audio` e `claude/spigolo-suono-vivo`.
Registrato in partita sui Mac (giri annotati sopra), **mai ascoltato da una persona**.

## La radio della valle (29 dicembre 2026, ramo `claude/spigolo-radio`)

**Che cosa c'è.** `src/radio.js`: tre stazioni sempre in onda, ognuna con la sua scaletta.
- **Radio Valle**, swing: due chitarre, contrabbasso, clarinetto. Parla Vera, e legge le notizie per tutte.
- **Quota Notte**, piano elettrico lento, con il fruscio del disco. Parla Otto, poco.
- **Garage Giovo**, rock lento e pesante, chitarre distorte e organo. Parla Duccio. La prima versione era un surf veloce e somigliava troppo a Radio Valle (1,6 dB di differenza di tinta): buttata e riscritta.
- 99 battute, 522 s di voce, nove brani, 589 s di musica: tutto nostro, nessun download. Quattro timbri già del gioco (`speaker`, `otto`, `samuel`, `marta`), nessuna voce della storia rifatta. Pubblicità della Valquieta e di botteghe inventate. 6 MB in ogg, altrettanto e poco più in m4a; se ne caricano al massimo cinque file per volta.

**Dove si sente.** Auto, cabina del gatto, rifugio (da dentro; da fuori sorda attraverso il muro), biglietteria. Scesi dal mezzo resta accesa un minuto dietro le portiere. In quota e in bufera gracchia. Si abbassa quando qualcuno parla e in caccia. La colonna sonora tace quando la radio è accesa. Vicino alla terrazza comanda la festa, tranne in cabina e sotto l'altoparlante della biglietteria. Tasto T: stazione dopo, poi spenta.

**Che cosa sa.** Valanga, fronte in arrivo, linea chiusa o riaperta per vento, furto d'auto, altri furti, ricerche e arresti, spari, botti, feriti, soccorsi, sfide vinte, missioni finite, yeti, lupi, tuffi nel lago; più ora, tempo e neve. Mai nomi. «Qualcuno in giacca arancione» esce solo se la giacca è davvero quella. Ogni fatto si dice una volta, con il ritardo di una redazione. Se il ramo che manda un fatto non c'è, quella notizia non esce e basta.

**Agganci.** `vivo` (`paura`, `reato`, `botto`, `ricercato`, `arresto`, `soccorso`, `missione`, `sfida`, `acqua`), `cielo.meteo/ora`, `cielo.fronte`, `impianti[i].vento.stato`, `giro.mezzo.q.auto`. Unione a secco senza conflitti con strade, furto-auto, meteo, valanga, acqua, telefono, unito, parlato, rifugi, abitacoli, storie. **Provati dal vivo solo gatto, rifugio, biglietteria, valanga e furto (fatti mandati dalla prova)**: auto guidata, fronte, vento sugli impianti e lago soltanto in Node o letti nel codice.

**Misurato in partita** (giro Mac 52501229737 su 5fb43cd3, verde, 13 tappe, 698 s, nessun campione a fondo scala). Volume dell'uscita intera, motore e mondo compresi:

| Dove | Media dB | Picco dB |
|---|---|---|
| Biglietteria | -24,0 | -2,4 |
| Rifugio da fuori | -29,3 | -12,0 |
| Rifugio, entrata e uscita | -26,5 | -5,0 |
| Gatto, Radio Valle | -21,6 | -4,7 |
| Gatto, Quota Notte | -22,9 | -7,3 |
| Gatto, Garage Giovo | -24,6 | -9,4 |
| Gatto, qualcuno parla | -24,3 | -3,5 |
| Quota, poi bufera | -21,3 | -5,4 |
| Neve bagnata | -25,7 | -2,5 |
| Campana | -26,6 | -7,4 |

- In Node, sola radio: -22 dB per tutte e tre le stazioni; quando qualcuno parla scende di circa 10 dB.
- **Peso, filo principale:** in Node 1-10 µs mediani per chiamata, 99% sotto 1 ms (PC molto carico). Sul Mac tutto `voce.intorno` 0,1-0,2 ms mediani, con un orologio che segna i decimi; p95 fra 0,4 e 2,5 ms.
- **Peso, filo audio: non misurato.** Il grafo ha pochi nodi in più e si stacca quando non c'è una radio vicina. Da misurare su Ultra insieme al resto.
- La valanga è andata in onda circa 25 s dopo il fatto, il furto circa 35.
- **Voce sul fondo**, fra 1 e 4 kHz, sillabe contro pause: notizie e conduttrice 23-28 dB in cabina, Otto 15, nel rifugio 13. Mezzo quasi fermo: a motore tirato non è misurato. Trascrizione con Whisper non riuscita (PC senza memoria).
- **Fruscio in quota:** abbassato dopo quel giro. Nei vuoti di segnale poteva salire a -25 dB, quasi quanto la musica. La pagina d'ascolto ha ancora quello vecchio.
- **Campana:** 11 rintocchi alle undici. **Neve bagnata:** registrata, `pesante` forzato a 1 dalla prova.

**I giri rossi e quello falso.** 52490961693 era verde con la radio muta: la festa sulla terrazza la zittiva anche in cabina, e la prova non guardava. Ora la prova boccia un giro muto, le notizie mancate e i rintocchi sbagliati. 52495358604, rosso: biglietteria muta e furto annunciato tardi, corretti tutti e due.

**Da ascoltare:** `prove/ascolto-radio.html` (11 MB, un file solo, 13 registrazioni dal gioco). Si rifà con `strumenti/pagina-radio.py CARTELLA_DEL_GIRO`. La pagina non è stata aperta in un browser.

**Da giudicare a orecchio:** se le musiche piacciono e non stancano, se le battute fanno sorridere, se Vera, Otto e Duccio hanno carattere, volume della radio contro il motore. Nessuno ha ancora ascoltato.

**Su main** arriva dal ramo pulito `claude/spigolo-radio-main`, senza voci della storia e senza la pagina d'ascolto, che resta su `claude/spigolo-radio`. `.github/workflows/voci.yml` ora incide la radio (`radio N`), non la storia: per la storia rimettere `storia` in quella riga.

- **A strade:** la radio parte da sola quando `giro.mezzo.q.auto` è vero. Sul telefono manca il pulsante per cambiare stazione: `vivo.manda('radio', { cambia: true })`.
- **A schermo:** il riquadro `#radioBox` sta a sinistra, a metà altezza, e appare per pochi secondi: se dà fastidio ad altro, spostatelo.

## Nessuna battuta muta (29 dicembre 2026, sera, ramo `claude/spigolo-annunci`)
- **23 annunci di fine missione** (`storia26-premi`), voce F3 come quelli di `premi`, testi della trama: `strumenti/incidi-annunci.py`, `strumenti/battute-annunci.json`. Parole riconosciute tutte.
- **26 frasi con cui chi dà una missione ti riaccoglie** (`storia26-ripresa-0`): 14 erano mute e nessun elenco le vedeva, le altre 12 avevano ancora la voce di serie. Ognuno ha una frase sua, col tu o col lei giusto: `strumenti/battute-riprese.json`.
- **12 battute della storia rifatte:** parole ripetute, tono che saltava di un'ottava.
- **Controllo nuovo:** `strumenti/controlla-incise.py` confronta i suoni, non le lettere, e guarda anche tono e velocità. Ha trovato frasi in cui la voce continuava a borbottare dopo un «Grazie.» detto da solo: quelle si incidono in un fiato (terzo numero nell'elenco dei rifacimenti di `timbri.py`).
- `strumenti/pacchi-storia.py` ricomprime solo i pacchetti cambiati, controlla il picco dopo la compressione, rifà le `aperture` delle voci di paese e lascia stare `storia26-premi`. Dopo ogni montaggio: `node strumenti/allinea-parlato.mjs --nuove`.
- Mai sentite in partita: controllate da un programma, da giudicare a orecchio.

## I sei passanti con una voce sola (29 dicembre 2026, sera, ramo `claude/spigolo-passanti`)
- **2.094 frasi rifatte**, 154 pacchetti, 75 minuti di parlato: ognuno dei sei ha la stessa voce che ha nella storia. Fabio ha ascoltato il campione (`prove/ascolto-passanti.html`) e ha detto «Vanno bene, incidi».
- Incise online con Supertonic 3 (`strumenti/battute-passanti.json`, `strumenti/timbri.py`), montate da `strumenti/pacchi-passanti.py`. Rifatte 49 che non convincevano, e 8 di queste una seconda volta. I pacchetti scendono da 62 a 52 MB.
- `src/profili-voci.js` non ritocca più tono e cadenza dei sei: la voce è già la loro. Movimenti della bocca riallineati per tutte.
- **Difetto piccolo rimasto:** cinque numeri gridati da Otto e Jonas («Settantacinque all'ora!») il programma li riconosce quasi del tutto ma non perfettamente. Da giudicare a orecchio.
- Mai sentite in partita.

## Armi, vernice e granate (29 dicembre 2026, ramo `claude/spigolo-armi-suoni`)
Tutto sintesi nostra, calcolata campione per campione: niente registrazioni, niente licenze di altri.
- **`src/armi-sintesi.js`** fa i suoni, **`src/armi-ricette.js`** dice quante versioni di ognuno, **`src/armi-suoni.worker.js`** li cuoce fuori dal filo del gioco, **`src/armi-suoni.js`** li suona. Se un suono serve prima che sia pronto si fa al volo (da 1 a 30 ms, una volta sola): per evitarlo chi prende in mano un'arma chiama `prepara(id, sequenza)`.
- **Colpo:** schiaffo d'aria col riflesso del suolo, gas, corpo, petto, ferro. Pompa, caccia e biathlon riarmano da soli dentro `sparo()`; i tempi stanno in `CICLO`, per chi muove l'arma.
- **Coda secondo il posto** (`suono.posto`, scritto da `src/luoghi.js`): conca 3,9 s, cresta 4,2, bosco 0,7, paese 0,7, al chiuso 0,6, fresca 1,3. Prima era uguale dappertutto. L'eco di `src/eco.js` è compresa nella misura.
- **Misurato:** nessun campione saturo; picchi degli spari fra -8 e -1 dB (silenziato -13); a 220 metri gli acuti scendono dal 30% allo 0,2%; due colpi della stessa arma si somigliano al massimo 0,74 su 1. Un colpo crea al massimo 14 nodi invece di 47. I gesti della ricarica sono circa 16 dB più forti di prima: da giudicare a orecchio.
- **Da chiamare:** `momento(id, nome, dura, pezzo)` · `cade(che, dove, d, pan)` · `vernice(d, pan)` · `getto(forza, denso)` a ogni quadro, 0 per spegnere · `spiaccica(dove, d, pan, k)` · `spoletta()` `leva()` `rimbalzo(dove, d, pan, k)` · `soffia(chi, forza, d, pan)` e `brucia(...)` a ogni quadro, 0 per spegnere · `acceca(d, pan, k)` · `attacca(d, pan)` `conta(d, pan)`.
- **A schermo:** serve una voce nelle impostazioni, «Fischio alle orecchie», che scriva `volumi.fischio` da 0 a 1 (oggi vale 1). A zero toglie il fischio e accorcia l'ovatta.
- **Prove:** `node prove/armi-suoni.mjs` (26 scene) e `node prove/armi-browser.mjs` (col turno: lavoratore e costo). Pagina: `python strumenti/pagina-armi.py`.
- **Fabio ha ascoltato la pagina: «Vanno bene».**
- Peso provato in Chrome su una macchina di GitHub (`prove/armi-browser.mjs`): il lavoratore parte e ogni chiamata sta sotto il millisecondo. Non ancora misurato dentro il gioco.
- La voce «Fischio alle orecchie» c'è già nelle impostazioni, fatta da schermo.
- Mai sentite in partita.

## Palla di neve addosso (29 dicembre 2026, ramo `claude/spigolo-palla-suoni`)
- `src/palla-suoni.js`, chiamato da `SuoniGioco.pallaAddosso(dove, vicino, forza, mio)`: giacca (tonfo imbottito), casco (guscio che risuona), viso (schiaffo bagnato), farina che ricade se ha preso te. Sintesi nostra, quattro versioni l'uno, mai la stessa due volte di fila; da lontano resta la parte bassa.
- Prova: `node prove/palla-suoni.mjs`. Misurati, mai ascoltati né sentiti in partita.

## Il fucile da cecchino (29 dicembre 2026, ramo `claude/spigolo-cecchino-suoni`)
Suoni nostri, stessa sintesi delle armi approvate; l'arma si chiama `cecchino`.
- **Sparo:** `sparo('cecchino', d, pan)`: schiocco, petto più basso di tutte le altre armi, coda del posto; in conca e in cresta il versante di fronte risponde una seconda volta. Se spari tu, l'otturatore a mano parte da solo dopo 0,55 s e dura 0,95 (`CICLO.cecchino`): chi muove la mano legge da lì.
- **Colpo che ti arriva:** `arrivo('cecchino', d, { pan, passa, segno, dSegno, panSegno })`. `passa` = metri dalla traiettoria. Prima frustata e segno, poi il botto; torna i tre tempi, così scheggia e immagine cadono insieme al suono.
- **Il segno del tuo colpo laggiù:** `segno('neve' | 'legno' | 'ferro' | 'sasso', d, pan)`.
- **Mani:** `momento('cecchino', 'apre' | 'posa' | 'chiude', dura, 'bipiede')`, `'stacca' | 'infila'` col caricatore, `'arma'` per la leva.
- **Fiato:** `trattieni(k)` a ogni quadro, da 0,01 a 1, poi 0 quando lo lascia: respiro dentro, cuore che accelera, respiro fuori. `respira(dentro, k)` per il respiro normale al mirino.
- **Prima:** `prepara('cecchino')` quando lo si prende in mano, o quando un cecchino ti ha visto.
- Misurato: niente satura, la valle dura più di bosco e paese. Mai ascoltato né sentito in partita.

## La voce di tutti (29 dicembre 2026, notte, ramo `claude/spigolo-voci-tutti`)
Chiunque abbia un fumetto si sente, con una voce sua; Bomba risponde.
- **Prima:** 1.038 frasi della gente, 580 sempre mute, 174 con la voce sbagliata per qualcuno. **La prova resta:** `node prove/voci-tutte.mjs` elenca tutte le frasi (`strumenti/frasi-vicine.mjs`) e dice NO se una non ha l'incisione, se un file nuovo contiene frasi che nessuno ha guardato, o se la voce non va d'accordo con età e sesso. `--conta` dà solo i numeri. Ha già trovato le frasi nuove del lago.
- **Chi parla come:** `src/voci-gente.js`. Dodici voci nuove per la gente (timido, sbruffone, adulto, anziano, turista tedesco, bambino, uomo e donna), cinque per i carabinieri del fermo, più Larice, Turbo, Luis e Agnes: tutte miscele nostre (`strumenti/cast-timbri.json`), nessuna copia una persona. La stessa persona ha sempre la stessa; tre amici vicini ne hanno tre.
- **In gioco:** `src/voci-intorno.js`. Distanza, direzione, muri, musica più bassa, massimo tre insieme, chi è urtato si interrompe, il fumetto resta finché la voce finisce. Pacchetti da mezzo minuto, caricati solo per chi è vicino e fuori dallo scarico senza rete.
- **Bomba:** `src/risposte-bomba.js`. Risponde a chi ha detto qualcosa a te, si lamenta se urtato o caduto; nei dialoghi dice la risposta che scegli.
- **Frase nuova?** `node strumenti/copione-gente.mjs`, incisione online (`strumenti/timbri.py incidi`), `python strumenti/pacchi-gente.py CARTELLE`, `node strumenti/allinea-parlato.mjs --nuove`.
- `A auto:` `src/guida-auto.js`, `A dicerie:` `src/dicerie-segni.js`, `A sentieri:` `src/gente-sentieri.js`, `A lago:` `src/lago-gente.js`: ho aggiunto `persona: p` al fumetto, così la voce sa sesso ed età. Lasciatelo.
- `A parlato:` quando Bomba risponde per strada esce l'evento `bomba-dice` `{ testo, secondi }`: non ha ancora fumetto né bocca che si muove.
- **Krampus, da fare:** la scena (`src/krampus-scena.js`, trama) manda su `vivo.js` `krampus:dice` `{ chi, testo, u, forza, x, z }`, `krampus:campana` `{ chi, i, forza, quale, x, z }`, `krampus:corpo` `{ chi, che, x, z }`. Le sfide passano dal dialogo normale con `chi` 'p' o 'q': il nome vero è `persone[chi].chi.id`. Ploff parla solo coi campanacci.

**A gruppi (29 dicembre).** `pacchi-gente.py --gruppo N CARTELLA=COPIONE` monta un gruppo di voci per volta: 1 anziani, turisti e bambini; 2 gli altri passanti; 3 Bomba; 4 carabinieri, venditori, lavori in auto; 5 i sei della radio. Chi non ha ancora la sua frase nuova usa l'incisione di prima (`diPrima`). Le dubbie stanno in `strumenti/voci-dubbie.json` e restano fuori. Misurato, non ascoltato.

## I versi di otto uccelli (29 dicembre 2026)
`Voci` di `src/animali-voci.js`: `preparaVersi(specie)` quando l'uccello nasce, poi `verso(specie, tipo, distanza, lato)`; torna i secondi che dura, così il becco segue, e 0 se tace. Tipi `richiamo`, `allarme`, `involo`, e `tamburo` per il picchio. Specie: `corvoImperiale`, `gipeto`, `perniceBianca`, `cinciaCiuffo`, `galloForcello`, `picchioNero`, `nocciolaia`, `civettaCapogrosso` (il suo involo è muto: è vero). Quando cantare (crepuscolo, coppia, parete) lo decide chi muove l'uccello. Tutta sintesi (`src/uccelli-versi.js`), calcolata fuori dal filo del gioco. Misurati altezza e durata; non ascoltati, non sentiti in partita.

## Suoni dei Krampus (29 dicembre, sera)
- `src/krampus-ricette.js` (45 suoni calcolati, nessuna registrazione), `src/krampus-suoni.js` (ascolta `krampus:*`), agganciati in `voci-eventi.js` come `voce.krampus`. Finché nessuno manda quegli eventi non si carica e non si cuoce niente.
- Il fendente è al massimo quando arriva il colpo (`tempo` di `krampus:carica`); il corno interrotto tace subito e gracchia; Ploff batte il campanaccio e non ha voce; un'ondata grida una volta sola; al massimo 14 campanacci insieme, niente oltre 60 m.
- Tunnel: con `tunnel {stato:'dentro'}` eco stretta e chiara, uccelli e campane zitti, vento basso, ghiaccio che scricchiola.
- Misurato in Node (`prove/krampus-suoni.mjs`), **non ascoltato né visto in partita**. Mancano la fisarmonica e la musica del campo, il fuoco, le voci (289 righe della lite: Fabio non le ha ancora lette).
- **Musica e fuoco del campo:** `src/krampus-musica.js`, motivi nostri scritti nota per nota. «ballo» (fisarmonica rattoppata e tamburo, sul tum-tum-pausa-tum di Burga) e «sera» (lenta, solo fisarmonica). `A trama:` mandate `krampus:campo` `{ x, z, fuoco: 0…1, musica: 'ballo' | 'sera' | null, burga: { x, z } }` una volta al secondo sotto i 120 m; se non arriva per 4 s si spegne tutto. `A gesti:` quando parte un pezzo esce `krampus:musica` `{ che, da, ottavo, battuta, battute }`: `da` in secondi di `performance.now()`, per ballare a tempo. Rissa, corno e armi la fermano.
- **Voci dei Krampus montate** (ramo `claude/spigolo-krampus-voci`): 1.239 frasi su 1.240, una voce a testa, Ploff muto. `krampus:dice` → `src/voci-intorno.js` (`krampus()`), nei dialoghi la stessa voce. `A trama:` serve `k` nel messaggio, per bocca e posizione. Resta scritta una frase di Vigil («Mi guardi perché mi hai riconosciuto…»). Frasi nuove: `strumenti/pacchi-aggiungi.py`, aggiunge in coda senza toccare gli altri pacchetti.
- **Tregua, villaggio freddo e Vigil:** altre 132 frasi. Krampus completi: 1.371 su 1.371 con la voce, nessuna dubbia. Voci in tutto +76,1 MB (tetto 80). Misurate, non ancora sentite in partita.
- **Palle di neve, vernice e carne (30 dicembre):** 426 frasi, 11,5 minuti, giro 52765191994. Controllate con `controlla-suono.py` e `scegli-letture.py`: 39 non andavano (tono alto fino a un'ottava, parole perse) e sono state rifatte con 24 prese l'una (giro 52773281583, `strumenti/rifai-online.sh`, elenco in `battute-dispetti-rifai.json`). Montate con `pacchi-aggiungi.py`: 42 pacchetti nuovi, 5,0 MB, gli altri non toccati. Voci in tutto +81,1 MB (tetto 83), stessa base dei +76,1 di sopra: `public/voci` intera è 296,7 MB fra ogg e m4a. Frasi mute: 0 su 7.571. Sentite in partita sul Mac online (`prove/spigolo-dispetti.mjs`, giro 52849369201, tutto verde): 17 persone e 4 osti su 4, dalle casse esce proprio quella frase, la bocca si muove. Scatti: a gioco fermo i blocchi oltre 8 ms sono 10,6 al secondo mentre arriva un pacchetto e 8,7 senza; il più lungo 202 ms contro 495. Quella macchina si blocca già da sola, quindi uno scatto piccolo non si può escludere: da guardare sul PC. Nessuno le ha ancora ascoltate a orecchio; le più a rischio sono del turista (`tm`), con l'accento forte: «Mi hai fregato!», «Ma ti sembra divertente?», «Negli occhi, no!».
- **Voci della gente viste in partita** (giro Mac 52606057755 sul commit bd1cf75c): 14 voci sentite di 12 persone, lato e bocca giusti, nessuna sopra l'altra, nessuna ripetuta entro 20 s, 20 pacchetti per 1,4 MB. Se un pacchetto non arriva resta la scritta.
