# Costo della piega del ginocchio

Ramo codex/mondo-costo-piega da 31238c81. Solo prova e diario. Il giro 52445417062 aveva invio corpo 6,8 → 12,9 ms e p95 12,9 → 30,3 ms. Le tre coppie precedenti non ripetevano il peggioramento della mediana. Nel copione fotografico solo il dopo codificava il video della leggera prima del corpo.

## Esecuzione del coordinatore

Nella radice di questa revisione, con dipendenze disponibili, eseguire su Mac una sola volta contro Vite già pronto nello stesso checkout. Nessun checkout prima o video richiesto.

```sh
PORTA=5410 CHROME="$CHROME" ANGOLO=metal node prove/mondo-costo-piega.mjs mac
```

Conservare prove/uscite/mondo/costo-piega.json e il log. Senza argomenti esegue soltanto i controlli Node. Lo script dipende dalla preparazione di mondo-turchese.mjs presente in questa revisione, estratta fino alla funzione di posa inclusa. Si arresta se mancano i delimitatori. Nessun file di gioco modificato.

## Isolamento

Una pagina e un contesto WebGL, Ultra nativo 1600 × 900. Sciatrice 43 taglia 2, mezzogiorno, fotogrammi 90, 135 e 45 a 4, 2 e 8 metri. Una sola preparazione per caso. Posa e vestizione sono tempi diagnostici separati, il primo ingresso comprende anche il caricamento. Durante le quartine restano fermi simulazione, camera e figura. Nessun JPEG, video o accesso al disco nel ciclo. Si misura l'intera scena ripetuta, senza stimare gli FPS in partita.

A ripristina in memoria il ramo del ginocchio di e3a1ea11, B conserva 31238c81. C ricompila A con una chiave diversa. Materiali clonati soltanto sulla maglia inquadrata, inclusa la profondità. Conservati defines e callback del gioco. Programmi colore distinti, controllo del passaggio in camera, matrici e primi 33 valori della posa verificati. Le ombre seguono il renderer ordinario, senza forzarne l'aggiornamento.

Tre quartine ABBA e tre ACCA per caso, ordine intercalato. Preriscaldamento dei tre programmi e altri quattro disegni esclusi per blocco, otto disegni misurati per blocco. Attesa della GPU a fine blocco fuori misura. Totale 1728 campioni. Invio CPU attorno a sc.ritrae(), conteggi della scena e tempo GPU asincrono se disponibile. Le query non valide escludono tutta la quartina dal solo riepilogo GPU. Controllare timerGPU, renderer e numerosità effettiva.

## Interpretazione

Per ciascun caso il JSON conserva i campioni e le tre differenze per ordine. Ogni differenza è la media delle due mediane interne meno quella delle esterne. Effetto è la mediana delle differenze ABBA. Rumore è il massimo assoluto delle differenze ACCA. Il p95 per variante aggrega campioni ed è descrittivo. Confrontare anche le distribuzioni delle chiamate e dei triangoli, che possono risentire della scena.

Considerare sospetto un aumento GPU coerente nelle ripetizioni, superiore al controllo e più evidente da vicino. Con meno di tre quartine valide per ordine, disegno divergente o timer assente lasciare aperta l'attribuzione GPU. Le attese del driver possono entrare nell'invio CPU. Tre quartine non bastano per stimare con precisione variazioni piccole. Il banco isola il costo a posa fissa e non riproduce il ritmo di cattura degli altri giri.

## Verifiche Windows

Fetch e merge origin/main già incluso, novita, PR e sovrapposizioni sui due percorsi. Controllati anche i rami Claude recenti rispetto alla base comune. Node --check e prova senza argomenti, con deriva sintetica e query mancante. Verificata in memoria l'uguaglianza del file ricostruito A con e3a1ea11 dopo normalizzazione delle terminazioni. Simulati separatamente due ordini con e senza timer e ripristino dei materiali. Nessun browser, build o workflow. Compilazione WebGL, disponibilità timer e risultati reali da verificare sul Mac.
