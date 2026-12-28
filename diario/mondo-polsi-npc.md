# Polsi degli sciatori in pista · codex/mondo-polsi-npc

Incarico di Fabio pubblicato in codex/mondo-locale (47e4ba91). Base origin/main 158b1255. Solo prova e misure. Il registro diario/mondo-locale.md riserva src/presa-pista.js alla cloud nel gruppo dei gesti in pista. Introdotto con c6e8a622, nessuna modifica pendente trovata nei rami remoti controllati. Questo non libera il file. A Claude spigolo-cadute spettano gesti-pista.js e pianta-pista.js. Nessun intervento su posa, file condivisi, attrezzatura o protagonista.

## Ripetizione

Dalla radice, una prova alla volta con Node 24 e le dipendenze del gioco.

```sh
node --max-old-space-size=384 prove/mondo-polsi-npc.mjs
node --max-old-space-size=384 prove/mondo-polsi-npc.mjs --cadute --picchi
```

La prima usa il checkout corrente. La seconda legge con git show solo gesti-pista.js e pianta-pista.js di Claude 98083a0e e li carica in memoria nel processo Node. Serve l'oggetto Git locale. È un confronto isolato sullo stesso scheletro, non un collaudo del ramo Claude completo. --picchi funziona in entrambi i casi.

- Quattro corpi da vesti con seme 7i+3, scala di corpi-pista e tecnica esperta. Sciatore 0 (0,9920), sciatrici 1 (0,8804) e 12 (0,9187), bambina 19 (0,6931, bastoni in scala 0,73).
- Per corpo e frequenza, due archi a 10 m/s con forza 0,92 e una sequenza di pattinaggio in piano a 3,2 m/s. Un secondo di avvio escluso, poi 2,4 secondi per sequenza, fotogramma zero incluso. Totale per versione 24 sequenze, 4056 pose e 8112 mani. Ultra, 3 m fino a 1,2 s escluso, poi 18 m. Il cambio di distanza serve a esercitare i due guanti, non misura la dissolvenza delle sagome.
- Scena controllata con avanzamento rettilineo del gruppo come in figurante-pista.mjs. Curvatura e orientamento del busto comandati a tempo. Nessuna simulazione del terreno, del percorso completo o della cadenza del renderer. AltriSciatori.mossa genera i pesi di n.maglie[0].morphTargetInfluences consumati da CorpiPista.anima. La prova non scrive i pesi. Lo scheletro risolve l'IK e scrive le matrici prima della misura.
- A ogni fotogramma, quattro influenze per vertice del guanto cucito e imbottitura del livello medio. Trasformazione nello spazio della matrice effettiva dell'asta, distanza con segno da PRESE.bastone.forma per palmo e cinque dita classificati secondo l'osso dominante. Controllo indipendente del centro da quattro ossa con centroPresa. Il profilo di presa è un'approssimazione della superficie disegnata, la misura dei vertici non prova assenza di intersezione fra triangoli.

## Lettura dei picchi

Velocità in m/s nel riferimento locale dello sciatore. S è la spalla, E il gomito, P il polso. Mano e locale sono gli incrementi angolari della mano sullo scheletro e rispetto all'avambraccio, riportati a 60 Hz moltiplicando per Hz/60. Polso è l'angolo tra avambraccio e direzione polso-base del medio, gomito è zero in estensione. Massimi indipendenti fra mani e corpi, non una singola posa. La spinta dà gli stessi massimi nelle due versioni.

| Caso | Hz | S | E | P | Puntale | Mano ° | Locale ° | Polso ° | Gomito ° |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Curva main | 30 | 1,38 | 1,62 | 1,60 | 5,35 | 4,65 | 5,11 | 30,26 | 79,52 |
| Curva main | 60 | 1,38 | 1,65 | 1,61 | 5,39 | 4,68 | 5,14 | 30,26 | 79,77 |
| Curva main | 120 | 1,39 | 1,67 | 1,62 | 5,35 | 4,65 | 5,11 | 30,26 | 80,04 |
| Curva Claude | 30 | 1,38 | 3,60 | 3,40 | 10,65 | 13,14 | 11,55 | 43,11 | 120,31 |
| Curva Claude | 60 | 1,38 | 3,73 | 3,43 | 14,86 | 18,33 | 15,54 | 42,25 | 119,96 |
| Curva Claude | 120 | 1,39 | 3,68 | 5,08 | 15,98 | 19,80 | 15,82 | 43,61 | 119,01 |
| Spinta | 30 | 0,98 | 2,85 | 2,87 | 10,69 | 8,78 | 16,20 | 43,41 | 141,06 |
| Spinta | 60 | 0,98 | 2,93 | 3,05 | 11,33 | 11,71 | 17,90 | 43,41 | 141,05 |
| Spinta | 120 | 0,98 | 2,94 | 3,08 | 11,59 | 12,19 | 18,37 | 43,50 | 141,10 |

Le colonne asse e osso sono errori in mm rispetto al centro ricostruito e alle lunghezze dell'omero e dell'avambraccio. Dentro è la penetrazione massima in mm. Fuori è il massimo dei minimi per regione, negativo se tutte toccano. Acc è la differenza vettoriale delle velocità del polso divisa per dt in m/s². Carico conta i fotogrammi con passo.presa oltre 0,99 e pianta quelli nella fase carico di Claude. DeltaPeso è il massimo salto fra due campioni dei sette pesi seguenti. In ordine sono puntaS/D, condD/S, alto e busD/S. Le righe di picco indicano fotogramma, lato, livello, fase, passo.presa, lato della piantata (0 sinistra) e pesi. Le righe passaggio riportano i, Hz, fotogramma, lato, fasi, peso punta sul lato, variazioni verticali di bersaglio, polso e puntale in mm, spostamento del polso in mm e rotazione effettiva in gradi.

