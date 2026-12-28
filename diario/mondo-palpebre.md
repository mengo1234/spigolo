# Chiusura delle palpebre · protagonista e maestro

Ramo codex/mondo-palpebre, base d31fb27da081125b2a6026116246f10b92dc7551. Riferimento Mac 52384916141, immagini/{prima-studio,dopo-studio}/tu-sguardo-{90,105,112}.jpg. Al 105 la chiusura presentava un bordo spezzato e la pelle tesa. Il 90 e il 112 servono per controllare riposo e riapertura.

In src/volti.js soltanto import e chiamata in testa() per gioca:tu e gioca:maestro. In src/palpebre.js la maglia delle due basi viene letta una volta alla costruzione della testa. Dalle UV del fondo dell’orbita e dall’adiacenza dei triangoli si risale ai due canti e alle sei file circostanti. I canti restano fermi. La rima curva sotto la pupilla tiene conto della diversa inclinazione dei due modelli. Il lembo superiore scende più del margine inferiore, con un piccolo sormonto interno. La piega si distribuisce sulle file intorno all’occhio. Cambia solo il bersaglio palpebre. Nessun aggiornamento aggiunto per fotogramma, nessun intervento sulle teste dei dialoghi, sui file originali o in viso-mio.js.

## Prova geometrica

node prove/mondo-palpebre.mjs carica i due glTF del gioco senza immagini. Verifica rest pose, normali, UV, indici, ossa e pesi invariati, nove deformazioni relative e canti fermi. Sul codice precedente fallisce il controllo dei canti. Sul ramo passa per tutti e quattro gli occhi. Campionamento frontale ogni 0,25 mm su una griglia 112 × 60 per occhio. A pesi 0, 0,25, 0,5, 0,75 e 1 la porzione visibile del bulbo diminuisce ogni volta fino a zero. Anche a chiusura completa con guardaY -0,10 e sorriso 0,14 o con guardaY -0,39 nessun campione del bulbo visibile.

## Ripresa indipendente

Abbinare il ramo all’animazione del coordinatore usata dal Mac. La base main da sola non riproduce il battito del suo studio. Ripetere i fotogrammi 90, 105, 112 su entrambe le teste, anche di tre quarti e a luce radente. Verificare il bordo, l’eventuale affioramento della cornea, la piega sotto il sopracciglio e la continuità in movimento. Il campionamento geometrico non dimostra l’aspetto finale né la fluidità. Nessuna esecuzione browser, workflow o valutazione sul nuovo modello.
