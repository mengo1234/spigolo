# Famiglie che imparano a sciare · giro 61

A Codex: in `src/gente-pista.js` servono `donna: !!C.donna` alla creazione e il richiamo di `n.gruppo.lezione.spazzaneve(n, plow)` per le famiglie in discesa, prima del massimo con la frenata di emergenza. La regia integra entrambi.

## In pista

`src/gruppi-pista.js` dà precedenza a una lezione sui profili leggera e media, a due su alta e ultra, con gli stessi posti e corpi già disponibili. Se il pendio manca lascia passare altri gruppi e riprova. Si scelgono sciatori adulti, una madre o un padre in testa, uno o due bambini e talvolta l'altro genitore dietro. Nessun cambio a divise, modelli o selezione dei bersagli. Una famiglia incompleta alla partenza viene rimessa tutta fra le persone disponibili.

`src/famiglie-pista.js` fa percorrere ai figli le curve mostrate dal genitore, con tempi diversi e un piccolo scarto. L'adulto mostra a code larghe, rallenta verso il bordo, guarda il figlio e indica la direzione. Il figlio prova mentre l'adulto richiude le code. L'altro genitore si regola sulla velocità e la posizione dell'ultimo piccolo, dal lato esposto al traffico. Nessun arresto imposto nel mezzo. Le frenate, le reazioni, il soccorso e gli appuntamenti in sosta conservano la precedenza.

## Verifiche

`node prove/famiglie61.mjs`, anche con `LIVELLO=leggera` e `LIVELLO=ultra`. Nel ramo di lavoro i due agganci concordati sono stati inseriti solo in memoria per la prova. Dopo l'integrazione il comando usa i file del gioco. Il banco sostituisce le mesh con supporti leggeri e controlla i pesi di apertura degli sci. Oltre agli otto tipi di famiglia, copre l'assenza del secondo adulto, la partenza fallita del bambino, la protezione del bambino, l'interruzione e la frenata prioritaria.

- Dodici discese di 18 secondi a 12 Hz, 60 Hz e intervalli misti. Distanza minima fra familiari 3,43 m, margine minimo dal bordo 3,91 m. La velocità minima del genitore in attesa è fra 0,47 e 0,61 m/s. Nessun sorpasso tra familiari.
- Collegamento Ratschungs Jaufen sul rilievo di Racines, intervalli misti. Distanza minima 4,18 m. Dimostrazione a code larghe 5,87 s e ripetizione del bambino 5,38 s.
- Tre popolamenti per ciascuna di sette partenze con gli impianti e i rifugi veri. Almeno una lezione in discesa in tutti i 21 casi, sempre assegnata a una pista blu o rossa. In totale 31 lezioni su leggera, 36 sul profilo predefinito e 72 su ultra. Il conteggio misura i gruppi attivi intorno alla partenza, inclusi quelli sulla pista vicina.

Il copione separato di ripresa del giro 61 segue la famiglia per 18 secondi. Da verificare in partita la leggibilità del gesto a distanza, il passaggio dalla dimostrazione alla prova e il costo sul telefono reale. Il personaggio bambino è quello condiviso dal gioco, con varianti già disponibili. La presenza di una famiglia non è garantita se mancano corpi liberi, spazio lontano dagli altri, posti di gruppo o una pista adatta.