## Riscontri e proposta da condividere

1. **Curva con piantaInCurva.** Sciatore 0, 120 Hz, sinistra, fotogramma 135 (1,125 s). Da porta a carico, puntaS vale 0,5271. La quota richiesta in X scende di 42,2879 mm, il polso risolto scende di 42,2879 mm e il puntale di 42,5772 mm. Al 136 il cambio di velocità del polso equivale a 592,73 m/s². A destra si ripete al 279. La discontinuità è già nella meta prima dell'IK. In pianta-pista.js il termine finale di porta è +30 mm per l'adulto e terra entra a −12 mm. Al ritorno, bambina 19, f282 a destra, il polso resta quasi fermo ma il puntale sale di 32,41 mm e la mano gira di 9,90° reali in 1/120 s. A Claude propongo di raccordare la quota di avvicinamento alla quota di contatto, poi sollevare la punta a partire dalla posizione di stacco, conservando il punto fisso durante il carico. Controllare anche il limite di quota imposto all'asta nell'uscita. Nessun filtro sul polso.
2. **Controllo dei morph.** A 60 Hz il massimo di puntaS/D è 1,0814 per 0, 0,0218 per 1, 0,9446 per 12 e 0,8014 per 19. Il caso 1, condotta, resta sotto la soglia 0,2 e non entra in carico. La sua curva rimane uguale nelle due prove. In spinta puntaS/D resta zero, condD/S arriva a 0,5 e la presa è comandata da passo-pista. Il picco locale è a sinistra sulla 19, f272 a 120 Hz, presa 0,3539. Alla cloud propongo di controllare la rotazione relativa in uscita dalla spinta prima di variare limiti o tempi. I picchi da soli non dimostrano un difetto visivo.
3. **Contatto.** Centro entro 0,0003 mm e lunghezze entro 0,0064 mm alla precisione stampata. Il guanto vicino della sciatrice 1 entra nel profilo fino a 3,74 mm sul mignolo. Massimo distacco del palmo 0,62 mm vicino e 0,93 mm medio, del pollice medio 0,39 mm. Estremi sostanzialmente uguali con e senza la piantata. Prima di ritoccare la presa condivisa, verificare l'imbottitura sul manico visibile e l'effetto della scala del guanto rispetto alla scala dell'asta.

## Caso aggiuntivo della sciatrice 43, coordinamento 6eb327c9

```sh
node --max-old-space-size=384 prove/mondo-polsi-npc.mjs --43
node --max-old-space-size=384 prove/mondo-polsi-npc.mjs --43 --cadute --picchi
```

Per confrontare la ripresa già predisposta dal coordinatore (f6de8a47, giro 52408280509), uso separatamente arcoPista(2,(f+18)/60,.7), AltriSciatori.muovi, 30 passi sulla prima posa, poi f1…180 a 60 Hz. Distanza 12 m, guanto vicino, deriva laterale e orientamento del copione su un asse rettilineo piano. Questo caso usa i pesi comandati dal copione e non i valori individuali di mossa. Su neve reale pendenza e curvatura del percorso possono cambiare le quote. Non ho aperto né lanciato la ripresa.

| 43 con Claude | Fotogramma | Peso punta | Δ verticale bersaglio mm | Δ verticale polso mm | Δ verticale puntale mm | Rotazione mano ° |
|---|---:|---:|---:|---:|---:|---:|
| Carico sinistro | 51 | 0,4094 | −44,57 | −44,57 | −42,55 | 4,67 |
| Stacco sinistro | 53 | 0,2249 | 0 | 0 | +73,53 | 13,56 |
| Carico destro | 123 | 0,4096 | −44,47 | −44,47 | −42,45 | 4,74 |
| Stacco destro | 125 | 0,2251 | 0 | 0 | +73,52 | 13,51 |

Picco della velocità del polso da 1,03 a 3,53 m/s, rotazione della mano da 4,04 a 13,56° per fotogramma. In entrambe le versioni mignolo fino a −3,18 mm e palmo fino a +0,62 mm. Controllare i fotogrammi 48–56 e 120–128 della ripresa esistente e dei JSON. Il cambio di lato fra 89 e 90 non è un salto dello stesso braccio.

## Riprese da fare in gioco

- A parità di corpo, fase e luce, riprendere 0 di tre quarti laterale con spalla, gomito, pugno e puntale nello stesso quadro. Confrontare main e Claude fra 1,05 e 1,20 s e fra 2,25 e 2,40 s. Affiancare 1 come controllo e 12 per la seconda corporatura adulta.
- Riprendere 19 da dietro e di lato in uscita dal carico destro e nella spinta sinistra a 1,10 e 2,27 s. Verificare anche la punta rispetto alla neve e la rotazione del guanto a velocità normale e fotogramma per fotogramma.
- Stringere sul mignolo della 1 in spinta a 1,17 s e sul palmo della 19. Ripetere a distanza fissa per ciascun livello, poi attraversare la soglia del cambio in entrambe le direzioni. Ripetere su pendio vero. Le cadute e il passaggio al lacciolo richiedono una sequenza separata con Claude.

Nessuna ripresa, workflow o valutazione eseguita qui.
