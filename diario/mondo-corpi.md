# Corpi vicini degli NPC

Ramo codex/mondo-corpi, confronto con d31fb27d. Nella foto della sciatrice turchese la riga centrale interrotta sul dorso, le coste rade e la coda semplice coincidono con folla.js. Probabile modello leggero, da identificare al cambio di distanza sul Mac. Nessun intervento sulla folla leggera.

In src/sartoria.js il giro manica alternava braccio e clavicola fra vertici distanti anche 5 mm. Ora passa gradualmente dal busto al braccio attraverso l'osso ausiliario. L'orlo ripartisce il carico fra bacino e cosce lungo una fascia continua. Solo in preparazione dei tre capi vicini, prima di applicare fodera e zip. Invariati topologia e numero di influenze. Calzoni e altri costumi conservano i pesi originali.

## Riproduzione

Eseguire node prove/mondo-corpi.mjs dalla radice. Per il confronto sulla base usare la stessa prova con --misura. I 20 tipi di TIPI vengono cuciti al livello 0 e controllati per indici, matrici e pesi durante il ballo. La misura di deformazione isola ogni capo su sciatrice, sciatore con tavola e bambina, seme 6, velocità 11, due curve opposte e ballo. Lati di 5–30 mm della tela prima delle pieghe GPU, esclusi nastri e applicazioni.

| Capo | Picco spalla prima → dopo | Picco orlo prima → dopo | Lati oltre il doppio spalla / orlo prima → dopo |
| --- | --- | --- | --- |
| Giacca | 9,77 → 3,57 | 3,24 → 2,03 | 4003 / 100 → 1474 / 2 |
| Piumino | 8,08 → 3,92 | 3,39 → 2,11 | 6220 / 121 → 3287 / 3 |
| Maglione | 11,60 → 3,41 | 2,88 → 2,19 | 2654 / 104 → 959 / 10 |

Il piumino ha più lati sotto il 45% della lunghezza iniziale, da 1116 a 1450 su 163146 alla spalla e da 1258 a 1368 su 92556 all'orlo. Verificare in movimento eventuali pizzicature sotto il braccio, compenetrazioni con i pantaloni e tenuta delle applicazioni precalcolate. Sul Mac seguire da dietro a tre quarti la sciatrice in curva, avvicinarsi fino al corpo con scheletro, riprendere anche di lato e al rifugio col braccio sollevato. Ripetere con sole e ombra in Ultra nativo. Restano al coordinatore riprese, costo in gioco, giudizio e integrazione.

## Secondo passaggio sulla spalla del piumino

Riferimento 2150c6d0. Nei campioni del piumino i lati scesi sotto il 45% aumentavano soprattutto nella fascia laterale sotto l'ascella. Fra 15 e 20 cm dall'asse del busto e a quota 1,20–1,25 m si passava da 112 a 261 rispetto alla base d31fb27d. Variando separatamente la transizione busto–manica e quella verso il braccio, la seconda ha consentito di ridurre insieme compressione e trazione. Solo sul piumino la pendenza del passaggio verso il braccio scende da 0,35 a 0,18. Sotto quota 1,36 m la stoffa rimane più a lungo sull'osso intermedio.

Con node prove/mondo-corpi.mjs, stessi 20 tipi e stesse pose della prova precedente, alla spalla del piumino su 163146 lati i compressi scendono da 1450 a 843 (1116 sulla base originaria), quelli oltre il doppio da 3287 a 3251 e il picco da 3,92 a 3,89. Aggiunto un limite specifico dello 0,6% di lati compressi sulla spalla del piumino. Giacca, maglione e tutti gli orli mantengono le misure precedenti. Resta quindi la compressione aggiuntiva dell'orlo del piumino rispetto a d31fb27d.

In raccorda due buffer da otto elementi per capo sostituiscono Map, coppie e array temporanei per vertice. Ordinamento stabile e scrittura nei quattro slot originali prima di generare bordi e accessori. A parità di pendenza 4096 casi sintetici con pesi ripetuti e pari merito hanno restituito ossa e pesi identici a 2150c6d0. Nessuna misura di tempo o memoria in gioco. Da verificare sul Mac il volume sotto il braccio in curva e col braccio sollevato.
