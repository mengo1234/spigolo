# Giacca vicina in curva

Ramo `codex/mondo-fianchi-guscio` da `050e1d46`. Solo MOTO_PISTA in `src/abiti-npc-moto.js`, `prove/mondo-fianchi-guscio.mjs` e questo diario. Preflight con fetch (ripetuto dopo errore DNS), origin/main 01fb7b9e già incluso, novita.sh fuori repository, PR, sovrapposizioni e diff dei rami recenti. I rami che riportano il modulo rispetto a main condividono la versione di partenza. Nessuna modifica alle parti leggere, ai file comuni, agli orli o alle camere.

In 52452087252, corpo moto 045 e 135, il riquadro turchese mostra soprattutto ondulazioni verticali. Nei tagli laterali e profili 45 e 135 il pannello scuro resta ampio e uniforme sotto il braccio. Spalle osservate anche dalla vista posteriore diritta a 2 m. Il rilievo mobile esistente sul dorso non aggiornava la normale. Ora la piega curva sotto la spalla segue anche la flessione del gomito. Sul fianco una sola piega diagonale si comprime sotto il braccio basso e si distende quando sale. Piumino attenuato come prima. La normale tiene conto della pendenza dei profili proiettata sul piano tangente, approssimando come costanti le maschere di ampiezza.

Costo previsto per vertice vicino nel busto, aritmetica aggiuntiva per profili e normale, quattro smoothstep laterali. Il ramo si estende al settore laterale prima escluso, dove si leggono anche le tre celle esistenti (215, spalla e gomito). Nessuna nuova cella, texture, faccia o chiamata di disegno. Dissolvenza invariata fra 4 e 8 m. Nessuna misura GPU.

## Prove Windows seriali

`node prove/mondo-fianchi-guscio.mjs` usa le mesh cucite, le matrici animate e i profili scalari estratti dal sorgente. 13 istanti per soggetto su due secondi, entrambe le curve. Nessuna inversione nelle facce campionate. Verificati anche pendenze con differenze centrate, attenuazione a 6 m e arresto a 8 m nel modello CPU.

| Soggetto e taglia | Spostamento laterale massimo locale | Allungamento massimo su lati oltre 4 mm |
| --- | ---: | ---: |
| 43 sciatrice, 2 | 2,23 mm | 9,56% |
| 5 bambina, 6 | 3,26 mm | 9,10% |
| 3 tavola, 8 | 2,99 mm | 8,47% |
| 4 piumino, 5 | 1,40 mm | 6,79% |

`node prove/mondo-abiti-moto.mjs` superato sui 441 confronti leggeri e 52 campioni vicini del banco precedente, che considera solo dorso e braccio. `git diff --check` pulito.

Il banco misura variazioni rispetto allo skinning lineare e non simula tutti i passaggi comuni di contatto, vento e illuminazione. Non prova la compilazione GLSL, la resa delle ombre o l'assenza di compenetrazioni. Esclusi rifugi, divise su altri modelli e capi di riserva. Cadute, zaini e altre corporature da controllare.

## Ripresa Mac

Confrontare con 050e1d46 a parità di luce, camera e tempo. Turchese 43 corpo moto 045, 090, 135, taglio laterale e profilo sui due lati, spalle da dietro a 2 m e transizione a 4, 6, 8 m. Controllare continuità del carré, cucitura laterale sotto l'ascella, ombre sulla fascia scura ed eventuali lampi al cambio di spigolo. Ripetere su 6, 8 e 5. Nessun workflow, render o browser avviato qui.
