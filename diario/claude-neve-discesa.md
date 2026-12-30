# Neve in discesa: dove vanno i millisecondi (30 dicembre)

Meta: discesa con gente in Ultra 1920×1080 entro 33 ms, Alta entro 22, immagine uguale. Tutti i numeri sono coppie alternate sulla 890M, con il gioco fermo nel posto (`prove/fluido45.mjs` con `NUOVE=neve45.js`).

## Quanto vale la neve
Togliendola del tutto: 18,5 ms a Saxner, 19,3 alla Rinner, 12,1 nella pista lunga. I triangoli sono circa 120 mila e pesano poco: costa il programma dei punti.

## Ghiaccio: fatto
Le crepe, le bolle e i graffi del ghiaccio si calcolavano in ogni punto della neve. Una lettura `texture2D` o un `fwidth` dentro un «se» ha bisogno dei punti vicini, e Direct3D allora esegue il «se» dappertutto. Ora le pendenze si prendono fuori e dentro si legge con `textureGrad` (`src/lastra-disegno.js`).

| Posto | In meno, ms della scheda | Metà delle coppie sta fra |
|---|---|---|
| Saxner | 5,2 | 2,6 e 5,8 |
| Rinner, veloce | 5,0 | 4,1 e 6,3 |

- Immagine, studio sulla 890M: neve battuta e fresca, zero punti diversi. Sul ghiaccio, anche di striscio col sole basso, da 3 a 10 punti su due milioni cambiano di più di 3 toni, al massimo 16.
- Immagine, in partita e in moto: quattro scatti, differenza pari a quella fra due foto uguali. In quegli scatti non c'era ghiaccio vicino: il ghiaccio l'ho visto solo nello studio.
- Difetto trovato dallo studio e corretto: `uScarto` esiste solo dove c'è la curva dei toni. Nelle fotografie per gli specchi la neve non si sarebbe compilata.
- Guardia: `prove/neve-ghiaccio.mjs`.

## Provato e scartato
- **Neve dopo case e persone:** 2-5 ms in più. Il pendio copre più cose di quante lo coprano, e disegnarlo presto conviene.
- **Tasselli dal più vicino al più lontano:** −0,2 e +0,4 ms, dentro il rumore.

- **Roccia, gobbe, dossi, sassi, bosco del materiale:** tolti uno per uno nello studio, nessuno arriva a 2 ms (i più grossi circa 1,2). La neve a tutto schermo costa circa 7 ms, e toglierne quasi tutto ne risparmia 3,3 ma si vede. Il materiale è chiuso.

## La scheda che si stacca durante le misure
Successo due volte alla Rinner. La memoria della scheda era ferma (3,7 GB circa) e non cresceva con le leve: non sembra memoria piena. La seconda volta la pagina è rimasta bloccata circa 97 secondi e poi Chrome ha chiuso il processo grafico. Quale programma stesse cuocendo non si sa: la spia non lo segnava ancora. Nel giro dopo non è ricapitato.
Difetto del banco, corretto: le leve disegnavano senza la guardia accesa, e un programma mai visto si cuoceva a metà disegno. `prove/scheda-spia.mjs` ora segna memoria, ms, programmi nati e chi li chiede.
Aperto: in partita, dopo uno spostamento, dieci programmi piccoli delle ombre nascono ancora a metà disegno. Lo guarda chi tiene `guardia.js`. `prove/spigolo-programmi.mjs` conta sui Mac quelli nati in dieci minuti di gioco.

## Per chi misura
Un materiale nuovo ha un numero più alto, e three.js a parità d'ordine lo disegna per ultimo: ogni variante si portava dietro 2-5 ms finti. Ora la leva mette la neve allo stesso posto, e la copia identica (`gemella`) dà −0,2 e +0,4 ms. Provarla sempre insieme alle altre.
`node prove/neve-materiale.mjs` mostra il materiale vero su un pendio finto, senza aprire il gioco.

## 30 dicembre, mattina: le fette della Rinner e le 17 immagini

Misura sul PC, Ultra a 1080p, `classifica5`. Avvertenza: mentre girava ho unito main nella stessa copia. La pagina non si è ricaricata, ma le fette sono indicative.

- Somma 57 ms: neve 16,1, MeshStandard 15,3, chi scia 6,7, MeshLambert 2,9, unione dei campioni 2,9, alberi lontani 2,6. Processore 13,5.
- Senza trasparenti: scheda −2,9, processore −4,6 (a vuoto +0,1 e +2,3). I −22,6 di processore di prima non si ripetono.
- La leva «gemella» va corretta: −12,9 perché la neve non veniva disegnata (93 disegni in meno), non perché costi meno.

