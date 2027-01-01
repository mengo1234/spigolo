# Gente a media distanza (10–60 m)

**Perché si vedeva male.** Oltre pochi metri il gioco non mostrava la stessa persona più piccola, ma un'altra figura: giacca con i colori divisi in un altro modo, calzoni senza tagli, scarponi di un altro colore, posa più accovacciata, viso povero, bastoni a trattini. Oltre i 40 m conta soprattutto quanti punti dello schermo restano: a 1080p una persona è alta 278 punti a 8 m, 148 a 15, 89 a 25, 56 a 40, 37 a 60.

**Fatto** (`src/gente-media.js`). Una figura intermedia ricavata dal corpo e dai vestiti veri di ognuno, ridotta in tre finezze (circa 4500, 1800 e 650 triangoli) e disegnata per tutti in un colpo solo più uno per le ombre. Caselle fisse: 160 persone, la memoria non cresce. Posa ricalcolata più di rado per chi è piccolo, con le ossa interpolate a ogni quadro. Le distanze seguono lo zoom della cinepresa. In Ultra il corpo vero entra a 26 m invece che a 40.

**Corretto guardando il disegno fatto in Node.** Sci e bastoni si riducono uno per volta e si copiano: insieme si univano fra loro in grandi triangoli. Casco, lente e cappuccio si riducono a parte: il casco lontano non si buca più.

**Numeri in Node.** Posa circa 50–75 µs a persona a regime, scrittura delle ossa 1,8 µs, cucitura 0,35–1,5 s a persona a pezzetti.

**Non ancora.** Code, seggiole, cabine e gente ferma delle stazioni usano ancora la figura vecchia.

## 29 dicembre, notte
**Visto nello studio** (`prove/media-studio.mjs`, su Linux di GitHub): quattro persone a 8, 15, 25, 40 e 60 m con le tre figure, da davanti e a 15 e 25 m da dietro; dodici altre a 15 m; il passaggio fra le figure. **Visto in partita** (PC di Fabio, Ultra, 1080p): 150 persone fra 9 e 109 m, prima e dopo nello stesso punto.

**Corretto:** casco e sci sparivano per un attimo nel passaggio al corpo vero; puntini neri sui bordi con l'antialias; bastoni lontani troppo grossi.

**Misure sul PC di Fabio, due giri, col PC usato anche da altri** (millesimi per quadro, tutto compreso):

| persone | figura di prima | figura nuova | chiamate prima | chiamate dopo |
| --- | --- | --- | --- | --- |
| 0 | 55,9 / 55,7 | 61,2 / 56,4 | 208 / 232 | 230 / 232 |
| 50 | 68,6 / 63,9 | 68,8 / 61,0 | 305 / 302 | 239 / 236 |
| 100 | 85,1 / 68,4 | 76,2 / 61,9 | 375 / 372 | 241 / 237 |
| 150 | 87,8 / 73,5 | 82,1 / 74,3 | 443 / 440 | 241 / 238 |

Memoria 35,5 MB sulla scheda, fissa, più altrettanti in memoria normale. Le pose costano 1,3–2,2 ms per quadro (tetto: 14 pose). Cucire una persona: 94–134 ms in tutto, a pezzetti.

**Difetti che restano:** il casco bianco a 60 m ha una fascia scura troppo alta; il pettorale e gli sci dei bambini sono meno colorati di prima; i movimenti non li ho ancora guardati in un filmato.

**Giro Mac in partita** (52616863336, su d4677c77, prima della correzione dei puntini neri). Quattro posti, persone nell'inquadratura entro 200 m: pista scelta dalla prova 43, fila 33, terrazza 34, paese 77. La prova ha inquadrato tavoli e palco, non la pista piena né la coda alla seggiovia: quelle due restano da fotografare. In paese 65 persone su 77 sono al livello 2 di persone.js, anche a 15–25 m.

**Trovato nelle foto e corretto:** passando da Ultra a una qualità più bassa la gente in pista spariva (la figura leggera restava spenta). Ora lo controlla `prove/gente-media.mjs`.

## 30 dicembre
**Il corpo vero in Ultra entra di nuovo a 40 m.** L'avevo portato a 26 senza numeri. Misurato in partita sui Mac con 100 persone: a 40 m 88,3 e 81,5 ms, a 26 m 80,7 e 76,7 ms (giro prima: 92,6 e 88,3 contro 93,9 e 93,2). La differenza sta dentro il rumore di quei Mac; manca ancora la misura sul PC di Fabio.

**Passaggio fra le figure** (strisce in partita, un secondo prima e dopo): a occhio nudo a 60 e 38 m, sulla tavola a 61 e 39, col cannocchiale a 134 e 87, col mirino a 83 e 58. Una posa sola per le tre figure: la figura nuova eredita slancio, passo e gesto. Media e corpo vero, osso per osso: 0,000 mm. La sagoma lontana è più bassa delle sue pose e nel cambio si vedevano due teste: ora il casco sta alla stessa quota (22 mm al peggio, piedi fermi).

