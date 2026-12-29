# Taglio del pantalone vicino

Coordinatore su codex/mondo-taglio da defd62a7 e main 158b1255. Priorità di Fabio alla sagoma. src/sartoria.js modifica il volume sopra la rotula, il retro della coscia e il polpaccio. La correzione è in coordinate di riposo prima del calcolo delle normali e lascia invariati i pesi e la topologia. Esclusi orlo e parte anteriore col rinforzo. Controllare ancora i bordi delle pezze sulle tasche laterali.

prove/mondo-taglio.mjs interseca i triangoli della tela a passi di un centimetro su una sciatrice di controllo (seme 6, distinto dalla 43). Sezioni in millimetri, prima e dopo.

| Altezza | Larghezza | Profondità |
| --- | --- | --- |
| 210 | 200,2 → 200,2 | 209,4 → 209,4 |
| 360 | 153,4 → 159,6 | 173,5 → 179,0 |
| 450 | 155,9 → 157,7 | 159,9 → 163,4 |
| 540 | 154,5 → 165,3 | 181,0 → 190,1 |
| 600 | 168,0 → 172,4 | 207,9 → 220,9 |

Prova mondo-cosce-moto riuscita, 296 coppie senza apertura, aumento massimo degli spigoli corti 12,114 mm in curva. Limite della prova CPU prima dello shader. Per la 43 confrontare le viste profilo 45 e 135 e la sequenza 045, 090, 135 con 52406851604 e il nuovo ramo leggero. Cercare striature e schiacciamenti dietro al ginocchio. Le misure di e3e0997f distinguono lo scorcio della posa dal difetto di vestibilità. Nessun voto visivo aggiornato né pubblicazione.

## Bacino e profilo della gamba su main dcc095d2

Ramo integrato 594454cc, correzioni 042135f6 e 637186b0. In taglio-gambe.js il profilo posteriore segue il volume del bacino e dei due capi del polpaccio sui quattro dettagli, compresi i rinforzi. In folla.js sostituite le quattro righe parallele sull'orlo e le pieghe casuali con ombre localizzate. In pantaloni-sagome.js raccordati coscia, piega del ginocchio e polpaccio con l'orlo leggero. Nessun aggiornamento dello scheletro o della camera di gioco.

Errore massimo della normale su 2716 punti 0,01309 prima della correzione delle tangenti, 0,00453 dopo. Determinante minimo campionato 0,82469. Prova indipendente preesistente gambe-pista su 2342 tangenti 0,00807, sotto il limite 0,012 ma sopra 0,00617 del primo tentativo. Passano mondo-taglio, mondo-cosce-moto, mondo-profilo-leggero e pantaloni-sagome. Resta da verificare la resa delle ombre e il profilo in gioco. Il giro 52415735223 isola il taglio precedente e non rappresenta queste modifiche.

## Correzione del piegamento · codex/mondo-piega-gamba

Pascal ha esaminato le cinque coppie del Mac 52415735223 (defd62a7 / 47e1b99c). Taglio vicino 6 → 6,5. Coscia 6,5 → 7,5, ginocchio 5,5 → 6 e polpaccio 6 → 6,5. La fascia scura seghettata sul retro e il bordo turchese sotto il bacino restano visibili. Pose non perfettamente confrontabili, primo confronto solo diagnostico. Prova di compressione fallita. Non pubblicare questa versione.

In src/sartoria.js ripartiti i pesi posteriori femore-tibia intorno alla quota 498 mm. Nei tre campioni di mondo-cosce (lineare prima del correttivo GPU) i segmenti al ginocchio sotto il 45% della lunghezza passano da 10/28/3 a 0/1/0. Invariate soglie, sezione a riposo e pezza davanti. In prove/mondo-turchese.mjs fissato l'asse verticale della camera e aggiunto confronto di orientamento e proiezione a profilo e dettaglio.

Passate su Windows le prove Node mondo-cosce, mondo-cosce-moto, mondo-taglio, mondo-anatomia, gambe-pista, mondo-profilo-leggero e pantaloni-sagome. Ripetere confronto turchese sui Mac dopo 52417338693, verificare la fascia dopo le pieghe GPU in moto, nuova valutazione indipendente. Giacca e orlo ad Ampere. Base dcc095d2, nessuna integrazione in main.