**Avviso «17 immagini su 16».** Dal codice: il materiale della gente (`src/persone-corpo.js:641`) ne aggancia 18: 6 sue, 6 di `luce.js`, 2 ombre, riflesso, tabella di three.js, più `cappT` e `cappR` dei cappucci (`src/cappuccio-giacca.js:54`, entrate con d15530d6). Da confermare in partita con `prove/spigolo-immagini.mjs`, giro Mac 52689712582. La correzione spetta a chi ha i cappucci.

## 30 dicembre: entrare nel gatto in Ultra, sul PC

Un passaggio di 4 minuti, con la cabina nuova (main 947898f4). Il gioco ha impiegato 175 secondi ad aprirsi e il tempo è finito subito dopo l'ingresso: niente foto e niente verdetto completo.
- La scheda non è caduta, ma la pagina è rimasta ferma **18,3 secondi** aspettando la scheda, mentre cuocevano due programmi nuovi (19 secondi): uno piccolo da 192 righe, con gli uniform di `ariaNeve` (forse il quadro strumenti), e `insieme:mosso` da 2368. Quale dei due non si sa ancora. L'attesa la chiedeva la prova stessa (readPixels): quanto si ferma chi gioca va misurato col caso «dal vero» di `prove/spigolo-cabina.mjs`.
- Memoria stabile, 3,3 + 0,7 GB. 

### Secondo passaggio, versione costruita, come chi gioca

