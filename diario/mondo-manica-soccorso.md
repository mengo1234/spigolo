# Maniche durante il soccorso e la caduta

Ramo codex/mondo-manica-soccorso da 32532a51. Unico sorgente src/maniche-sagome.js. Controlli su main, novità, PR, sovrapposizioni e rami Claude recenti. Nessun test precedente modificato.

La calotta si abbassa meno quando il braccio scende lungo il fianco o la mano rientra verso il petto. Così, interpolando verso le braccia alzate, gli anelli alti non si allontanano troppo. Durante la caduta laterale si attenua la trazione a quota .19 quando il braccio scende e attraversa il busto. A .47 un gomito molto chiuso riceve meno trazione, per il superamento già presente nel passo con sci. I pesi dipendono dalle direzioni degli arti. Griglia, rig, UV e lavoro per fotogramma invariati.

## Prova dedicata

Dalla radice con Node 24 e storia Git disponibile eseguire `node --max-old-space-size=256 prove/mondo-manica-soccorso.mjs`.

Confronto diretto con 31238c81 senza aggiungervi la calotta e confronto con la trazione di 8c3e85d3. In ogni confronto si misurano sia 32532a51 sia il risultato corrente. Per ogni livello 33.776 campioni di manica compresi gli estremi. Dieci corporature, entrambe le braccia, otto taglie di soccorso. Intervalli all'1% sulle coppie di pose e ingresso nel segnale a 60 Hz da piedi, ginocchio e parlato, con tre variazioni di fase costanti. Il numero dopo il passaggio indica la percentuale, mentre per segnala sono riportati variazione di fase e fotogramma.

| Livello | Massimo cumulativo su 31238c81 prima → dopo | Massimo su 8c3e85d3 prima → dopo |
|---|---|---|
| 0 | 10,56% → 9,02% | 12,12% → 5,14% |
| 1 | 7,73% → 7,73% | 10,37% → 5,26% |
| 2 | 4,00% → 4,00% | 4,51% → 2,28% |

Nessuna inversione rilevata nei confronti del risultato con entrambi i riferimenti. Soglie storiche sui lati inizialmente oltre 4 mm, diagonali comprese. I massimi possono cadere su lati diversi. Nella verifica aggiuntiva in memoria la caduta fiancoB della taglia 5 sinistra passa da 10,56% a 8,96%. In discesa le posizioni di tutti i vertici della manica sono identiche a 32532a51 nelle pose 0–3 per tutte le taglie, a tutti e tre i livelli.

## Altri riscontri seriali Windows

Superati mondo-spalle-leggere, mondo-gomiti, mondo-abiti-npc-leggeri e mondo-manica-obliqua. Risalita media della spalla della 43 nelle pose 0–3 di 4,16 / 4,33 / 19,57 mm come prima. Passata anche la sola sezione delle sagome leggere di mondo-abiti-moto fino al commento Prova CPU, in memoria, 147 casi per livello. Esclusa la parte sul corpo articolato. Nessun browser, workflow o voto.

Per la verifica indipendente osservare segnale 0→6 e 4/5→6 fra il 75% e il 92%, caduta laterale 22→23 a fine corsa sulle taglie 5 e 7 sinistra e passo con sci 3→4 al gomito destro. I campioni numerici non escludono problemi fra campioni, compenetrazioni col busto o differenze visive con materiali e luci del gioco.
