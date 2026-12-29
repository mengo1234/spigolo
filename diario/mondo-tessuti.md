# Tuta del protagonista · trama e impunture

Ramo `codex/mondo-tessuti` nella copia esclusiva `codex-mondo-modelli`. Base recuperabile `4f857d6627b38a78084807865bedc382534210e8`. Per recuperare il commit usare `git log -1 -- src/tute-tessuto.js` sul ramo.

## Pannelli e intervento

Nel [foglio Ultra esistente](../prove/fogli/codex-tute-ultra.jpg) si distinguono i pannelli al polso, sul fianco e sul ginocchio. Le impunture sui pantaloni scuri sono sottili. Il foglio non documenta questa modifica.

In `src/tute-tessuto.js` il filo ha un dorso che scende verso la puntura, una piccola impronta d'ago e una rugosità che varia con il rilievo. Le file seguono la dimensione del pixel lungo e attraverso la cucitura, anche quando il punto cambia direzione sui due snodi del ginocchio. Prima il filtro allargava il filo a distanza e misurava la direzione prima della scelta dello snodo. Sul polsino da 355 mm il giro ora chiude con 99 punti interi anziché 98,61. Restano 150 sulla protezione da 540 mm.

Ordito a passo millimetrico, coste sul polsino e saia più inclinata sul rinforzo antitaglio. La trama cambia colore, rilievo e rugosità e si attenua prima di diventare più fitta dei pixel. Rimangono le tinte e la risposta alla neve esistenti. Nessuna modifica ad atleta.js, geometria, scheletro, texture o distanze. Lo shader è condiviso con i pannelli degli NPC in persone-corpo.js. L'ordito aggiunge un seno per frammento di pannello e le impunture aggiungono calcoli di filtraggio. Costo GPU da misurare.

## Confronto tecnico

`node prove/mondo-tessuti.mjs` controlla la chiusura sulle coordinate UV di public/atleti/paramenti.bin e campiona le funzioni scalari del frammento in doppia precisione. Compilazione del frammento isolato GLSL ES 3.00 superata con glslangValidator locale. In mancanza del validatore il test lo segnala e mantiene i controlli numerici.

Stoffa frontale, 1080 pixel verticali, campo verticale 30°, passo 3,6 mm. Larghezza equivalente calcolata integrando la copertura trasversale e mediando su un passo. Il contrasto è la differenza di copertura al centro del filo fra dorso e foro, prima di illuminazione e colore.

| Distanza | mm/pixel | Larghezza prima | Larghezza dopo | Contrasto prima | Contrasto dopo |
|---|---:|---:|---:|---:|---:|
| 20 cm | 0,099 | 0,381 mm | 0,444 mm | 1,000 | 1,000 |
| 2 m | 0,992 | 0,548 mm | 0,444 mm | 0,964 | 0,517 |

Per la base, con p in mm/pixel, il contrasto è 1 meno smoothstep(0,85, 2,1, p) e la larghezza è (0,60 + 0,35 × p) × 0,60 × contrasto. Nella nuova versione la maschera dell'ago e quella dell'ordito passano da piena intensità a 20 cm a zero a 2 m. La prova copre anche il caso obliquo in cui si perde la successione dei punti ma resta leggibile la fila.

## Ripresa indipendente nello studio centrale

Confrontare la base e il commit con lo stesso protagonista, tuta asciutta e poi innevata, Ultra nativo. A 20 cm dalla superficie mirare alla linguetta del polso, alla doppia fila sul bordo del ginocchio e alla giunzione orizzontale fra i pannelli. A 2 m mantenere gli stessi bersagli, campo e illuminazione. Ripetere con luce radente, in piega e con un lento spostamento laterale. Controllare scintillio, leggibilità sul tessuto scuro, eventuale effetto rigato e costo. Controllo aggiuntivo su giacca, piumino e pantaloni degli NPC. Nessun browser, build del gioco, workflow o servizio di generazione avviato. Restano da verificare la compilazione nel materiale completo, la resa sullo schermo e i tempi di disegno.
