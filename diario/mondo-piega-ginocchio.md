# Piega del ginocchio · codex/mondo-piega-ginocchio

Base 390d9e29 con main 01fb7b9e. Viste 52438714784, taglio retro e lato 45, 90, 135. Preflight su CANTIERE, novita, rami remoti e sovrapposizioni. Riservato il ramo ginocchio di pSnodo in src/pieghe.js e l'aggiornamento della replica CPU in prove/mondo-ginocchia.mjs. Nessun aggancio nuovo, nessuna modifica a persone-corpo.js, sartoria, scheletro, gomiti, bacino-sagome o pantaloni-sagome.

## Origine della doppia fascia

Nella vista retro 90 si vedono due archi quasi paralleli che continuano sui fianchi. Il profilo di pSnodo aveva due massimi alla stessa distanza sull'intera larghezza del cavo, con la stessa traslazione laterale, e un solco negativo in mezzo. La rotazione di snoda comprime la tela. Il rilievo sposta i vertici e rientra anche in viva per ogni frammento. I valori negativi riducono colore e occlusione in persone-corpo.js. La variazione di gAlt sulla tela compressa perturba le normali, anche sui piccoli triangoli orientati male. È una causa geometrica e di materiale compatibile con le immagini. Il peso esatto dei due contributi sui pixel richiede il confronto in gioco.

Ho mantenuto la posizione del ginocchio e la dipendenza dalla flessione. Sul solo ramo da 80 mm due pieghe con inclinazioni diverse si esauriscono su lati opposti del cavo. Un colmo arrotondato le collega senza il solco negativo. Il segno di x è solidale alla stoffa, con variazioni da storto(p). La rotula rimane libera. Nessun nuovo campionamento di texture, vertice o chiamata di disegno. Nessuna modifica alle pose o ai pesi.

## Ripetizione

`node prove/mondo-ginocchia.mjs --piega` confronta sulla stessa tela della sciatrice 43 il profilo di 390d9e29 e quello nuovo. Repliche CPU di snoda e pSnodo, matrici del gioco, 2083 triangoli posteriori e 3315 lati unici. Pendenza stimata come differenza assoluta di altezza di pSnodo divisa per lunghezza deformata del lato, esclusi i lati sotto mezzo millimetro. I lati oscurati hanno altezza media inferiore a −1 mm. La soglia 0,5 sulla pendenza è un controllo numerico di regressione. Non misura direttamente le derivate a schermo.

| Fotogramma | Lati oltre 0,5 | Pendenza massima | Lati oscurati | Retro sotto 20% | Retro invertiti | Area invertita centrale mm² |
| --- | --- | --- | --- | --- | --- | --- |
| 45 | 205 → 0 | 0,80 → 0,37 | 108 → 0 | 28 → 27 | 12 → 8 | 103,60 → 63,56 |
| 90 | 333 → 0 | 0,91 → 0,44 | 115 → 0 | 91 → 80 | 12 → 11 | 86,42 → 59,70 |
| 135 | 308 → 0 | 0,92 → 0,42 | 105 → 0 | 85 → 64 | 22 → 21 | 435,73 → 435,13 |

Su due sezioni sintetiche a 48 mm dal centro, a pari flessione, il colmo superiore si trovava a −45/−45 mm su una gamba e −50/−47 sull'altra. Ora il massimo passa da −22 a +36 e da −10 a +38. Sulla tela il rilievo massimo resta fra 5,9 e 7 mm. A 45 davanti due triangoli compressi in più (20 → 22) con inversioni invariate. Restano inversioni nel cavo, soprattutto a 135. Verificare su Mac le sei viste indicate e la transizione in movimento. Nessuna valutazione visiva del dopo o misura GPU locale.

La prova storica `--confronta` usa le sartorie di e533d6d9 e 845b6682 e il profilo storico per mantenere la verifica di identità fuori zona dopo la modifica indipendente alla ghetta. La prova corrente senza opzioni usa la nuova piega. Verifica sintattica isolata di STOFFA in due shader GLSL ES 300 minimali con glslangValidator su standard input, vertice e frammento. Nessun browser, build del gioco, Mac o workflow avviato.

## Seguito da a16def4d · margine interno e taglia 6

A 45 la sfumatura della piega finiva troppo presto sul fianco interno della 43. Le due facce appena sotto soglia erano 8328 e 8333. Ora il rilievo si esaurisce più gradualmente verso la rotula. La correzione dipende dalla distanza dal perno nelle coordinate di riposo e dal lato interno della gamba. È nulla sul retro del cavo e non aggiunge una seconda cresta. Pesi, anatomia e scheletro invariati.

Ripetere `node prove/mondo-ginocchia.mjs --piega`. La prova mantiene il confronto con 390d9e29 e aggiunge a16def4d sulla stessa tela con le stesse matrici. Controlla gli indici per evitare di spostare il difetto altrove. Nessuna nuova faccia anteriore invertita o sotto il 20% nelle tre pose su entrambi i modelli.

| Posa della 43 | Davanti sotto 20% | Davanti invertiti | Retro sotto 20% invariato | Retro invertiti invariati |
| --- | --- | --- | --- | --- |
| 45 | 22 → 20 | 14 → 13 | 27 | 8 |
| 90 | 40 → 40 | 22 → 21 | 80 | 11 |
| 135 | 37 → 36 | 21 → 21 | 64 | 21 |

Le aree proiettate di 8328 e 8333 a 45 salgono rispettivamente da 18,49% a 21,31% e da 19,80% a 21,49%. A 135 esce anche 8328. Sul retro della 43 nessun lato oltre 0,5 come prima. In entrambe le taglie restano uguali le facce invertite nella fascia centrale e la somma delle loro aree negative.

### Verifica sulla corporatura infantile

Figurante 5 della pista, taglia 6 di serie, modello bambina scelto da abito, forma.bambino pari a 1, scala scheletro 0,7667 e fattore della posa 0,73. Per confrontare le corporature applico lo stesso movimento della 43. La misura usa gli stessi limiti geometrici su 2331 triangoli posteriori e 3961 anteriori.

| Posa | Inversioni posteriori lineare / perno / piega | Retro sotto il 20% | Lati oltre 0,5 | Pendenza massima |
| --- | --- | --- | --- | --- |
| 45 | 10 / 52 / 74 | 307 | 37 | 3,61 |
| 90 | 16 / 188 / 240 | 498 | 29 | 1,24 |
| 135 | 27 / 76 / 100 | 362 | 37 | 2,47 |

I valori posteriori infantili sono invariati rispetto ad a16def4d. La verifica relativa passa, ma la taglia 6 supera ancora le soglie assolute della 43. Il salto maggiore a 90 è già nella rotazione attorno al perno, prima di applicare il rilievo. Ridurre globalmente la piega non risolve la deformazione di base. Non ho modificato snoda o introdotto eccezioni per età. Misura CPU, da riscontrare in gioco. Controllate anche le modalità predefinita e --confronta e la sintassi GLSL isolata di STOFFA per vertice e frammento.
