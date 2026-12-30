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
