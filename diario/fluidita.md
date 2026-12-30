# Fluidità su PC e Mac (27 dicembre 2026)

## Dove si è misurato
- **PC di casa** (GPD): Ryzen AI 9 HX 370, 15,6 GB di memoria, Radeon 890M integrata (l'unica scheda), schermo 2560×1600 a 60 Hz. Chrome usa quella, Direct3D 11. È servito solo per la caduta e per i blocchi.
- **Mac di GitHub** (`.github/workflows/fluido.yml`): M1 virtuale. È lentissimo, quindi contano i confronti, non gli fps. Main 7a6bfa03 e questo ramo a turno sulla stessa macchina, `prove/giro-fluido.mjs`. Nelle caselle: mediana [minimo-massimo].

## Cosa si è trovato
1. **Chrome cadeva su Windows entrando in pista.** `override-colors` in `@font-palette-values --f-tuta` (spigolo.css), arrivato coi colori nuovi del 27. Cade in Chrome 159 mentre libera la memoria dei caratteri. I quattro colori ora stanno nel file del carattere (`strumenti/scolpito.py`), scritte uguali al punto. **Mai più `override-colors`.** Tre ingressi su tre riusciti con la sola cura.
2. **Pagina ferma 10-25 secondi in pista.** Il programma della gente (`materiale()` in persone-corpo.js, 243 mila lettere) su Windows si prepara in 32 s da solo e 44-78 s mentre si gioca. `Scena.compila` aspettava 8 secondi e poi lo pretendeva. Ora chi è ancora in cottura si lascia stare e lo finisce la guardia. Le ferite ne sono quasi metà: si parte senza (`CON_FERITE`) e quello intero arriva dopo (`Persone.intera`).
3. **La scheda è il limite.** Tolti conti che non si vedono: neve, alberi alle spalle, posti vuoti delle vasche, maglie dietro i monti o fuori vista, ultima passata senza `isnan`, carte delle ombre senza immagine a colori.
4. **Scatti.** Corpi e vestiti cuciti da un operaio (`sarto.worker.js`), forme che salgono poco per volta (`anticipo.js`), programmi e immagini finiti a coda vuota (`guardia.js`), raggio a piombo veloce (`a-piombo.js`).

## Prima → dopo

### Estrema 2560×1440

| Posto | misure | fps | 1% peggiore | processore ms | scheda ms | chiamate | milioni di triangoli |
|---|---|---|---|---|---|---|---|
| saxner | 3/3 | 5,2 [4,9-6,2] → 4,8 [4,7-6,5] | 1,3 [1,0-1,3] → 1,6 [1,1-1,8] | 53 → 90 | 148 [138-151] → 119 [117-120] | 443 → 318 | 3,3 → 2,6 |
| bosco | 3/3 | 3,2 [2,2-3,5] → 2,7 [1,1-3,0] | 0,9 [0,3-1,0] → 0,8 [0,5-0,9] | 100 → 122 | 243 [235-260] → 213 [211-215] | 523 → 502 | 7,1 → 5,4 |
| paese | 9/11 | 1,8 [1,0-4,2] → 3,7 [2,7-5,8] | 0,3 [0,1-1,6] → 1,2 [0,5-3,2] | 159 → 100 | 207 [196-233] → 163 [157-173] | 404 → 312 | 6,3 → 4,5 |
| terrazza | 3/3 | 0,1 [0,1-0,5] → 1,6 [0,2-2,3] | 0,1 [0,1-0,3] → 0,8 [0,1-1,1] | 783 → 206 | 404 [376-432] → 178 [168-188] | 849 → 545 | 4,8 → 3,8 |
| stazione | 11/11 | 3,2 [1,3-4,0] → 3,7 [0,5-4,2] | 0,6 [0,1-1,2] → 0,6 [0,1-1,9] | 72 → 78 | 245 [241-258] → 211 [206-219] | 522 → 430 | 5,0 → 3,6 |
| seggiovia | 3/3 | 2,0 [2,0-2,4] → 1,4 [0,6-2,1] | 1,0 [0,5-1,7] → 0,9 [0,2-1,2] | 261 → 284 | 400 [397-413] → 322 [318-351] | 547 → 398 | 5,0 → 4,1 |
| festa | 2/3 | 0,9 [0,5-1,3] → 0,7 [0,4-1,1] | 0,6 [0,3-0,9] → 0,7 [0,1-0,7] | 829 → 468 | 416 [205-627] → 352 [198-443] | 460 → 406 | 4,5 → 4,1 |
| lago | 3/3 | 2,5 [2,5-3,6] → 4,5 [4,4-6,0] | 0,7 [0,2-1,0] → 1,7 [1,4-2,4] | 114 → 93 | 165 [164-174] → 137 [131-143] | 608 → 467 | 3,2 → 2,7 |
| ghiaccio | 2/3 | 1,9 [1,3-2,6] → 1,5 [1,2-2,8] | 0,7 [0,7-0,8] → 0,4 [0,4-0,7] | 197 → 299 | 230 [184-275] → 152 [148-159] | 729 → 577 | 4,2 → 3,7 |
| nevicata | 2/3 | 3,2 [2,6-3,8] → 3,7 [3,5-3,9] | 1,0 [0,7-1,3] → 1,5 [1,0-1,7] | 158 → 156 | 178 [175-180] → 143 [139-146] | 951 → 809 | 5,6 → 4,3 |
| notte | 3/3 | 5,8 [4,1-6,5] → 6,0 [4,0-8,4] | 0,8 [0,8-1,2] → 1,5 [0,8-2,6] | 39 → 69 | 137 [128-153] → 108 [105-125] | 446 → 298 | 3,2 → 2,5 |
| cadute | 3/3 | 6,7 [4,4-7,2] → 6,8 [5,1-7,1] | 1,6 [1,1-3,5] → 1,6 [0,8-2,1] | 38 → 49 | 135 [121-140] → 119 [111-120] | 509 → 438 | 3,1 → 2,9 |
| dialogo | 3/3 | 5,3 [3,2-6,2] → 6,3 [3,8-7,9] | 0,7 [0,3-1,2] → 1,5 [1,1-1,7] | 70 → 54 | 118 [99-121] → 101 [97-103] | 553 → 863 | 4,4 → 4,6 |
| veloce | 3/3 | 4,2 [0,7-5,0] → 3,1 [2,2-7,9] | 1,0 [0,1-1,1] → 0,9 [0,4-2,2] | 164 → 109 | 158 [122-213] → 117 [105-134] | 1004 → 849 | 5,3 → 4,4 |
| valle | 3/3 | 3,0 [1,6-3,8] → 4,7 [2,7-5,1] | 0,6 [0,5-0,9] → 1,7 [1,0-1,8] | 133 → 80 | 208 [180-228] → 181 [180-189] | 634 → 477 | 5,1 → 4,3 |

### Estrema 3840×2160

| Posto | misure | fps | 1% peggiore | processore ms | scheda ms | chiamate | milioni di triangoli |
|---|---|---|---|---|---|---|---|
| saxner | 3/3 | 4,7 [4,6-5,6] → 5,5 [5,4-6,4] | 0,7 [0,7-1,5] → 2,1 [1,2-2,6] | 56 → 42 | 154 [151-162] → 131 [125-139] | 407 → 373 | 3,1 → 2,6 |
| bosco | 3/3 | 3,2 [0,5-3,2] → 3,4 [3,1-3,5] | 1,4 [0,4-2,2] → 1,6 [0,8-2,6] | 84 → 47 | 291 [291-326] → 268 [258-271] | 572 → 543 | 7,4 → 5,7 |

- Il tempo della scheda cala in tutti i posti. Gli fps di posti con sei misure sono dentro il rumore; stazione e paese ne hanno di più e salgono.
- In terrazza e festa i fotogrammi per misura sono pochissimi: quei numeri valgono poco.
- Immagine: `prove/fogli/fluido-prima-dopo.jpg`. L'ultima passata cambia circa un valore di colore su diecimila, quasi sempre di 1 su 255.
- Sul PC di casa, in pista, dopo le cure: 6-23 fps nell'ultima prova, scheda circa 43 ms al livello Alta. Estrema a 60 non ci arriva, né in 2K né in 4K.

## Provato e scartato
- Riscrivere le ferite leggendole una per volta: 29 s invece di 32.
- Disegnare prima i vicini; saltare le matrici degli oggetti fermi; scaldare i programmi delle fotografie per i vetri.
- Per la caduta non c'entravano: suoni, operai, Path2D, gente del paese, forma dei caratteri.

## Resta debole
- Il sangue su chi si ferisce nei primi minuti può comparire tardi; la gente da vicino arriva circa 40 s dopo l'ingresso (una misura sola).
- Fermate fino a 6 s sulla copertina, la prima volta.
- Circa 5 s arrivando a festa o terrazza, durante le fotografie per i vetri (`fotografa` in fabbrica.js).
- Sul Mac la scheda a volte perde il contesto (festa, terrazza, 4K) e resta nero: in src non c'è codice che lo riprenda.
- Memoria: sul PC di casa ne restano liberi 20-800 MB.
- Non provati: telefono vero, Scuola di sci a mano, combinazioni con l'upscaling su questa scheda dopo le cure, «Prova» sul PC di casa.
- Fallivano già su main: `storia` (3 su 48), `giacche-pista`, `contatto-sci`, `cavalletto`, `gesto-vassoio`.

Strumenti nuovi: `prove/avvio-pc.mjs` (entra in pista da solo e dice se cade; `SPIA=1` dice quale programma tiene ferma la pagina), `prove/peso-programma.mjs` (quanto ci mette un programma, pezzo per pezzo).

## Secondo giro (27 dicembre, sera)
- **I vertici una volta sola** (`src/una-copia.js`, solo sui computer): three.js teneva la copia di ogni forma già salita sulla scheda, circa 1000 MB su 1700. Ora normali, colori, trame e pesi si lasciano andare dopo 15 secondi; chi li chiede li ritrova uguali. Al livello Alta, sul Mac, dati nudi: Saxner 1461 → 1220 MB, paese 1620 → 1345, festa 1811 → 1499, valle 1719 → 1368 (una misura per parte). I fotogrammi non cambiano. Prova: `node --expose-gc prove/una-copia.mjs`; chi tiene la memoria: `node prove/giro-fluido.mjs memoria x`.
  - Provato a lasciare andare anche posizioni e indici: 100 MB in più, ma 149 riletture da circa 60 ms l'una. Scartato.
  - Se la scheda perde il contesto e torna, la pagina si riapre: i vertici non ci sono più.
- **Due campioni invece di quattro con l'upscaling**: 0-18% in meno, ma sui rami compare una retina di puntini. Scartato.
- **Upscaling, ms della scheda sul Mac in 2K** (spento / qualità / prestazioni): Alta bosco 137 / 98 / 82, Alta paese 62 / 56 / 35, Media bosco 88 / 81 / 68, Media paese 37 / 34 / 30. Alta con «Prestazioni» costa circa come Media piena.
- Sul PC di casa Google Drive teneva 19 GB (memoria del PC: 16): in pista 1-5 fps, contro 6-23 con la memoria più libera.

## 28 dicembre: Ultra sul PC di casa (GPD, Radeon 890M)

**Il freno vero.** Mentre il gioco gira la scheda sta a 600 MHz (il suo minimo; al massimo ne fa circa 2900) e tutto il chip consuma 14-15 W, attaccato alla corrente. A vuoto fa 2,3-2,9 TFLOPS su circa 5,9. Il profilo di Motion Assistant dice 28 W, ma il programma non è aperto. Dei 32 GB di memoria 16 sono riservati alla scheda e al resto resta poco: 0,6-1,1 GB liberi durante le misure.

**Fatto.**
- `src/coperti.js`: si chiede alla scheda quali cose sono coperte da case, alberi e dossi, e quelle non si disegnano (solo per l'occhio; ombre e specchi no). Nel bosco 160-175 maglie, in pista veloce fino a 227, in paese circa 40. A coppie nel bosco: scheda -10 ms, processore -3,3 ms; in paese e alla Saxner dentro il rumore. Immagine confrontata in movimento, 24 fotogrammi per posto: uguale al rumore, tranne un fotogramma con 61 punti su 921.600.
- `Respiro` in `src/risoluzione.js`, upscaling «Automatico» e «45 fps»: ombre, alberi e luci restano quelli del livello, cambia solo quanti punti si calcolano prima di ricostruire l'immagine, fra tutti e metà per lato. «Automatico» lo accende solo con Ultra o Estrema scelte a mano su una scheda integrata da PC. I vecchi «spento» salvati diventano «Automatico» una volta sola.

| Ultra, 2560×1440 | fps prima | fps dopo | scheda ms | processore ms |
|---|---|---|---|---|
| Saxner | 8,8 | 21,2 | 106 → 41 | 33 → 26 |
| bosco | 5,5 | 14,1 | 190 → 66 | 35 → 20 |

I «dopo» sono alla riduzione massima (1280×720 ricostruiti a 2560×1440): chi scia è un filo più morbido. I 45 a questa potenza non ci sono.

**Provato e scartato.** Un campione solo per punto con i bordi tirati a sorte a ogni fotogramma: nel bosco nessun guadagno (±4 ms, dentro il rumore) e la retina di puntini si vede ancora sulla neve dei rami.

### Lo stesso giorno, dopo: 28 watt e upscaling di nuovo spento

- **28 W.** Aperto Motion Assistant, col suo profilo: la scheda passa da 600 a circa 1700 MHz sotto carico. Stesso lavoro, stessi punti: Saxner 106 → 53 ms, bosco 190 → 89. Il chip arriva a 90-95 gradi. Le misure a 15 W non si confrontano con queste.
- **«Automatico» tolto.** A chi gioca la perdita di dettaglio si vedeva: di fabbrica l'upscaling è spento e «45 fps» lo accende solo chi lo sceglie. Chi aveva «auto» salvato torna a «spento».
- **Quanti punti.** Sullo schermo del GPD (2560×1600 al 175%) Ultra calcola un punto per punto, 3,5-4,1 milioni. Le prove a 2560×1440 con scala 1 ne calcolavano 5,6: si misura con `risoluzione = 1`.
- **Ultra senza upscaling, 2560×1365:** Saxner 30 fps (scheda 30-33 ms), bosco 15 (54-65), paese 31-39 ms di scheda. Nel bosco pesano i quattro campioni (19-25 ms), gli alberi vicini (17), le passate degli angoli (7).
- **Provato e scartato.** Prima la sola profondità dei rami vicini e poi la luce dove si vedono: immagine uguale, 59,8 contro 58,5 ms. Lo stesso senza `discard` e senza copertura nel secondo passaggio: 61,4 contro 61,1. Colori a 8 bit invece di 16: 2-3 ms.

## 28 dicembre: i programmi cuciti (solo Mac, ancora spenti)

**Il freno dei Mac.** Chrome su Mac tiene pronte meno di 96 condutture (programma + forma dei vertici + mescola + dove si disegna). Un fotogramma che ne chiede di più le rifà tutte, ogni volta. Prova a scalini, 640×360, Alta: stazione da 127 a 92 condutture = da 83 a 32 ms; bosco da 102 a 92 = da 67 a 35-50 ms. Sotto il limite, toglierne altre non serve quasi a niente.

**Fatto, spento di fabbrica (`FUSIONE.spenta` in `src/fusione.js`).** Quando un fotogramma supera 86 condutture si cuciono insieme i programmi che disegnano nello stesso modo (`src/programmi-insieme.js`), e a chi manca un attributo se ne dà uno vuoto. Ognuno fa i conti di prima. Le funzioni identiche si scrivono una volta sola e quelle mai usate vanno via: il testo da compilare cala del 40%.

Mac di GitHub, 1280×720, quattro coppie a turno nella stessa pagina:

| Posto, livello | fps separati | fps cuciti | condutture |
|---|---|---|---|
| Stazione, Alta | 6-11 | 16-21 | 127 → 85 |
| Stazione, Media | 10-15 | 21-26 | 119 → 84 |
| Festa, Leggera | 10-11 | 14-26 | 128 → 73 |
| Bosco, Leggera | 19-23 | 18-20 | 75 → 52 (era già sotto il limite) |

**Perché resta spento.**
- Mentre cuce il gioco si ferma: 15 volte in 53 s alla stazione, 35 volte in 119 s alla festa, fino a 2,5 s l'una. Accorciare il testo del 40% ha tolto solo circa un quarto del tempo di compilazione: il resto è di Metal.
- L'ombra della tuta di chi scia si allungava: un programma che passava da un cucito piccolo a uno grande teneva lo stesso numero, e three.js riusava i collegamenti dei vertici del cucito vecchio. Ora ogni cucito dà numeri nuovi: ricontrollato sui Mac, festa e stazione, immagine uguale al rumore anche dove un gruppo cresce.
- Schermo nero (la scheda non risponde in tempo e Chrome la riavvia) su tre Mac con i cuciti accesi, e qualche volta anche senza.

**A gruppi già fatti va bene.** Gioco libero, Leggera, 1920×1080: la prima volta alla stazione 9 fps dopo mezzo minuto; tornandoci coi cuciti pronti 29 appena arrivati e 35 dopo mezzo minuto, 1% peggiore 67 ms, nessuna fermata. Il bosco dopo mezzo minuto 23. La festa resta sotto (15): lì ne servivano ancora altri.

**Un'attesa tolta.** `src/una-copia.js` chiedeva alla scheda se un buffer c'era ancora (`gl.isBuffer`), e il gioco aspettava la risposta: alla festa, sul Mac, 6 ms per fotogramma in media, nel bosco 1,3. Ora lo segna da solo. Sulla Radeon 890M non è ancora misurato.

**Tre errori miei, per non rifarli.** Togliendo le funzioni mai usate se ne andavano anche `#define gl_FragColor` e `texture2D`; una struttura usata da un valore (le luci) deve chiamarsi uguale nei vertici e nei punti; `COPIA` letta con `a.array` riporta indietro i vertici dalla scheda. I primi due ora li guarda `prove/programmi-insieme.mjs`.

## 28 dicembre: la 890M in Full HD (Ultra, 1920×1080, upscaling spento, tela 2400×1350)

| Posto | fps medio | mezzo fotogramma | processore ms | scheda ms |
|---|---|---|---|---|
| saxner | 26-28 | 33 ms | 22-24 | 28-32 |
| bosco | 16 | 62-67 ms | 18-25 | 57-59 |
| stazione | 19-20 | 50 ms | 23-28 | 41-43 |
| festa | 10-11 | 83-100 ms | 50-54 | 71-83 |

Sono i giri senza freno (vedi sotto). Limite quasi ovunque: la scheda.

- **Il PC si frena da solo.** Sotto carico la zona termica sale di circa un grado ogni cinque secondi; a 99 °C il processore scende al 29-30% per 8-10 secondi, poi riparte: un ciclo ogni venti secondi circa. In quei secondi il gioco va a 1-2 fps e tutte le funzioni rallentano insieme. Memoria libera 2,5-3 GB e quasi nessuna lettura dal disco: non è quella. Una misura presa lì dentro non vale: guardare sempre `PercentProcessorPerformance` accanto.
- **La fila dei programmi non si svuotava mai** (src/guardia.js, src/corpi-pista.js). Da fermi: 580 lavori in attesa dopo un minuto, più sette al secondo. Un corpo vero cucito aspettava il suo turno, veniva buttato prima di essere vestito e se ne cuciva un altro, con caschi e vernici nuove. Ora chi usa un programma già finito passa subito, e un corpo in attesa non si butta: zero dopo tre secondi, e zero dopo due giri.
- **Fogli di lavoro lasciati lì** (src/fogli-di-lavoro.js): le foto di alberi lontani e rametti tenevano il foglio a quattro campioni e la profondità. Il gioco chiedeva 2757 MB, ora circa 1800-2100.
- Provato e tolto: mandare le immagini con texImage invece di texStorage. In una pagina vuota le copie di Direct3D spariscono (1072 → 410 MB), nel gioco la memoria all'avvio resta uguale (4542 e 4578 MB).
- Restano circa 3,8 GB che il processo grafico di Chrome tiene anche dopo aver buttato quasi tutte le risorse del gioco: non sono nostri.

## 28 dicembre: Ultra a punti esatti, e gli alberi vicini a pezzi

**Ultra sul PC disegna i punti dello schermo e non di più** (scelta dell'utente dopo le foto): in Full HD 1920×1080 invece di 2400×1350. Sui Mac la scheda passa da 121 a 95 ms nel bosco e da 120 a 93 in stazione. Bordi sottili un po' più a scalini. Sulla 890M è da misurare.

**Alberi vicini, contati a tavolino.** I triangoli minuscoli non c'entrano: a 10-20 m solo lo 0-2% sta sotto quattro punti dello schermo, e l'ordine dei vertici è già al meglio (1,43 vertici per triangolo, 1,42 riordinando).

**A pezzi, sui Mac, Ultra a 2560×1440** (due Mac nel bosco, 116 e 156 ms a fotogramma; tempi aspettando la scheda, quindi larghi):

| Senza | Bosco, ms in meno |
|---|---|
| campioni 4 → 1 | 55 e 64 |
| tutti i punti degli alberi vicini e medi | 44 e 49 |
| le lame dei rametti | 35 e 31 |
| i soli conti di luce degli alberi | 24 e 28 |

Alla festa i quattro campioni valgono 239 ms su 281, gli alberi quasi niente.

**Provato e tolto: lame ritagliate attorno agli aghi.** La foto di un rametto è vuota al 72-97%; con sei punti invece di quattro resta l'80% del cartoncino per l'abete e il 44-74% per il larice, ma i triangoli salgono da 5803 a 8905. Guadagno -0,8 e +1,3 ms, dentro il rumore, e l'immagine non resta uguale. I punti vuoti escono già all'inizio dello shader: non sono loro a pesare.


## 28 dicembre: le fermate alla festa, viste dal processore

Funzione per funzione sui Mac (`conti`), Ultra 1920×1080, 200-260 ms di JavaScript a fotogramma: disegno 80-130, `persone.js` 21-48, `aggiorna` di `aperto.js` 26-41, incontri 16-19, paesaggio 12-20.

**Le forme rilette dalla scheda** (`getBufferSubData`, 21 e 29 ms a fotogramma su due Mac): colpa di `una-copia.js`. Due forme si dividono gli stessi vertici; buttata una, three.js li rimanda su per l'altra, e la copia non c'era più. Una sola attesa è arrivata a 5,4 secondi.

- Adesso i vertici passano da un posto all'altro dentro la scheda. Lo strato della neve posata e la gobba dei colletti restano in memoria, perché li leggono gli appoggi e i colletti.
- Riletture contate sugli stessi quattro giri: da oltre duecento a una (poi tolta anche quella).
- **I fotogrammi al secondo sui Mac non sono cambiati** (festa 1,4-3,4): restano fermate di 3-9 secondi che vengono da altro.

**Le rocce lontane** (`rocce.js`) si calcolano una riga per volta: un riquadro intero passava di molto il limite di 1,2 ms. `prove/rocce-piano.mjs` controlla che siano le stesse (10.674 confrontate col file di prima). Il guadagno non è ancora misurato.

**Sulla 890M la misura delle 16:56 è da buttare**: processore al 100% per altri programmi, 0,6-1,4 GB liberi.

**Posto per posto, al terzo passaggio** (Mac, Ultra 1920×1080, un Mac per posto, JavaScript a fotogramma): bosco 48 ms, discesa veloce 58, stazione 60, festa da 168 a 343 (non ancora assestata: in quel giro 127 ms in `bufferSubData` e 122 in `texSubImage2D`, attese della scheda). Le riletture non compaiono più. Fuori dalla festa nessuna funzione da sola passa i 6 ms: non c'è un colpevole unico.

**Memoria del PC**: 32 GB montati, 16 erano riservati alla 890M e quasi 12 restavano vuoti. L'utente li ha portati a 8: Windows ne vede 23,6 invece di 15,6. Le misure sulla 890M fatte prima di così non si confrontano con quelle dopo.

**La 890M dopo gli 8 GB, Ultra 1920×1080 a punti esatti, upscaling spento** (tre giri di 10 secondi per posto, 6-8 GB liberi; il processore ha frenato al 61% in una sola lettura, durante la festa del secondo giro):

| Posto | fps | 1% peggiore | processore ms | scheda ms |
|---|---|---|---|---|
| Saxner | 20-36 | 1-6 | 21-22 | 21-23 |
| Bosco | 19-22 | 3-4 | 19-23 | 39-41 |
| Stazione | 25-28 | 2-9 | 24-26 | 29-31 |
| Festa | 8-10 | 0,3-3 | 45-49 | 59-66 |

- Prima, a 2400×1350 e con Windows a 15,6 GB: Saxner 26-28, stazione 19-20, bosco 16, festa 10-11. Sono cambiate più cose insieme: non si può dire quanto valga ciascuna.
- Bosco e festa li frena soprattutto la scheda. Restano fermate di 0,2-3 secondi.
- Alla festa dal secondo passaggio si disegnano 834-870 pezzi e 10,5-11,4 milioni di triangoli, al primo 522 e 4,4: i corpi dettagliati arrivano dopo.
- Processore alla festa (`conti`, col registratore acceso che rallenta): `muovi` di `persone.js` 33 ms su 150, disegno 88.

## 28 dicembre, sera: scheda grafica più leggera in Ultra, stessa immagine

Regola di questo giro: nessuna qualità in meno. Ogni cosa è misurata a turno con e senza, nella stessa pagina, e confrontata punto per punto.

| Che cosa | Dove | Prima → dopo | Immagine |
|---|---|---|---|
| Ultima passata (`src/finitura.js`): `textureLod` al posto di `texture2D` | pista, stazione | 8,2 → 0,8 ms · 6,9 → 0,9 ms | zero punti diversi |
| Luce rimbalzata letta da una copia piccola | pista, stazione | 2,1 → 0,9 ms · 3,8 → 1,2 ms | 58-65 dB |
| Persone fuori campo non disegnate, corpi a fasce di dettaglio | festa | a turno nella stessa pagina 96,8 → 83,5 ms; versione intera contro versione intera nessuna differenza (circa 78 e 76 ms) | al livello del rumore |
| Ombre delle persone dalla fascia corta | festa | −2 ms | al livello del rumore |
| Tela senza campioni sul PC (ci pensa già la finitura) | ovunque | nessun ms, circa 110 MB in meno | uguale |

- **Perché l'ultima passata costava tanto.** Su Direct3D una lettura `texture2D` dentro un «se» ha bisogno delle pendenze, e il compilatore esegue il ramo anche quando è spento. Con `textureLod` il ramo si salta davvero. Vale per le carte senza versioni rimpicciolite: lo stesso è stato fatto per ombre, cielo, orme e suolo in `src/luce.js`. Prova: `prove/passate-svelte.mjs`.
- **Provato e tolto:** la stessa idea su neve, montagne, pietre e alberi con `textureGrad` e le pendenze calcolate fuori dai rami. Due misure: −0,9 ms e +0,6 ms in pista, −0,6 su 99 nel bosco. È rumore.
- **Le fasce** (`src/ordine-triangoli.js`): 0,8, 1,6 e 3 mm di errore; si sceglie la più corta che sbaglia meno di un quarto di punto dello schermo. Lo sciatore passa da 112.000 triangoli a 68.000, 46.000 o 28.000.
- **Errori di misura miei.** Due giochi di prova aperti insieme per venti minuti: numeri buttati. E sotto carico il PC si frena da solo (scheda a 600-800 MHz), quindi contano solo i confronti a turno, non gli fps assoluti.
- **Versione intera contro quella online prima**, 890M, 2560×1365, upscaling spento, ms della scheda (tipico): pista 40 → 26, bosco 61 → 55, stazione 46 → 37-50, festa 78-89 → 62-86. Le due versioni si aprono una dopo l'altra col PC a 80-92 °C: sono indicazioni, non misure precise.
- **Festa al secondo passaggio:** 10,9 milioni di triangoli a fotogramma, 6,8 in vista e 4,1 nelle ombre. È ancora il posto più pesante.
- **Per chi prova:** dopo aver cambiato `src` riavviare Vite prima di aprire il gioco. Con il server acceso può caricare due volte `src/luce.js`, e gli shader non si compilano più.

## Ultra, ombre e materiali del 28 dicembre 2026

**Prove su Mac virtuali di GitHub, ANGLE Metal su Apple Paravirtual device.** Il PC con Radeon 890M resta da misurare. Queste prove non attestano 45 FPS. Il budget per raggiungerli è di 22,22 ms per fotogramma, compreso il lavoro del processore.

Base `49c5b049`, ramo di sola misura `claude/fluido-codex-ultra54`. Confronti isolati nello stesso Chrome con il gioco completo, Ultra a 2560×1365, quattro campioni e upscaling spento. In ogni confronto A è il calcolo iniziale, B la sola variante in esame.

- [Ombre vicine, f2b550cc](https://github.com/mengo1234/spigolo/actions/runs/52359135421). Quando la seconda mappa è attiva, `luce.js` annulla il contributo della prima oltre il 37% del lato dal centro. Ho provato a pulire e disegnare la sola zona letta, più il margine per i campioni filtrati. L'area passa da 4096² a 3048², con la stessa proiezione e la stessa densità. La prova geometrica `carta-vicina` su 24 direzioni riduce le chiamate sulla griglia da 17.609 a 12.840. Sul palco con gli arredi a 10 metri restano tutti i 64.530 triangoli. In gioco conta il tempo effettivo, anche perché la scheda può pulire una mappa intera più velocemente di un rettangolo.
- [Materiali, e1f2fd2c](https://github.com/mengo1234/spigolo/actions/runs/52361337013). Mappa vicina intera sia in A sia in B. In `materia.js` ho condiviso le parti frazionarie degli otto angoli del rumore 3D e saltato i calcoli a contributo nullo per distanza, superficie o orientamento. Ho abbandonato una variante con differenze minime sull'intonaco e sul cemento. La variante portata sul Mac ha dato valori identici su 1.228.800 campioni del solo frammento in Mesa, su quattro insiemi di coordinate e dieci classi. La funzione esterna per la neve era semplificata in questo controllo numerico. Il gioco su Mac usa quella completa.
- Ho valutato anche di accorciare l'intervallo degli indici del gruppo di persone lontane. Con i 60 posti fissi della terrazza di Ratschings e le soglie Ultra, il gruppo di livello 2 non entra in funzione a 10–50 m. A 59 m, nella media di otto direzioni, si eviterebbero 10.669 triangoli su 104.104. Ho lasciato invariato l'ordine degli indici.

### Tempi in movimento

Dopo un giro iniziale di 5 secondi, tre serie A B B A da 10 secondi per tratto. Ogni riga riporta la mediana delle letture A e quella delle letture B. Tra parentesi il numero di serie complete alla risoluzione richiesta. Le frequenze derivano dal tempo totale dei fotogrammi, i tempi GPU e CPU sono mediane per tratto.

| Prova | Luogo | GPU ms | CPU ms | FPS | FPS dell’1% più lento |
|---|---|---:|---:|---:|---:|
| Ombre | Festa (3) | 248,54 → 245,51 | 99,35 → 79,20 | 3,63 → 3,67 | 2,16 → 2,10 |
| Ombre | Bosco (3) | 144,67 → 145,78 | 30,65 → 28,85 | 6,40 → 6,54 | 2,55 → 2,44 |
| Ombre | Stazione (3) | 120,15 → 119,52 | 27,55 → 27,05 | 7,95 → 8,10 | 4,30 → 4,93 |
| Ombre | Saxner (2) | 84,90 → 81,26 | 44,00 → 41,50 | 7,86 → 8,36 | 2,78 → 2,25 |
| Materiali | Festa (3) | 254,48 → 253,02 | 76,20 → 72,20 | 3,79 → 3,68 | 2,86 → 2,67 |
| Materiali | Bosco (3) | 144,44 → 145,87 | 25,15 → 25,70 | 6,60 → 6,73 | 2,73 → 5,06 |
| Materiali | Stazione (2) | 131,44 → 126,33 | 43,85 → 39,15 | 7,00 → 7,29 | 4,14 → 3,70 |
| Materiali | Saxner (3) | 74,52 → 73,72 | 26,50 → 27,30 | 11,14 → 9,80 | 4,15 → 3,37 |

Per la festa, ogni cella riporta ms GPU e FPS nell'ordine effettivo di esecuzione.

| Prova | Passaggio | A1 | B1 | B2 | A2 |
|---|---|---:|---:|---:|---:|
| Ombre | 1 | 173,11 / 3,72 | 195,65 / 2,07 | 221,84 / 3,93 | 220,15 / 3,54 |
| Ombre | 2 | 241,50 / 4,01 | 243,94 / 3,60 | 247,07 / 3,73 | 260,06 / 3,61 |
| Ombre | 3 | 255,58 / 3,51 | 250,53 / 3,76 | 249,68 / 3,61 | 257,46 / 3,65 |
| Materiali | 1 | 252,99 / 3,95 | 247,95 / 2,86 | 269,90 / 3,61 | 255,81 / 2,79 |
| Materiali | 2 | 253,58 / 3,23 | 253,41 / 3,66 | 252,63 / 3,82 | 255,38 / 3,76 |
| Materiali | 3 | 257,71 / 3,83 | 256,23 / 3,71 | 251,22 / 3,83 | 250,91 / 3,97 |

Scatti e memoria durante i giri. Per ogni tratto ho preso il tempo del fotogramma più lento e la memoria JavaScript a fine prova. La misura di Chrome `usedJSHeapSize` esclude parte della memoria della pagina e le risorse della GPU. Il tempo peggiore documenta una pausa senza identificarne la causa.

| Prova | Luogo | Mediana dei massimi, ms | Peggior fotogramma, ms | JS mediano, MB | JS massimo, MB |
|---|---|---:|---:|---:|---:|
| Ombre | Festa | 467,60 → 475,65 | 1768 → 2227 | 2180,00 → 2134,50 | 2290 → 2233 |
| Ombre | Bosco | 392,55 → 432,90 | 1621 → 1291 | 1719,50 → 1747,00 | 1778 → 1799 |
| Ombre | Stazione | 237,05 → 202,90 | 1015 → 418 | 1784,50 → 1788,50 | 1898 → 2030 |
| Ombre | Saxner | 362,00 → 454,70 | 785 → 545 | 1791,00 → 1794,50 | 1822 → 1810 |
| Materiali | Festa | 349,60 → 374,10 | 2072 → 2148 | 2293,00 → 2296,00 | 2387 → 2421 |
| Materiali | Bosco | 368,60 → 198,75 | 768 → 953 | 1692,50 → 1737,50 | 1861 → 1890 |
| Materiali | Stazione | 241,60 → 277,00 | 705 → 468 | 1807,50 → 1771,00 | 1857 → 1811 |
| Materiali | Saxner | 267,60 → 300,30 | 866 → 1482 | 1877,50 → 1797,50 | 1946 → 1912 |

A scena ferma, 21 coppie per ogni serie. Differenza B meno A in ms, mediana e intervallo dal primo al terzo quartile. Un valore negativo indica B più veloce.

| Prova | Luogo | Serie 1 | Serie 2 | Serie 3 |
|---|---|---:|---:|---:|
| Ombre | Festa | 2,09 [-4,15 … 4,10] | -2,77 [-10,69 … 0,99] | -1,26 [-5,40 … 2,31] |
| Ombre | Bosco | 0,52 [-1,34 … 4,05] | -1,38 [-4,05 … 1,90] | 0,36 [-1,42 … 1,58] |
| Ombre | Stazione | 0,44 [-2,36 … 14,35] | -2,22 [-3,21 … 1,20] | 2,23 [-1,24 … 3,80] |
| Ombre | Saxner | 1,03 [-0,93 … 4,68] | 0,89 [-0,51 … 2,80] | -0,09 [-2,98 … 4,97] |
| Materiali | Festa | -0,54 [-2,64 … 4,18] | -1,41 [-3,72 … 1,41] | -0,12 [-1,83 … 5,76] |
| Materiali | Bosco | -1,42 [-5,87 … 3,10] | 0,52 [-1,65 … 1,71] | 0,66 [-0,53 … 3,30] |
| Materiali | Stazione | 1,34 [-11,67 … 10,32] | 1,47 [-5,12 … 3,59] | 0,59 [-2,58 … 3,77] |
| Materiali | Saxner | 0,44 [-1,08 … 2,87] | 0,63 [-0,82 … 2,04] | -0,11 [-1,47 … 1,33] |

Confronto RGBA sul fotogramma WebGL prima della compressione JPEG. A ogni inquadratura il tempo del gioco resta bloccato per le tre letture A, B, A. Su 3.494.400 pixel le colonne centrali riportano i pixel diversi A/B e i pixel diversi fra le due letture A/A di controllo. L'ultima colonna riporta i triangoli evitati nella mappa vicina per le ombre, i disegni col materiale in esame per i materiali, da fermi e in moto.

| Prova | Luogo | Fermo A/B e A/A | Moto A/B e A/A | Fermo e moto |
|---|---|---:|---:|---:|
| Ombre | Festa | 18762 / 18770 | 4902 / 4908 | 318.746 / 122.951 |
| Ombre | Bosco | 5476 / 4740 | 7053 / 6589 | 810 / 810 |
| Ombre | Stazione | 49 / 151 | 127 / 72 | 2280 / 4502 |
| Ombre | Saxner | 13 / 14 | 107 / 120 | 16.204 / 19.032 |
| Materiali | Festa | 975 / 986 | 1876 / 1880 | 9 / 9 |
| Materiali | Bosco | 4941 / 5357 | 5732 / 6142 | 0 / 0 |
| Materiali | Stazione | 170 / 64 | 299 / 70 | 12 / 12 |
| Materiali | Saxner | 19 / 16 | 149 / 156 | 0 / 0 |

### Esito

- Le azioni risultano rosse. Il controllo esatto del fotogramma fallisce anche ripetendo il disegno A senza cambiare calcoli. Per le ombre alla festa ho ripetuto la misura insieme alla seconda esecuzione dopo la perdita iniziale del contesto Metal. Ho mantenuto separate le due varianti.
- Ho scartato l'intera prima serie in movimento delle ombre a Saxner e dei materiali in stazione. All'avvio di A1 Chrome registrava una tela di 1024×712, anche se la finestra era a 2560×1365.
- Alla festa la geometria arriva a poco a poco. Nel test delle ombre la prima A del primo giro disegna 4,29 milioni di triangoli, quella del secondo 9,51 e quella del terzo 12,44. Compensare la differenza di carico è importante per valutare i tempi. Sulla foto ferma si evitano 318.746 triangoli sui 4.916.066 dell'ombra vicina. Anche così, l'intervallo centrale dei tempi a coppie passa per lo zero. Nelle due prove della festa la pausa massima osservata è di 2.227 ms e Chrome misura fino a 2.421 MB di memoria JavaScript.
- **Scartati entrambi gli interventi.** Nei confronti a coppie delle ombre gli intervalli includono lo zero. Sui materiali la stazione attiva 12 disegni da vicino. La GPU in movimento sembra più rapida, ma la mediana delle coppie a scena ferma peggiora in tutte e tre le serie e in moto cambiano 299 pixel contro i 70 del controllo. Le inquadrature di bosco e Saxner in questa prova mostrano zero disegni col materiale in esame. Le loro oscillazioni danno una misura del rumore di fondo. Nel gioco restano i calcoli e le impostazioni originali.
- Superate su `49c5b049` e su `cd5595b6` le prove Node con `--expose-gc` per `passate-svelte`, `fasce-gente`, `gente-campo`, `ordine-triangoli`, `rocce-piano`, `natura-3d`, `impostazioni` e `una-copia`. Sul Mac di Saxner nel primo giro è passata anche `impostazioni-gioco` in Chrome.
- I confronti sono ripetibili dai commit di misura tramite `prove/fluido-nuvola.txt` con `GRUPPO` da 1 a 4. Le foto e i dati JSON sono negli allegati `fluido-1`…`fluido-4` delle azioni collegate sopra. Per la sola festa, il prefisso `bordo-` nella seconda esecuzione indica le ombre. Restano da verificare sul PC le cause dei rallentamenti nel bosco e alla festa, la preparazione dei programmi grafici e le copie in memoria durante i passaggi successivi.

## Ultra, giacconi riposti alla festa del 28 dicembre 2026

**Solo Mac virtuali di GitHub, ANGLE Metal su Apple Paravirtual device.** Per stabilire se si raggiungono i 45 FPS sul PC serve la misura sulla Radeon 890M a 28 W. Il budget per ogni fotogramma è 22,22 ms.

Alla Ratschingser Stub'n, l'arrivo delle maglie dettagliate continua ben oltre il primo passaggio. Quando il gruppo si prepara a eventuali nevicate, `preparaGiubbotto` aggiunge in coda agli indici anche un giaccone e un cappuccio. Sul terrazzo isolato con le opzioni Ultra ho contato 25 persone con il ricambio su 72. Anche a vestito riposto la GPU anima tutti quei vertici, poi `NASCOSTO` li azzera.

Ho provato ad accorciare l'intervallo degli indici solo durante il disegno dei corpi singoli asciutti e a ricambio completamente riposto, ripristinandolo subito dopo. La vista usa la fascia del momento e le ombre conservano `ombraCorta`. Il primo movimento per indossare la giacca o la neve sul tessuto riattivano il calcolo completo. Rimangono invariati geometrie, ossa, distanze, materiali, indici, chiamate e impostazioni.

- `node prove/giacche-di-riserva.mjs` controlla ogni indice di tre corpi su tutte le fasce, sia per l'occhio sia per l'ombra. A giaccone riposto i triangoli esclusi sono 31.819 per la giacca liscia e 37.861 per il piumino al dettaglio massimo, rispettivamente 6.869 e 12.520 nella fascia più corta e 2.567 e 3.426 nel modello medio.
- Su Linux ho letto le uscite GLSL prima della proiezione con transform feedback in Mesa software. Per il DJ e il montanaro con quattro pose, nelle due passate, tutti i 295.912 vertici di riserva controllati finiscono esattamente all'origine. A giacca indossata le superfici tornano estese.
- [Confronto WebGL su Mac](https://github.com/mengo1234/spigolo/actions/runs/52373829399), base `fc400c49`. Il ramo di sola misura `claude/fluido-codex-ultra55` conserva la prova `9d31275b` e l'esecuzione `db16d7dd`. I quattro gruppi di `prove/fluido-nuvola.txt` misurano festa, bosco, stazione e Saxner. Risoluzione effettiva 2560×1365, Ultra, quattro campioni, upscaling spento.

Dopo il riscaldamento, tre serie A B B A con 10 secondi per tratto nella stessa pagina. A invia tutti gli indici iniziali, B salta il ricambio inattivo. La tabella riporta le mediane delle letture A e B. Fra parentesi il numero di serie complete. Il tempo GPU e quello CPU sono mediane per tratto. Gli FPS derivano dal tempo totale dei fotogrammi.

| Prova | Luogo | GPU ms | CPU ms | FPS | FPS dell’1% più lento |
|---|---|---:|---:|---:|---:|
| Giacche | Festa (2) | 254,19 → 251,92 | 98,65 → 81,05 | 3,65 → 3,72 | 2,11 → 2,21 |
| Giacche | Bosco (3) | 148,22 → 147,30 | 45,50 → 44,20 | 5,51 → 5,71 | 1,19 → 2,17 |
| Giacche | Stazione (3) | 118,56 → 118,69 | 24,95 → 28,20 | 8,18 → 8,27 | 5,97 → 5,13 |
| Giacche | Saxner (3) | 78,75 → 81,44 | 37,55 → 39,40 | 8,21 → 7,88 | 2,67 → 1,87 |

Per la festa, ogni cella riporta ms GPU e FPS nell'ordine effettivo di esecuzione.

| Prova | Passaggio | A1 | B1 | B2 | A2 |
|---|---|---:|---:|---:|---:|
| Giacche | 2 | 241,84 / 3,69 | 246,20 / 3,66 | 250,45 / 3,36 | 253,18 / 3,61 |
| Giacche | 3 | 261,46 / 3,25 | 253,38 / 3,79 | 254,66 / 3,79 | 255,20 / 3,80 |

Scatti e memoria durante i giri. Per ogni tratto ho preso il tempo del fotogramma più lento e la memoria JavaScript a fine prova. La misura di Chrome `usedJSHeapSize` esclude parte della memoria della pagina e le risorse della GPU. Il tempo peggiore documenta una pausa senza identificarne la causa.

| Prova | Luogo | Mediana dei massimi, ms | Peggior fotogramma, ms | JS mediano, MB | JS massimo, MB |
|---|---|---:|---:|---:|---:|
| Giacche | Festa | 477,05 → 467,95 | 1025 → 869 | 2205,50 → 2267,50 | 2250 → 2295 |
| Giacche | Bosco | 850,60 → 541,15 | 1187 → 1786 | 1640,50 → 1626,50 | 1684 → 1663 |
| Giacche | Stazione | 167,45 → 195,50 | 500 → 234 | 1753,00 → 1781,00 | 2018 → 2130 |
| Giacche | Saxner | 376,15 → 533,35 | 600 → 785 | 1871,50 → 1807,00 | 1918 → 1941 |

A scena ferma, 25 coppie per ogni serie. Differenza B meno A in ms, mediana e intervallo dal primo al terzo quartile. Un valore negativo indica B più veloce.

| Prova | Luogo | Serie 1 | Serie 2 | Serie 3 |
|---|---|---:|---:|---:|
| Giacche | Festa | -1,88 [-6,49 … 2,98] | -0,71 [-6,71 … 3,40] | 0,11 [-3,79 … 3,05] |
| Giacche | Bosco | 0,61 [-3,28 … 3,11] | 0,58 [-1,76 … 1,68] | -0,82 [-5,43 … 2,48] |
| Giacche | Stazione | -0,85 [-3,73 … 3,19] | -1,42 [-2,99 … 1,36] | 1,92 [-0,85 … 4,29] |
| Giacche | Saxner | -1,00 [-3,14 … 1,50] | -0,18 [-4,15 … 2,20] | -1,35 [-2,46 … 0,36] |

Confronto RGBA sul fotogramma WebGL prima della compressione JPEG. A ogni inquadratura il tempo del gioco resta bloccato per le tre letture A, B, A. Su 3.494.400 pixel le colonne centrali riportano i pixel diversi A/B e i pixel diversi fra le due letture A/A di controllo. L'ultima colonna conta quanti triangoli dei corpi si evitano in totale tra vista e mappa delle ombre vicine, da fermi e in moto.

| Prova | Luogo | Fermo A/B e A/A | Moto A/B e A/A | Fermo e moto |
|---|---|---:|---:|---:|
| Giacche | Festa | 10 / 13 | 13 / 14 | 301.056 / 301.056 |
| Giacche | Bosco | 6526 / 6043 | 7616 / 6210 | 0 / 0 |
| Giacche | Stazione | 72 / 10 | 10 / 19 | 0 / 0 |
| Giacche | Saxner | 14 / 16 | 84 / 70 | 0 / 0 |

Dettaglio nelle sole viste in cui cambia il conteggio. Le ultime due colonne riportano i triangoli risparmiati sulle persone e su tutto il resto della scena.

| Luogo | Foto | Corpi in vista | Corpi nelle ombre | Risparmio corpi | Resto |
|---|---|---:|---:|---:|---:|
| Festa | fermo | 2.905.689 → 2.719.636 | 1.853.223 → 1.738.220 | 301.056 | 0 |
| Festa | moto | 2.870.496 → 2.684.443 | 1.863.470 → 1.748.467 | 301.056 | 0 |

### Decisione

**Prova scartata.** Alla festa si evitano 186.053 triangoli nella vista e 115.003 nelle ombre per ciascuna delle due foto. Il vantaggio nei tempi resta dentro le oscillazioni della misura. Nelle tre serie a coppie della festa le differenze mediane sono −1,88, −0,71 e +0,11 ms, tutte con quartili a cavallo dello zero. Nel secondo passaggio gli FPS scendono, nel terzo salgono. A Saxner, alla stazione e nel bosco i confronti fotografici confermano che non si evita alcun triangolo. Le variazioni di tempo in quei luoghi sono una misura del rumore.

- Nella prima serie in movimento alla festa B2 non ha restituito campioni. Ho escluso tutta la serie dalle mediane. Le altre undici serie sono complete, come i dodici confronti da 25 coppie a scena ferma. Nei giri A1 della festa il totale sale da 5,29 a 9,96 e poi a 12,11 milioni di triangoli.
- I quattro gruppi di GitHub segnalano un errore al confronto esatto dei fotogrammi. Anche ripetendo il solo calcolo iniziale, A/A, cambiano dei pixel. Alla festa i pixel diversi A/B sono 10 da fermi e 13 in moto, contro 13 e 14 del controllo. Il confronto non dimostra l'identità delle immagini. Le foto e i dati sono nei quattro allegati del flusso di misura.
- Nella simulazione Node ho anche verificato che si può trovare lo stesso confine per bisezione, perché i capi di riserva sono contigui e in fondo. Sulle 50 preparazioni dei due modelli dei 25 ospiti la ricerca richiede in tutto 4,15 ms anziché 113,37 ms con la scansione iniziale. Il confronto riguarda solo il calcolo del confine introdotto dalla prova. Il gioco iniziale non fa nessuna delle due ricerche.
- Superati `giacche-di-riserva`, `neve-npc`, `giacche-pista`, `passate-svelte`, `fasce-gente`, `gente-campo`, `ordine-triangoli`, `rocce-piano`, `natura-3d`, `impostazioni`, `una-copia` con `--expose-gc` e `impostazioni-gioco` sul Mac. Una prova aggiuntiva, `cappucci-giacca.mjs`, si ferma alla riga 44 con identico errore su `fc400c49` e sulla variante. Va verificata a parte l'intersezione della fodera con il bordo alla nuca.
- A persone: nel prototipo `src/persone.js` aggancia `src/giacche-di-riserva.js` solo in `costruisci()`. La versione di gioco conserva il codice iniziale. Per proseguire servono i tempi sulla Radeon 890M, comprese le pause durante l'arrivo delle geometrie.

## Ultra, conservare il canale alfa sui bordi del 28 dicembre 2026

**Mac virtuali di GitHub, ANGLE Metal.** Per i 45 FPS sul PC con Radeon 890M a 28 W servono misure di 22,22 ms o meno sia sulla GPU sia sulla CPU di quel PC. Questi tempi sono del Mac.

Alla festa e nel bosco i materiali opachi con bordi sfumati, fra cui corpi e chiome, usano le impostazioni `BORDI` di `src/paesaggio-misure.js`. L'alfa decide quanti dei quattro campioni coprire. Sui campioni coperti si vuole il colore nuovo e il vecchio valore di alfa, quello letto per i riflessi. Ho confrontato due modi di ottenerli.

- **A, iniziale.** La scheda combina il nuovo colore moltiplicato per 1 con il vecchio moltiplicato per 0. Per l'alfa fa il contrario.
- **B, prova.** La scheda scrive solo rosso, verde e blu, senza mescola. La maschera protegge l'alfa. Lo stesso stato resta valido per più disegni consecutivi. Ombre, vetri, materiali con mescola diversa e bersagli che non hanno quattro campioni seguono il percorso iniziale.

In Node, con la classe WebGLState di Three e un registro al posto del driver, il numero di comandi di stato per 128 oggetti consecutivi fra due oggetti opachi comuni passa da 6 a 4. La prova copre anche il ripristino prima di vetri, pulizia, blocco e azzeramento delle maschere, cambio del bersaglio, eccezioni e rimozione dell'innesto. Nella verifica separata in Mesa software con quattro campioni, uno, quattro e sedici strati sovrapposti, sia in RGBA8 sia in RGBA16F, coincidono tutti i canali dei 983.040 pixel risolti. La verifica riguarda la composizione fra strati e non misura la velocità.

[Confronto WebGL](https://github.com/mengo1234/spigolo/actions/runs/52380746932), base `1e204c16`, ramo di sola misura `claude/fluido-codex-ultra56`, prototipo `7b89413e`, copione `66fc8e7d`. Il copione `prove/bordi-mac.mjs` usa il gioco di `giro-fluido` nella stessa scheda, Ultra, 2560×1365, quattro campioni e upscaling spento. Per ogni luogo misura tre serie A B B A con dieci secondi a tratto. La tabella riporta le mediane delle letture A e B. Tra parentesi il numero di serie complete.

| Luogo | GPU ms | CPU ms | FPS | FPS dell’1% più lento |
|---|---:|---:|---:|---:|
| Festa (2) | 261,30 → 199,17 | 108,65 → 111,55 | 3,47 → 4,16 | 2,03 → 2,39 |
| Bosco (3) | 149,60 → 87,77 | 37,45 → 36,40 | 6,07 → 10,02 | 2,46 → 3,26 |
| Stazione (3) | 124,06 → 95,28 | 47,10 → 36,50 | 7,03 → 9,16 | 3,93 → 4,37 |
| Saxner (3) | 79,92 → 79,45 | 42,00 → 49,00 | 7,70 → 7,88 | 2,04 → 3,09 |

Tempi GPU in ms e FPS nelle singole serie in movimento, in ordine di esecuzione.

| Luogo | Giro | A1 | B1 | B2 | A2 |
|---|---:|---:|---:|---:|---:|
| Festa | 2 | 244,45 / 3,70 | 198,02 / 4,38 | 199,08 / 3,99 | 268,04 / 2,56 |
| Festa | 3 | 260,48 / 3,47 | 199,26 / 4,32 | 204,01 / 3,87 | 262,12 / 3,47 |
| Bosco | 1 | 143,26 / 5,72 | 85,96 / 8,62 | 93,75 / 4,85 | 149,14 / 6,08 |
| Bosco | 2 | 149,43 / 6,05 | 87,42 / 10,14 | 86,99 / 11,39 | 150,95 / 6,53 |
| Bosco | 3 | 149,76 / 6,62 | 88,12 / 11,24 | 90,67 / 9,90 | 151,35 / 6,06 |

Durata dei fotogrammi peggiori e memoria JavaScript di fine tratto misurata con Chrome. La memoria esclude le risorse della GPU.

| Luogo | Mediana dei massimi, ms | Peggiore, ms | JS mediano, MB | JS massimo, MB |
|---|---:|---:|---:|---:|
| Festa | 492,75 → 423,00 | 1169 → 503 | 2176,00 → 2210,50 | 2293 → 2327 |
| Bosco | 418,80 → 418,55 | 1293 → 1055 | 1720,00 → 1713,50 | 1778 → 1771 |
| Stazione | 255,30 → 232,80 | 1439 → 567 | 1726,00 → 1744,00 | 1800 → 1922 |
| Saxner | 533,65 → 325,65 | 900 → 600 | 1812,50 → 1804,00 | 1882 → 1875 |

A scena ferma ho alternato 25 coppie A/B e B/A per serie. Differenza B meno A, in ms GPU. Mediana e intervallo dal primo al terzo quartile. Un valore negativo indica B più veloce.

| Luogo | Serie 1 | Serie 2 | Serie 3 |
|---|---:|---:|---:|
| Festa | -59,73 [-62,07 … -50,21] | -69,83 [-77,01 … -63,04] | -69,13 [-71,44 … -62,34] |
| Bosco | -50,71 [-54,04 … -43,17] | -54,17 [-57,41 … -49,99] | -53,58 [-58,50 … -49,66] |
| Stazione | -28,19 [-32,56 … -25,68] | -28,21 [-34,60 … -22,20] | -27,96 [-29,46 … -25,37] |
| Saxner | 0,78 [-1,42 … 3,58] | -0,54 [-2,89 … 2,77] | -0,57 [-2,65 … 1,00] |

Confronto RGBA sulla tela WebGL prima della compressione JPEG. Sullo stesso istante confronto A/B/A, fermo e in movimento. Ogni terna indica il numero di pixel differenti su 3.494.400, quelli che cambiano di oltre tre livelli e il massimo scarto su 255.

| Luogo | Foto | A/B | Controllo A/A | Alfa diversi A/B |
|---|---:|---:|---:|---:|
| Festa | fermo | 798 / 90 / 133 | 105 / 17 / 101 | 0 |
| Festa | moto | 668 / 111 / 128 | 168 / 23 / 39 | 0 |
| Bosco | fermo | 22.512 / 1512 / 103 | 6000 / 826 / 70 | 0 |
| Bosco | moto | 25.836 / 1664 / 109 | 7068 / 890 / 109 | 0 |
| Stazione | fermo | 2832 / 177 / 141 | 70 / 5 / 72 | 0 |
| Stazione | moto | 5334 / 413 / 203 | 121 / 7 / 47 | 0 |
| Saxner | fermo | 15 / 0 / 1 | 14 / 0 / 1 | 0 |
| Saxner | moto | 204 / 1 / 9 | 207 / 4 / 10 | 0 |

Numero di triangoli e chiamate per ciascuna terna. Per B si contano inoltre le applicazioni della maschera ai materiali e i relativi blocchi consecutivi.

| Luogo | Foto | Triangoli A/B/A | Chiamate A/B/A | Materiali | Blocchi |
|---|---:|---:|---:|---:|---:|
| Festa | fermo | 12.354.168 / 12.311.328 / 12.285.277 | 1061 / 1061 / 1061 | 145 | 7 |
| Festa | moto | 12.557.259 / 12.557.259 / 12.557.259 | 1087 / 1087 / 1087 | 145 | 7 |
| Bosco | fermo | 3.948.660 / 3.948.660 / 3.948.660 | 468 / 468 / 468 | 98 | 5 |
| Bosco | moto | 4.013.750 / 4.013.750 / 4.013.750 | 503 / 503 / 503 | 96 | 5 |
| Stazione | fermo | 7.284.234 / 7.284.234 / 7.284.234 | 544 / 544 / 544 | 67 | 5 |
| Stazione | moto | 7.250.812 / 7.250.812 / 7.250.812 | 532 / 532 / 532 | 68 | 5 |
| Saxner | fermo | 2.076.481 / 2.076.481 / 2.076.481 | 260 / 260 / 260 | 40 | 4 |
| Saxner | moto | 2.530.586 / 2.530.586 / 2.530.586 | 403 / 403 / 403 | 66 | 5 |

### Interpretazione e limiti

Nel bosco e alla stazione i tre confronti a scena ferma confermano il vantaggio anche limitando le coppie a quelle con lo stesso numero di triangoli e chiamate. Su 39 coppie così selezionate nel bosco le tre mediane sono −50,67, −54,00 e −54,28 ms. Su 56 alla stazione sono −26,18, −28,21 e −28,01 ms. A Saxner tutte le serie ferme scavalcano lo zero fra i due quartili, quindi non rivendico un guadagno su quel tratto. Resta il problema delle pause lunghe. Ad esempio, in B nel bosco il peggior fotogramma dura ancora 1.055 ms.

Ho controllato i confronti anche in ritagli a piena risoluzione. Nel bosco e alla stazione le coppie mostrano le stesse sagome, ombre sulla neve, riflessi e trasparenze, compresi i rami sul cielo vicino alla cabina e alla segnaletica. I pixel RGB non coincidono. A/B cambia più di A/A, soprattutto lungo i contorni fini degli alberi. Nel bosco in moto lo scarto massimo fra canali mediato su tutto il fotogramma è circa 0,014 livelli su 255. In quella foto lo 0,048% dei pixel supera tre livelli. Gli zeri dell'alfa in tabella riguardano solo la tela finale. Il test indipendente su Mesa verifica anche l'alfa fra gli strati, ma non può certificare l'interno del bersaglio HDR sul Mac.

Il [primo tentativo alla festa](https://github.com/mengo1234/spigolo/actions/runs/52380746932/job/162020338190) si è interrotto per l'uscita del processo GPU di Chrome con codice 6 e perdita del contesto WebGL. È accaduto durante A2, al ritorno al percorso iniziale dopo B1 e B2. Le prime letture A1, B1 e B2 avevano 4,91, 6,96 e 8,78 milioni di triangoli. Ho escluso questa serie incompleta. I log di ANGLE segnalavano già prima di B il superamento del limite della cache delle pipeline e il diario riporta perdite nello stesso luogo in prove precedenti. Questi indizi non bastano a stabilire la causa.

La [ripetizione della sola festa](https://github.com/mengo1234/spigolo/actions/runs/52380746932/job/162034032161) si è conclusa senza un'altra perdita del contesto. Il primo B2 non ha restituito fotogrammi. Non è possibile escludere un blocco durante il caricamento. Ho escluso dalle mediane in movimento tutta la prima serie, compresi i suoi massimi. I passaggi 2 e 3 sono completi. Nelle tre serie separate a scena ferma il guadagno si conferma anche sulle 34 coppie con identico numero di triangoli e chiamate. Le mediane sono −53,73, −69,83 e −70,95 ms.

Alla festa la foto in movimento ha lo stesso numero di triangoli in A/B/A. Da fermi il numero cambia anche al ritorno ad A, quindi il confronto statico non isola alla perfezione la sola modifica dei bordi. Ho controllato i pantaloni dei ballerini in controluce sulle scalette, i riflessi sugli abiti e l'ombra sotto la terrazza. Non ho rilevato un peggioramento visibile. I quattro fogli `bordi-{festa,bosco,stazione,saxner}.jpg` conservano coppie a piena risoluzione. Rimangono da verificare la stabilità su un Mac fisico, il comportamento della Radeon 890M a 28 W e i 45 FPS. Le misure sul Mac virtuale non raggiungono 45 FPS in nessuna delle quattro scene.

### Ambito e ripetizione

A scena: due righe in `src/scena.js` richiamano `src/bordi-rgb.js` dopo il riconoscimento del dispositivo. L'attivazione automatica è circoscritta a Chrome desktop con ANGLE Metal e alla foto con quattro campioni, colore a mezza precisione e texture di profondità. La misura del ramo sperimentale usava il solo criterio dei quattro campioni. In gioco escludo le miniature e le foto secondarie. Dopo un cambio di bersaglio, il primo altro materiale o la prima cancellazione del colore ripristina la maschera normale. Nessun cambio a qualità, camera, movimento dei personaggi, shader o animazione degli alberi.

Alla perdita del contesto WebGL i gestori si sganciano senza inviare comandi alla scheda grafica. Il nuovo stato WebGL non riusa quello precedente. Per l'eventuale ricarica della pagina prevista da `una-copia.js`, sulla stessa scheda del browser conservo un solo bit di stato in `sessionStorage`. Dopo una perdita riparte il percorso ordinario. Se la memoria è bloccata al primo avvio, resta il percorso ordinario. Se il permesso viene revocato a gioco in corso, lo sgancio funziona ma non è garantita la conservazione del bit.

Le prove `bordi-rgb`, `passate-svelte`, `fasce-gente`, `gente-campo`, `ordine-triangoli`, `rocce-piano`, `natura-3d`, `impostazioni` e `una-copia` sono passate con `node --expose-gc` sul prototipo e sul ramo di integrazione. La prova `impostazioni-gioco` è passata sul Mac nel gruppo Saxner. I limiti aggiuntivi di attivazione, il ripristino dopo perdita e i casi di memoria bloccata sono verificati in Node. Le misure Mac riguardano il prototipo.

Sul PC con Radeon la variante resta confinata alle prove. Per misurarla, dal Git Bash nella copia di lavoro, riservare il turno della scheda e avviare Vite sulla porta 5410. Aprire un solo Chrome con `PORTA=5410 APRE=ultra node prove/giro-fluido.mjs apri`. Nella seconda shell usare `PORTA=5410 node prove/bordi-mac.mjs serie bosco`. Lo stesso copione accetta `festa`, `stazione` e `saxner`. Numeri e foto si trovano sotto `prove/uscite/fluido/`. Alla fine chiudere con `PORTA=5410 node prove/giro-fluido.mjs chiudi`, arrestare Vite e rilasciare il turno.

## iPhone: si carica e poi cade (28 dicembre 2026) — APERTO

- L'utente: su iPhone il gioco si carica e poi cade; sul Pixel 10 Pro XL l'immagine sembra sgranata.
- **Riprodotto** in Safari su un iPhone simulato (`.github/workflows/iphone.yml`, `prove/iphone-nuvola.sh`): la scheda si stacca (webglcontextlost) mentre si prepara Racines e all'apertura del sipario, quasi sempre dopo un blocco di 15-37 secondi. Succede anche con la versione del 27 mattina: non è un guasto di oggi. Il simulatore è molto più lento di un iPhone vero: non è provato che sia la stessa caduta.
- **Memoria**, vista iPhone nel Chrome del PC: pagina 1,6 GB dopo 10 secondi di pista (prima della pulizia, può esserci roba già da buttare), immagini sulla scheda 820 MB, vertici 266 MB. Chi tiene la pagina non si sa ancora: `prove/iphone-qui.mjs` lo dice, non è ancora girato.
- **Fatto**, solo iPhone (`macchina().apple`): `Scena.compila` prepara cinque programmi per volta e aspetta; dietro al sipario `Guardia.suoTurno` disegna cinque materiali mai visti per fotogramma. In Safari simulato la scheda non si è più staccata e si entra in pista (una prova sola; prima, cinque su cinque la perdevano). Su un iPhone vero non è ancora provato.
- **Scartato**: `unaCopia` sul telefono. Persa la scheda non restano i vertici per riprendersi, e la pagina si ricarica a ripetizione.
- **Telefono senza fotocamera**: `Ritmo.metro` chiede 30 fotogrammi e non 60, così il regolatore tiene più punti (a tavolino 1,40 per lato contro 1,12 su un telefono medio). Con la fotocamera, o se si scelgono i fotogrammi a mano, è come prima. Non ancora visto su un telefono vero.

## Zaino, memoria e movimenti sul telefono (28 dicembre 2026)

Il pacchetto non compresso si fermava perché il misuratore sostituiva i costruttori degli array. Three.js distingueva i vertici normalizzati confrontando il costruttore con quello di `Uint8Array`. La lettura della giacca falliva, i guanti non si montavano e il ciclo chiedeva `passo()` allo zaino provvisorio.

`prove/iphone-qui.mjs` conserva ora l’identità dei costruttori e toglie dal conto le tracce dei blocchi già liberati. Aspetta dieci secondi in pista a sipario aperto, esegue la pulizia e distingue il totale dei blocchi da quelli attribuiti a un punto del codice. `src/sciatore.js` conserva lo zaino precedente finché il nuovo non è pronto. Se il primo montaggio fallisce, il gruppo provvisorio segue la schiena e i guanti funzionano.

| Controllo ripetibile | Prima | Dopo |
| --- | ---: | ---: |
| `node prove/zaino-iphone.mjs`, GLTF del gioco e sonda attiva | errore alla prima lettura del giubbotto | zaino montato, 60 pose di riserva e ritorno |
| `node prove/memoria-rilievo.mjs`, copia persistente delle quote lontane | 4.202.500 byte | 0 |
| Copia delle quote vicine durante la preparazione di ciascuna carta | 2.890.384 byte | 0 |
| Risorse liberate al cambio di livello durante la preparazione | 1 su 5 | 5 su 5 |
| CPU di `Persone.passo` con 64 presenti, prova 1 | 9,49 ms | 8,38 ms |
| Stessa prova 2 | 11,82 ms | 10,96 ms |
| Stessa prova 3 | 6,67 ms | 5,41 ms |

In `src/lontano.js` e `src/rilievo.js` le carte leggono direttamente le quote originali in virgola mobile. La prova usa le dimensioni effettive di Racines con una lettura simulata, controlla tutti i valori delle quote lontane con e senza risposta della scheda e conta gli eventi di rilascio degli oggetti Three. Misura il peso dei soli duplicati. La memoria totale della scheda dipende anche dal driver e dal browser.

A persone: `src/persone-ossa.js` conserva gli indici degli arti, usa gli indici delle dita già disponibili ed evita copie temporanee durante la rotazione. Con la PR 84 aperta ho lasciato intatti `src/persone.js` e `src/movimenti.js`, compresi `fascia` e `genteNelCampo(ombraCorta(o), ...)`.

`node prove/cpu-festa.mjs prove/uscite/prima-ossa.js` confronta il codice corrente con `git show c0fb512a:src/persone-ossa.js > prove/uscite/prima-ossa.js`. Stessa scena di prova, con 26 persone vicine e 38 a distanza media. I tempi riguardano il solo calcolo delle pose e del passo in Node 24 su Linux, esclusi il disegno, il confezionamento dei vestiti e gli effetti. Ciascuna prova alterna 12 gruppi da 50 fotogrammi a 30 Hz e misura la mediana degli ultimi otto. Le matrici di tutti i presenti coincidono byte per byte a ogni controllo.

### Prove su main con il rientro di chi fugge

Con `2f8744a0` sono arrivate le pose di ritorno di Claude. Ho ripetuto i tre giri sul passo aggiornato. In millisecondi di CPU per fotogramma, 10,60 → 7,88, 14,98 → 15,32 e 9,34 → 8,48. Il secondo confronto è lievemente peggiore e i tempi sono molto variabili. Le matrici coincidono ancora esattamente a tutti i campioni. Questi tempi misurano il cambio di calcolo delle ossa, prima del lavoro sulle righe.

A persone: dopo l’arrivo di `49c5b049` ho aggiornato `passo` e `muovi` in `src/persone.js`. L’elenco dei presenti si registra all’apertura del gruppo e si azzera quando si spegne. Le impronte condividono la stessa trasformazione per gruppo. Le pose segnalano già le righe variate. Fra due pose segnalo solo i cambi di dettaglio, includendo i passaggi in dissolvenza. Restano `fascia` e `genteNelCampo(ombraCorta(o), ...)`.

| `node prove/righe-festa.mjs`, 64 persone lontane | Prima, byte richiesti | Dopo, byte richiesti |
| --- | ---: | ---: |
| Prima comparsa | 667.776 | 667.776 |
| Fotogramma senza cambi | 667.776 | 0 |
| Una persona cambia livello | 667.776 | 3.552 |
| Un cambio di livello e una posa nuova | 667.776 | 7.104 |

Il test usa il caricatore WebGL di Three.js. Conta le righe consegnate a `texSubImage2D` e verifica i loro indici. La chiamata al driver è simulata in Node. Quando nello stesso quadro cambiano più di venti righe, si invia ancora tutta la texture.

### Telefono e memoria

Con `FOTO_PUNTI=1 VISTA=piedi node prove/impostazioni-gioco.mjs` la scena resta ferma e la prova legge la larghezza e l’altezza effettive del buffer WebGL. Ho usato lo stesso livello medio per simulare una cadenza di 30 Hz senza fotocamera e con comandi a levette. È una verifica del cambiamento di `Ritmo.metro` già su main.

| Vista di 412 × 915, carico simulato | [Metro precedente](../prove/fogli/ritmo-telefono-prima.png) | [Metro attuale](../prove/fogli/ritmo-telefono-dopo.png) |
| --- | ---: | ---: |
| Dimensioni disegnate | 461 × 1.024 | 576 × 1.281 |
| Punti effettivi | 472.064 | 737.856 |

Le due foto, prese sulla pista con Chrome sul Mac, mostrano un aumento del 56,3% dei punti. Va ancora verificato quanto regga il Pixel 10 Pro XL vero, in particolare a caldo. L’impostazione manuale e la fotocamera conservano la propria regolazione.

Su [Chrome del Mac in vista iPhone](https://github.com/mengo1234/spigolo/actions/runs/52356994670), dopo due pulizie il contatore dei blocchi passa da 193 MiB in copertina a 1.093 MiB a dieci secondi in pista, con 118 MiB di oggetti e 15 MiB di pagina. Solo 634 MiB di blocchi sono attribuibili nello script. Spiccano le stazioni con 136,6 MiB di forme accorpate, le versioni vicine e lontane degli impianti con 85,2 MiB e le parti in movimento con 66 MiB. Il dato precedente di 1,6 GB era prima della pulizia su un altro computer, quindi non consente di calcolare un risparmio. Non ho attivato `unaCopia` sul telefono.

[Prima serie di tre simulazioni Safari](https://github.com/mengo1234/spigolo/actions/runs/52353641639), con il controllo dello zaino e prima delle correzioni di memoria. Tutti e tre gli iPhone simulati raggiungono la discesa dopo il sipario. Il primo perde il contesto grafico in copertina e il secondo durante il caricamento, poi entrambi si riprendono. Solo il terzo non lo perde mai. Lì la sonda stima 780 MiB di immagini e 105 MiB di vertici alla fine. In `prove/iphone-servi.mjs` elimino ora dal conto gli identificativi della scheda persa e segnalo il ripristino. Le stime precedenti al cambio non sono affidabili dopo una perdita.

A persone: nel secondo caso, appena prima della perdita, Safari segnala un errore in `getImageData` durante la produzione del filato. In `src/copricapi.js` riuso i pixel letti per il colore e conservo sulla stessa texture il rilievo nel rosso e la ruvidità nel verde. La tela viene liberata subito. Con tutti e tre i materiali caricati, i dati di base per 2.097.152 punti passano da 24 a 12 MiB. `node prove/memoria-copricapi.mjs` confronta tutti i canali su disegni di prova di pari dimensione. L’avviso da solo non identifica la causa della perdita.

### Tre giri su Mac

[Misura su Mac in prestito](https://github.com/mengo1234/spigolo/actions/runs/52356994670), grafica Apple paravirtualizzata, Ultra a 1.920 × 1.080 senza ingrandimento. Giri da dieci secondi per posto sulla versione con le ossa e le carte aggiornate, prima del risparmio sulle trame e sulle righe.

| Posto | Giro 1, fps | Giro 2, fps | Giro 3, fps |
| --- | ---: | ---: | ---: |
| Saxner | 5,3 | 7,3 | 5,9 |
| Bosco | 6,9 | 8,1 | 6,4 |
| Stazione | 7,1 | 7,9 | 7,1 |
| Festa | 2,8 | 2,8 | 4,4 |

I 30–45 fps restano lontani su questa macchina. Il cloud non ha una Radeon 890M. Restano da effettuare i tre giri sulla scheda richiesta e le verifiche di stabilità su un iPhone vero.

### Verifiche finali

Ho unito `cd5595b6` con le nuove pose dei rifugi e controllato i due build, normale e senza compressione. Superate 30 prove Node, comprese `giacche-pista`, `contatto-sci`, `una-copia` con `--expose-gc`, i gesti al tavolo, l’uscita e il rientro dei gruppi. Sul passo con le nuove pose la mediana nel confronto delle sole ossa è stata 7,62 → 6,99 ms per fotogramma. Le matrici coincidono.

[Seconda serie su Mac](https://github.com/mengo1234/spigolo/actions/runs/52360679310) con tutte le modifiche di questo ramo prima dell’arrivo di `cd5595b6`. Le quattro combinazioni di `prova-scheda-gioco` e `impostazioni-gioco` con `VISTA=pc` e `VISTA=piedi` passano di nuovo. Il confronto delle immagini restituisce ancora 472.064 e 737.856 punti.

| Chrome su Mac in vista iPhone, dopo due pulizie a dieci secondi in pista | Blocchi | Oggetti | Pagina |
| --- | ---: | ---: | ---: |
| Prima serie | 1.093 MiB | 118 MiB | 15 MiB |
| Seconda serie | 1.113 MiB | 120 MiB | 15 MiB |

I due Mac virtuali caricano quantità diverse di dati. I contatori delle singole risorse verificano il risparmio delle copie e dei canali, ma sul totale si osservano 20 MiB in più. Il problema della memoria in pista resta aperto. Le due voci principali delle stazioni danno ancora 96,3 + 40,3 MiB.

[Seconda serie Safari sul simulatore](https://github.com/mengo1234/spigolo/actions/runs/52359058499), sul codice del gioco di `e4279808`. Il simulatore 2 è scaduto nell’apertura dell’indirizzo locale prima di chiedere il gioco. Ho ripetuto solo quel lavoro.

| Simulatore | Secondi osservati in discesa | Perdite della scheda | Ripristini |
| --- | ---: | ---: | ---: |
| 1 | 102 | 0 | 0 |
| 2, secondo tentativo | 94 | 4 | 4 |
| 3 | 201 | 2 | 2 |

Il tempo osservato è la distanza tra il primo e l’ultimo stato di sci a sipario aperto. Nel secondo tentativo del simulatore 2 l’ultima perdita avviene già in pista. Nel terzo avvio la scheda si stacca alla scelta e durante il caricamento, dopo blocchi di circa 15 e 16 secondi. Resta da verificare la tenuta in Safari sul dispositivo.

## Safari, dal primo disegno alla pista (28 dicembre 2026)

A scena: ho toccato solo l’avvio su iPhone e la memoria dei programmi in `src/scena.js` e `src/guardia.js`. Ho conservato i fine riga di ciascun file. Il lavoro di nitidezza su `d6434e78` entra nel ramo separato di prova su Mac.

Il limite di cinque programmi per volta valeva per una chiamata, ma Racines, l’abbigliamento e gli attrezzi potevano sovrapporre più chiamate. Il primo fotogramma di copertina disegnava subito tutti i materiali. Se Safari perdeva il contesto, Three.js ricreava i programmi, mentre `Guardia` considerava ancora pronti i materiali della vecchia scheda.

- `src/avvio-iphone.js` mette in fila le richieste di preparazione della scena. La copertina, a tela nascosta, prova al massimo cinque nuovi materiali per quadro. Se nel frattempo parte una lezione o si apre il guardaroba, la copertina lascia subito il posto alla posa reale.
- All’arrivo dei pezzi di Racines si evita la compilazione anticipata e ripetuta di tutta la montagna. I programmi della scena si preparano in `arreda`. Le immagini arrivano sulla scheda quando le chiede un materiale in campo, anche per le ombre. Il passaggio dietro al sipario prepara quattro materiali per quadro anziché sei. Nessuna modifica ai livelli, alla risoluzione scelta, ai movimenti o al riconoscimento del corpo.
- Al ripristino si scartano gli indici dei programmi e delle trame, il segnale di fine lavoro e le liste relative alla vecchia scheda. Un gruppo interrotto ricomincia. La copia dei vertici per il ripristino resta in memoria.

### Misure nel simulatore

[Serie precedente](https://github.com/mengo1234/spigolo/actions/runs/52359058499) sul codice di gioco di `e4279808`. [Nuova serie](https://github.com/mengo1234/spigolo/actions/runs/52373557719) su `25e71364` partito da `fc400c49`. Entrambe le volte il simulatore 2 è scaduto una volta in `simctl openurl` senza raggiungere il server, quindi ho rilanciato il singolo lavoro. Il controllo aggiunto poi in `13b411ad` riguarda solo chi passa a un’altra modalità prima di vedere la copertina.

| Serie e prova | Perdite / ripristini | Blocco massimo copertina e scelta | Immagini / vertici in pista, MiB | Secondi dalla pagina alla pista | Secondi osservati in pista |
| --- | ---: | ---: | ---: | ---: | ---: |
| Prima 1 | 0 / 0 | 27,0 s | 808 / 84 | 531 | 102 |
| Prima 2 | 4 / 4 | 21,4 s | 703 / 51 | 517 | 94 |
| Prima 3 | 2 / 2 | 24,7 s | 700 / 49 | 542 | 201 |
| Dopo 1 | 0 / 0 | 5,2 s | 578 / 85 | 526 | 129 |
| Dopo 2 | 0 / 0 | 7,3 s | 572 / 85 | 453 | 92 |
| Dopo 3 | 0 / 0 | 9,5 s | 582 / 85 | 449 | 93 |

Il primo stato di sci a sipario aperto usa una tela di 562 × 999. Ho letto il primo `PESO` dopo quello stato e misurato l’intervallo dall’evento `APERTA` e l’intervallo fino all’ultimo stato di sci. Per il confronto del peso sono preferibili gli avvii senza perdita, perché al ripristino i contatori ripartono da zero. Le quantità sono stime delle risorse richieste a WebGL, non misure della memoria fisica. Durante la discesa le immagini possono ancora aumentare. Le tre prove nuove raggiungono la pista senza perdite di contesto. Nella seconda resta un blocco di 27,3 s durante la preparazione e nella terza uno di 15,2 s dietro al sipario. I Mac virtualizzati sono diversi e il simulatore è lento. Serve una prova su un iPhone vero.

### Controlli ripetibili

`node prove/avvio-iphone.mjs` controlla la perdita nel mezzo della compilazione, i passaggi immediati dalla copertina e l’invio delle sole 17 immagini in vista su 73 di prova. `node prove/copertina-iphone.mjs` usa il giocatore del gioco con un driver simulato. Prepara 20 disegni in quattro quadri nascosti, poi invia tutti e 20 i disegni al primo quadro visibile e dopo la ripresa.

La cartella `src` di `451e265b`, ramo di verifica sul Mac, coincide byte per byte con quella integrata con `452690c9`. Sulla copia iPhone sono passati il build e 20 test Node inclusi `una-copia` con `--expose-gc`, `giacche-pista`, `contatto-sci` e i due test precedenti. Sul [ramo di misura integrato con nitidezza](https://github.com/mengo1234/spigolo/actions/runs/52376521658) sono passate le quattro combinazioni di `prova-scheda-gioco` e `impostazioni-gioco` in vista PC e in verticale. `comandi.mjs menu` passa in 73 s, compreso il rientro a scuola con gli sci. Il confronto a 30 Hz simulati restituisce ancora 472.064 → 737.856 punti.

Su Chrome Mac in vista iPhone a dieci secondi di pista, dopo la pulizia, la sonda misura 1.088 MiB di blocchi, 120 MiB di oggetti e 14 MiB di pagina. Nell’ultima serie precedente erano 1.113, 120 e 15. All’ultimo campione, in entrambi i casi a 314 × 608, si contano 556 MiB di immagini richieste a WebGL contro 695. Le velocità di discesa sono diverse, quindi la misura resta indicativa. La stabilità a caldo e i tempi reali di apertura richiedono ancora un iPhone fisico.

## Verifica del percorso Metal nel gioco completo, giro 58

[Prova Mac 52387879110](https://github.com/mengo1234/spigolo/actions/runs/52387879110), sorgenti src identici a 33690a8b, Chrome su ANGLE Metal virtuale, Ultra 1920 × 1080 nativo. Nel bosco rilevate 155 attivazioni RGB durante il disegno HDR. Al termine RGB e alfa sono riabilitati, nessun errore WebGL o perdita di contesto. Valutazione tecnica indipendente 9/10. Controllate cinque schermate a risoluzione piena. Alla festa la camera è fuori dalla pedana, quindi la foto dice poco sulla folla. Risultati sui tempi nella sezione Ultra56. Avventura, salite, fiato, menu, tastiera, gamepad, tocco e corpo passati. La Radeon 890M resta sul percorso precedente in attesa di misure sulla scheda reale.

## 29 dicembre · Indici del manto in Ultra, giro 62

A Claude: in aperto.js cambiano solo l'importazione di indiceNeve e la costruzione degli indici del tassello. Al controllo il ramo cadute riportava passaggi sul file ma nessuna differenza finale nel suo contenuto. Non ho toccato il rilievo, gli urti o il materiale della neve.

La topologia di un tassello dipende dalle celle per lato. Le posizioni, le normali e i dati del terreno continuano a essere calcolati per ogni tessera. I tasselli della stessa dimensione riusano l'array degli indici in sola lettura. Ciascuno conserva il proprio BufferAttribute e buffer GPU, così rimuoverne uno non invalida gli altri. A 128 × 128 celle sono 101.376 indici e 202.752 byte CPU per ogni copia evitata finché le tessere restano in memoria. Cambia anche il costo di creazione, prima con un array JS temporaneo e poi con una conversione. I millisecondi di indice-neve misurano solo quel passaggio.

Da 32 × 32 celle la visita percorre blocchi di 6 × 8 celle per riusare i vertici vicini. Le prove controllano lo stesso insieme di triangoli orientati e le cuciture. Per 8 × 8 e 16 × 16 rimangono le righe originali. Nel primo prototipo alcuni raggruppamenti di 16 × 16 aumentavano il numero di gruppi di esecuzione fino al 14,3%.

- `node prove/indice-neve.mjs` controlla anche la sequenza A/B/A su Three e i tasselli creati durante il cambio.
- `node prove/riuso62.mjs` prova 143 partizioni per ciascuna dimensione. Riduzione mediana delle trasformazioni simulate del 22,8%, 28,8% e 31,1% a 32, 64 e 128 celle. La partizione del driver reale è ignota. Questi numeri non misurano gli FPS.
- Scartato il secondo indice per le ombre della muratura della terrazza. La stima FIFO32 risparmia circa 72 mila trasformazioni con 2,4 MB in più di indici. Nessuna modifica alle ombre.
- `prove/banco62.md` descrive il controllo su 890M a 1920 × 1080 in Ultra nativo con tre serie A/B/B/A. Isola ordine e filtro. La tabella condivisa è attiva in entrambe le versioni. La macchina cloud non ha la 890M. Restano da misurare fluidità effettiva, pause e prestazioni della festa sull'hardware reale.

Sul [Mac del bosco](https://github.com/mengo1234/spigolo/actions/runs/52420108486) con il nuovo ordine degli indici, scarto medio del colore in movimento 0,01053 contro 0,01041 nella ripetizione del riferimento. Da fermo 0,00452 contro 0,00472. Nessuna differenza visibile sulla neve libera, senza equivalenza bit a bit dell'intero quadro. Solo quattro terne in movimento. Il delta GPU mediano di −5,07 ms è inferiore alla variabilità A/A di 21,11 ms. Il vantaggio verificato riguarda creazione e riuso dei dati sul processore. Sulla 890M verificare separatamente il tempo GPU.

### Ultra 63

Vedi [risultati e istruzioni](ultra63.md). Nel bosco meno triangoli e meno pause lunghe nei due confronti Mac. FPS medi senza un guadagno confermato. I risultati della festa hanno portato a conservare il percorso precedente vicino alla folla musicale. In attesa del riscontro sulla 890M.

## 30 dicembre · Il bosco a pezzi sulla 890M, in Ultra

`MISURA=1920x1080 node <…>/turno-pc.mjs <tema> --minuti 6 -- node prove/bosco-pesi.mjs <nome>`. Gioco fermo nel bosco, 67,8 ms a fotogramma; PC con altre prove aperte (10-12 processori occupati, gioco compreso), quindi il totale non fa da base: valgono le differenze a coppie, 7 giri. **Numeri provvisori**: tutte le coppie sono state prese mentre girava anche una costruzione di fluido-45 (dalle 10:35:55 alle 10:37:23). Vanno rifatte.

| Si spegne | Scheda, ms a coppie | Metà delle misure |
|---|---|---|
| metà dei punti | 26,5 | 25,4 / 28,4 |
| campioni da 4 a 1 | 11,5 | 11,1 / 13,8 |
| alberi vicini | 10,6 | 9,6 / 11,4 |
| neve per terra | 8,1 | 6,7 / 12,5 |
| tutte le ombre vicine | 6,1 | 4,1 / 8,1 |
| alberi medi | 5,8 | 5,2 / 8,1 |
| alberi lontani | 1,4 | 0,7 / 2,7 |
| gente | 0,9 | −2,0 / 7,5 |

Dentro gli alberi vicini e medi: luce 8,8, aghi 7,0, cuscini di neve 4,3, legno e resto 3,7. Si sovrappongono, non si sommano. Tutti gli alberi insieme fanno circa 18 ms: da soli non bastano per arrivare a 33.

- **Tenuto, in prova: la fascia fra vicini e medi più stretta** (`PASSAGGIO` in src/alberi.js). Lì ogni albero si disegna due volte. Con 0,35 / 0,55 sono 4,7 ms in meno (metà fra 1,4 e 6,6), ma il cembro cambia di scatto: 14,5 contro 10,5. Con 0,6 / 0,8 il tempo è lo stesso entro il rumore.
  Rimisurata alle 14:25 con 15 giri: 0,5 ms in meno, metà fra −0,6 e 1,4, e 60 mila triangoli in meno. **Non è un guadagno dimostrato**: la misura è segnata sporca (memoria scesa a 4,7 GB, processore al 98%, 142 ms a fotogramma). Si può dire solo che non si vede un costo in più.
  In discesa, a gioco fermo con la vista che avanza di 0,7 m per 36 passi: il cambio da un'immagine all'altra è uguale prima e dopo (di mezzo 29,74, massimo 42,66); fra prima e dopo la differenza massima è 0,21 su 255, con un rumore di 0,11. Dodici foto a coppie guardate: nessuna differenza a occhio. È una discesa sola, in un posto solo: il cembro folto da 30 a 42 m resta il punto debole (13,0 contro 10,5 nello studio). Per tornare com'era: `PASSAGGIO` a 1 e 1.
- **Scartato: nella carta delle ombre solo gli alberi che ci cadono dentro.** Il 62% delle istanze era fuori, ma le ombre degli alberi sono 50 mila triangoli su 970 mila: −0,1 ms, metà fra −1,1 e 1,0. Il tempo è preso nel giro sporco, ma la scelta si regge sul conto dei triangoli.