- Gatto in Ultra: **la scheda regge**. Fermate entrando: 0,29, 0,40 e 0,31 secondi, invece dei 18,3 di prima. Foto da dentro fatta (`prove/uscite/cabina-pc2`), ma nella foto **mancano braccia e mani di chi guida**. La prova ha scritto «CADE» per sbaglio: il contesto era vivo, l'errore 0x501 è arrivato solo dopo che la prova aveva cotto programmi per conto suo, e la foto nera finale leggeva una tela già svuotata.
- I due passaggi non sono uguali (sviluppo e costruita, 75 fotogrammi e 4, attese chieste dalla prova): non si può dire quanto del miglioramento venga dalla versione costruita.
- I cinque programmi della cabina, da soli: vetro 320 ms, gli altri 94, 82, 43, 21. Quello lungo era un altro, 2733 righe, il vestito con gomiti e ginocchia (`src/atleta.js:135`): 13,7 secondi.
- Apertura: 119 secondi (175 in sviluppo, col computer occupato in tutt'e due). Rete 1,2; pagina al lavoro 102,8, di cui circa 10 in `pixel()` di `src/gente-media.js` che rilegge le tele; attese WebGL circa 9.
- Rimedio scritto in `src/vista-dentro.js`, non ancora visto in partita: la cabina si prepara stando accanto al mezzo e la vista si accende quando programmi e chi guida sono pronti, al massimo dopo 1,8 secondi per chi guida (prima versione: venti, troppi).

### Terzo passaggio, 30 dicembre: non basta

- Misura sporca (processore al 100%, non si sa per colpa di chi: ora la prova lo scrive). Scheda mai persa, una fermata sola di 0,49 s, vista accesa dopo 2,16 s. I 75 fotogrammi da dentro non sono stati fatti: la prova si fermava al primo errore innocuo. Corretta.
- Mani: la sinistra è sul volante come nel foglio dei mezzi; la destra in quella foto resta fuori vista.
- Dopo: i pezzi della cabina si costruiscono uno per fotogramma. Che la fermata venisse da lì è un'ipotesi, la dice il quarto passaggio (`prove/uscite/cabina-pc4`).

## 30 dicembre: la partita persa sui Mac entrando in un mezzo

- Sui Mac, in Ultra, con gli specchietti il contesto si perde in 4 entrate su 8 (con la cabina di prima 2 su 2), senza specchietti mai (2 su 2 reggono). Succede sempre nei primi quadri dello specchio: un quadro da 8 a 22 secondi anche quando regge. La memoria non sale.
- Ipotesi da provare: la foto della scena ha quattro campioni per punto, lo specchio ne aveva zero, e la scheda dei Mac deve preparare di nuovo ogni materiale che si vede dietro. In `src/specchietti.js` ora i campioni sono gli stessi (circa 6 MB in più, per conto). Confronto sui Mac: giro 52704278445, casi «campioni uguali» e «campioni diversi».
- Resta comunque da togliere dalla ripresa quello che lo specchio non può mostrare: circa 400 disegni e 1,9 milioni di triangoli. La prova ora stampa l'elenco.

## Edifici e stazioni da lontano (`src/magri.js`), da vedere

- Stessi vertici, meno triangoli; l'elenco si sceglie sulla grandezza a schermo (errore sotto mezzo punto), anche col mirino. Le ombre usano le loro liste di sempre. Rinneralm 26.753 → 5.678 triangoli, Flecknerhütte 33.498 → 5.633. Controllati i conti con `prove/magri.mjs`; foto, movimento e ms mancano ancora.

## Immagini per materiale

- `prove/spigolo-immagini.mjs` guarda le 20:30 e le 11:00. **Le 17:30 non sono controllate** dopo la correzione dei cappucci.

## Apertura del gioco costruito, sul PC in Ultra, 30 dicembre

- Online a79d9d7a: si scia dopo 88, 90 e 101 secondi. Main a7dc77f7: 110 e 113 (il terzo giro non è entrato nei 16 minuti). Misura sporca, processore al 100%. Blocca la pubblicazione: main deve stare entro 5 secondi dall'online, senza blocchi nuovi sopra 1 secondo.
- La differenza è quasi tutta rilettura delle tele, `pixel()` di `src/gente-media.js`: 12 e 18 secondi contro mezzo. Si rimisura con `prove/apertura.mjs` quando la correzione è su main.
- Appena si gioca c'è un quadro da 5 a 8 secondi, anche nella versione online. Lo segue la chat della media distanza.
- Immagini per materiale su a9587797: 18 passaggi su 18 senza niente sopra 16. I lanci alla festa non partivano, probabilmente perché la prova giocava coi primi passi accesi: giro Mac 52708524464.

### Gatto sul PC, quarto passaggio (30 dicembre)

- Un pezzo della cabina per fotogramma: la scheda regge e i 75 fotogrammi da dentro ci sono (mediano 58 ms, il peggiore 206). Tutti i programmi nati entrando sono passati dalla guardia, nessuno a metà disegno.
- Ma le fermate non sono scese: otto sopra 0,25 s, la più lunga 0,75. Vista accesa dopo 3,9 s: l'attesa si contava solo dopo l'ultimo pezzo, corretto (si conta da quando ci si siede). Da misurare quale pezzo pesa: la prova ora lo scrive.
- Processore in media: gioco 4,1 nuclei su 24, altri programmi 5,7. Punte al 100%.

## Specchietti sui Mac: causa confermata (30 dicembre, giro 52704278445)

- Con gli stessi campioni della scena 7 entrate su 7 senza perdere la scheda (prima 4 perse su 8). Quadro più lungo entrando 1,6-3,9 s; con campioni diversi, stesso giro, 12,3 s. Una perdita è capitata fuori, prima di entrare e prima degli specchi: causa ignota, dati passati alla chat schermo.
- Per scendere sotto 1 secondo: la prima volta quattro modi di disegnare nuovi per quadro a specchio spento, e niente sotto 0,7 punti nella ripresa. Giro 52712367466.
- Di corsa sul Mac: una fermata da 1,7 s, le altre fino a 0,4; vista accesa dopo 4,1 s (prima della correzione dell'attesa).

## Edifici e stazioni da lontano: numeri dai Mac (giro 52703000666), foto non ancora viste

- Fermi, a occhio nudo: al massimo 240 punti su 921.600 cambiano di oltre 3 su 255 (il rumore da solo ne dà fino a 60). Col cannocchiale a 14 gradi fino a 1.025; col mirino a 5 gradi torna l'elenco intero, zero differenze.
- In avvicinamento: tremolio in più al massimo 0,05, contro 3-17 che cambiano comunque muovendosi. Il punto più diverso dall'intero è a 350-390 m con l'elenco da 20 cm (17.900 valori di colore su 2,76 milioni): va guardato in foto.
- Ombre: nessun elenco corto usato. Memoria: da 2,7 a 3 MB, di cui 1-1,9 sulla scheda.
- Triangoli di quelle maglie: da 912 a 90 mila in discesa, da 1.038 a 91 mila in terrazza. I ms mancano ancora.

## Apertura, secondo confronto: main 382afe76 non blocca più (30 dicembre)

- Si scia dopo 92,8 e 87,4 s (main) contro 90,4 e 78,9 (online a79d9d7a): pari entro la variabilità.
- Quadro più lungo nei primi 60 s di gioco: 0,23 e 0,33 s su main, 5,8 e 7,4 s online. Rilettura delle tele su main ancora 2,2-2,9 s in tutto.
- Processore mentre si apre: gioco 8-9 nuclei su 24, altri 2,6-3,7.
- Granate alla festa (giro Mac 52711659104): di sera granata e fumogena scoppiano, nessun materiale sopra 16, zero errori. Di giorno la granata non è partita (mano vuota) e della fumogena non si è vista la fine.

## Specchietti a fette sul Mac (giro 52712367466): la scheda regge, il quadro lungo non è ancora verde

- 8 entrate su 8 senza perdere la scheda. Quadro più lungo con lo specchio: 0,41-1,18 s, contro 1,6-3,9 coi soli campioni uguali. La soglia era 1 s, passata una volta in motoslitta.
- Il quadro lungo cade verso i 290-305 disegni della ripresa: la prova ora scrive che cosa si disegna lì per la prima volta.
- I due casi «tutto insieme» non valgono: `Infinity` nel passaggio alla pagina diventava niente e lo specchio restava spento. Ora è un numero grande.
- Errore mio corretto in `src/vista-dentro.js` (non è su main): `vicino` era sia il mezzo a cui ci si avvicina sia il piano vicino della camera, e guidando si azzerava. Il mezzo ora si chiama `accosto`.
- Prova delle foto finali (52712736284): a piedi non si è saliti sul gatto, niente foto dello specchio. Ora riprova a salire e scrive perché; rilanciata col giro 52718859319.
- Da fare: foto dello specchio uguale, poi su main i campioni uguali da soli; turno PC unico con e senza rimedio; edifici magri da votare.

## Foto finali: prova pronta, turno PC in fila (30 dicembre, 11:20)

- Regia: fette e campioni uguali vanno su main insieme se sul PC il quadro più lungo sta sotto 0,5 s e la foto dello specchio è uguale. Per la cabina prima si ripete la prova di guida.
- Giro 52726503683: lo specchio nella foto si vede (acceso contro spento 58.069 punti diversi). Senza le cose sotto 0,7 punti: 1.820 punti diversi, massimo 19 su 255, come rifacendo la stessa foto. È il confronto coi campioni uguali: quello con «prima» si fa solo sul PC, perché sui Mac la scheda cadeva in quel passaggio (52719365055, 52723483236).
- Edifici magri da Rinner: 151-176 punti diversi con gli elenchi corti in uso (rumore 8-12), zero coi mirini. Terrazza non fatta: con ogni probabilità il limite di otto minuti della prova (ora undici).
- Trovato: `vicino` era due cose in `src/vista-dentro.js`, corretto. Se i campioni cambiano, lo specchio si riprepara a fette.
- In fila sul PC `43884.json` (`cabina-finale`, 12 minuti): main c52b6727 e poi il mio ramo, a 1920x1080, con specchio fermo e guidando, Rinner e terrazza.

## Consegna del 30 dicembre: specchi a fette ed edifici magri (12:10)

- Ramo `claude/spigolo-specchi-magri` 435c2dd8, unito a main f598cdbd: lo unisce la regia. Dentro: specchietti a fette coi campioni della scena, elenchi corti di edifici e stazioni. Fuori: la cabina preparata in anticipo (vista-dentro, vetro-vivo), manca la prova di guida.
- Turno PC finale, misura sporca (memoria fino a 0,2 GB liberi): dopo essersi seduti quadro più lungo 0,31 s, main 0,34. Tempo finito prima delle foto.
- Non ancora visti: specchio guidando, foto coi campioni di prima, edifici da Rinner e terrazza sul PC. Chiesto un turno di 10 minuti.
- Non provata in partita la combinazione consegnata: specchi a fette senza cabina preparata.

## Terrazza sul Mac: chi fa cadere la scheda? (30 dicembre, 13:25)

- Cadute: 52738456427 (c52b6727 più il mio ramo) e 52740825132 (6bedf37d), arrivando in terrazza dopo Rinner. Prima la prova era salita sul gatto (nel secondo) e aveva fatto le foto.
- Magri accesi e spenti su dcfd323de (52744885551): reggono tutti, due e due, cento secondi. c52b6727 da solo (52745309636): regge tre volte. I magri non risultano colpevoli: in terrazza fanno 4 disegni.
- Nella consegna la regia li ha spenti (`accesi: false` in `src/magri.js`).
- Arrivando in terrazza il Mac resta fermo 17-25 s in tutte le versioni provate: causa da cercare.
- In corso: cabina con e senza specchi, poi terrazza, sulla punta 36ac51a0 (52748987712).
- Corretto e consegnato: `cimaDi` cercava una scatola buttata via (`src/fuori-dal-campo.js`, prova `scatola-mancante`).
- Da fare: turno PC delle foto (specchio guidando, Rinner, terrazza), ms degli edifici pieni.
- Esito (13:45): cabina con e senza specchi sulla punta 36ac51a0 regge 4 su 4 (52748987712); magri in tutto 5 su 5 accesi e 5 su 5 spenti. Le cadute non si riproducono senza le foto della prova: sospetto rimasto, non provato. La pausa di 12-36 s all'arrivo in terrazza c'è in tutte le versioni.
- 15:05: il turno PC delle foto si è chiuso con errore 1 mentre era ancora in fila, senza scrivere niente: nessuna foto fatta. Causa non nota, forse fermato per lasciare il PC a chi gioca. Non rilanciato.
- Restano: foto dello specchio guidando e degli edifici magri (Rinner, terrazza), ms degli edifici pieni a Rinner e in paese, tabella dei costi, ghiaccio in partita, Alta a 22 ms. Tutto chiede il PC. I magri in main sono spenti (`MAGRI.accesi`).