**Casco bianco a 60 m:** l'imbottitura rientra dal bordo e la fascia scura in fronte in partita non si vede più. Dietro resta l'elastico della maschera.

**Zaino:** è quello del corpo vero, cucito sulla stessa giacca, e segue spalle e braccia. Guardandolo è uscito un difetto che c'era anche da vicino: l'elastico in fondo al sacco non aveva un osso e tirava una riga nera dalla schiena ai piedi. Corretto in `zaino-gente.js`, con la prova.

**Prove già rosse su main, non di questo lavoro:** `imbarco-npc` («Correzione assente durante la presa») e `ronda59` (persone finte incomplete, poi «12 Hz entrata»).

**Colori e posa al cambio** (su main, f04fba6d). La figura leggera prende la giacca zona per zona dalla ricetta del corpo vero (`src/colori-lontani.js`: spalle, avambracci, fianchi) e lo scarpone quasi nero coi ganci del colore della giacca. Al cambio le braccia passano alla posa nuova in 0,8 secondi invece di saltare; sotto i 25 metri, contando lo zoom, il corpo vero entra subito (0,1 secondi). Visto in partita sul Mac prima della regola dei 25 metri, che è controllata solo in Node.

**Nessuno calvo** (su main, 86385712). Col programma svelto dell'inizio i capelli sul cranio non erano dipinti, i cappelli arrivavano a pezzi e nel guardaroba c'erano dei pelati.

**Festa con gli elenchi leggeri, coppie sul Mac** (giro 52667405555, 79 persone, mediana prima e dopo): 5 m 367 e 352 ms; 8 m 279 e 282; 15 m 291 e 220; 40 m 189 e 175. A 8 metri nessun guadagno misurabile. Foto uguali. Manca il PC.

**In paese la gente sta al livello 2 a 15-25 metri** non per la distanza, che in Ultra arriva a 60 metri, ma perché i corpi si cuciono uno alla volta e la coda è lunga. Da misurare quanto dura sul PC.

**Al massimo 16 immagini per programma.** Il programma della gente è vicino al limite: con due immagini in più non si collega e la gente sparisce, senza errori nella pagina. Una prova che non legge gli errori della scheda esce verde lo stesso.

## 30 dicembre 2026, dopo il programma unico della gente
- **Sangue nello svelto**: lo porta già su main fluido-45 (rumore in tabella, un solo programma vero con le ferite). La mia versione (`claude/spigolo-gente-sangue-svelto`) costava +0,69 s di preparazione su Windows (3,11 → 3,80) e resta fuori.
- **Festa in paese** (`claude/spigolo-gente-paese-coda`, non su main): chi si cuce in anticipo non supera i tetti di sempre, e chi si sta per incontrare è l'ultimo a perdere il corpo. In Alta, in Node: passando in auto i corpi medi scendono da 36 a 25 (tetto 25). Girata improvvisa e ritorno: niente buttato né rifatto. Prova: `prove/turno-cucito.mjs`. Tempi sul PC ancora da misurare.
- **Primo disegno** (`claude/spigolo-primo-disegno`, non su main): sul Mac i tre casi passano; `programmi-attesi` rossa con 23 programmi, confronto con main in corso.
- **Coda a quattro** (`claude/spigolo-coda-quattro`, 5aec21ee9): il sarto lavora quattro corpi insieme. In Node 60 corpi medi, mentre la pista chiede i suoi, passano da circa 40 a 6-16 s. Attesa della prova sul Mac.
- **Sipario che aspetta i corpi** (`claude/spigolo-sipario-corpi`): sul Mac aggiunge 0 ms e non cambia nessuna foto. Consigliato di non portarlo.
- **Cappelli, scarponi e copricapi del negozio a passi** (`claude/spigolo-gente-cappelli-passi`, 59125b4a4, non su main): va unito alla consegna, da solo gli manca 50f260e83.
- **Fasce delle maschere** (`claude/spigolo-fasce-poche`, 97f45c4fe): prima ogni combinazione di colori era una stampa nuova, 649 con 200 persone; ora sono 9 stampe in tre tinte e i colori arrivano dai vertici. Stesso aspetto nello studio delle teste, programmi collegati su Windows. Sette incastri della testa in `prove/caschi.mjs` erano già rossi prima.
- **Auto a passi** (`claude/spigolo-auto-passi`): maglie, trama della pelle, stampati e targhe si preparano a fette mentre si gioca. In Node 285 ms divisi in 220 passi, il più lungo 10 ms; numeri identici a prima, pezzo per pezzo.
