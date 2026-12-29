# Guanto della sciatrice 43

Ramo codex/mondo-guanto43, base origin/main 158b1255. Preflight e ricontrollo prima della consegna con fetch, merge origin/main, novita.sh, PR aperte, prenotazioni e sovrapposizioni sui tre percorsi. Nessuna interferenza rilevata nei rami visibili. d9581279 riguarda mani-materia e mani-grana del giocatore, quindi non è stato integrato.

## Origine e modifica

Nelle viste prima-polso-npc-045 e 120 della serie 52408280509 il disegno si spezza sulle nocche. Il modello dettagliato usa guanti di persone.bin e mani di mani-gente.js. Il passaggio dalla proiezione della mano al segmento del dito più vicino cambiava riferimento tra vertici adiacenti. Il materiale comune legge la distanza longitudinale U per solchi, rilievi e trama.

In mani-gente.js il disegno segue ora una proiezione continua della superficie imbottita sull'asse del medio con compensazione della convessità alle nocche e ritorno graduale sulle dita. Vale per i guanti dettagliati degli NPC che usano questa funzione. Confronto in memoria con la base sui dati reali, 2716 U variate su 3392 vertici dei due guanti. Identici posizioni, normali, indici, pesi, V, i 407 punti con quota iniziale sotto 12 mm al polsino e le mani nude. Presa e materiale condiviso invariati.

## Riproduzione

Eseguire node prove/mondo-guanto43.mjs. Per il riferimento eseguire lo stesso test con --misura caricando src/mani-gente.js da 158b1255. La prova isola i guanti, ricrea lo scheletro della sciatrice 43 e campiona le pose 45 e 120. Sui 6172 triangoli lo scarto massimo fra variazione longitudinale e proiezione assiale sul dorso passa da 11,42 a 7,79 mm, inclusa la curvatura intenzionale. Incidenze oltre 1,5 mm di disegno per mm di spigolo da 16 a 4.

Svolte oltre 30° sulle isolinee 3D di entrambe le mani, inclusi tratti nascosti. Risultati uguali alle due pose arrotondando a due decimali.

| Zona | Prima | Dopo | Picco prima | Picco dopo |
| --- | --- | --- | --- | --- |
| Dorso | 2/58 | 0/60 | 36,16° | 22,77° |
| Nocche | 49/194 | 26/178 | 158,50° | 70,70° |
| Dita | 79/266 | 63/267 | 78,84° | 55,44° |

## Limiti e controllo sui Mac

Restano svolte sulle pieghe. In persone-corpo.js, strato 12, la trama a gradino ha periodo 1,82 mm. La stima prospettica a 1600×900, 58°, 0,91 m segnala trama oltre mezzo ciclo per pixel con rilievo ancora attivo sul 51,58% → 46,98% dell'area dorsale campionata a 45 e 59,54% → 51,72% a 120. L'area con rilievo spento passa da 3,76% a 2,18% e da 3,50% a 1,42%. Stime sui triangoli rivolti verso la camera senza occlusione né interpolazione prospettica esatta. Non misurano i pixel finali. Segnalato il rischio di aliasing al responsabile del materiale riservato.

Ripetere prima-polso-npc-045 e 120 in Ultra nativo sui Mac, verificando anche durante il movimento le righe residue su nocche, dita, profilo e polsino. Solo controlli leggeri Node e Git su Windows. Nessun browser, build o workflow avviato.
