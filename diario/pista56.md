# Sciatori osservati in pista

Base `fc400c49`. Voto iniziale severo per la continuità del movimento su media, 3/10 oltre 140 m, 5/10 nella fascia intermedia, 7/10 vicino. La valutazione finale spetta a chi rivede il filmato. Il test Node misura il movimento, non la resa visiva.

A persone: in `src/corpi-pista.js` lo sbilanciamento della schiena usa i secondi di gioco anziché il contatore dei fotogrammi diviso per 60. In `prove/gesti-pista.mjs` il cervello ha una lista vuota di compagni per il controllo dei gesti simultanei. Con il valore precedente `null` la prova si fermava leggendo la lista, prima delle asserzioni sui salti.

In `src/gente-pista.js` ogni decisione lascia una posa di arrivo. La rotazione e i pesi delle mosse avanzano insieme su tutte e tre le maglie, anche nell'istante della decisione e durante una sosta. Oltre 140 m prima spariva ogni cambiamento di postura. Ora chi è visibile continua a piegare le gambe, spostare il bacino, muovere le braccia e piantare i bastoncini. Gli sciatori che saltano e chi è già a terra continuano ad avere un aggiornamento completo. Le soglie delle decisioni restano 66 e 200 ms. Nessun materiale, numero di persone o distanza di disegno ridotti.

Vicino, il corpo arriva al punto percorso nel tempo trascorso. Prima, dopo un fotogramma lungo, si vedeva tutto quel movimento nel successivo, anche se brevissimo. Con intervalli di 12–90 ms il picco di velocità a 5 e 20 m passa da 31,8 a 11,9 m/s. Nella fascia intermedia si raccorda la velocità fra due decisioni, correggendo gradualmente lo scarto residuo. Si campiona la quota successiva una volta per tratto. Ho scartato il prolungamento della pendenza precedente che su Saxner II sospendeva gli appoggi fino a 11,4 cm. Ho scartato anche il cambio immediato di periodo che in uscita dalla fascia intermedia bloccava le rotazioni fino alla decisione successiva.

## Misure

`prove/pista56-copione.js` espone `pista56(A, distanza, indice)` per la palestra di `prove/gente.html` e per Node. Un adulto, stessa sequenza casuale, senza ricambio della popolazione. In Node si usa la stessa pista diritta lunga 400 m della palestra, con pendenza costante del 16%. Un secondo per avviare lo sciatore e 30 s misurati **per ogni combinazione**. Su media a 5 m il test legge le ossa da `Posa` e le matrici degli attrezzi. A 20, 60 e 150 m non esistono ossa separate nella maglia leggera. La prova applica i suoi pesi ai giunti di `folla.js` e alle estremità degli attrezzi. I centimetri sono spostamenti locali rispetto alla persona, esclusa la traslazione del corpo intero. I massimi sono per fotogramma, prima → dopo. La colonna del corpo conta il massimo fra dieci articolazioni. La pausa conta i quadri in cui restano tutte ferme.

| Ritmo | Metri | Posizione cm | Rotazione ° | Corpo cm | Sci cm | Bastoni cm | Quadri a posa ferma |
|---|---:|---:|---:|---:|---:|---:|---:|
| 60 Hz | 5 | 19,91 → 19,91 | 2,06 → 2,03 | 4,35 → 4,38 | 0,60 → 0,60 | 13,05 → 13,09 | 0 → 0 |
| 60 Hz | 20 | 19,91 → 19,91 | 2,06 → 2,03 | 3,19 → 3,27 | 0,47 → 0,48 | 18,85 → 18,77 | 0 → 0 |
| 60 Hz | 60 | 19,91 → 19,96 | 2,79 → 2,01 | 10,35 → 3,00 | 1,83 → 0,49 | 76,45 → 18,83 | 1350 → 0 |
| 60 Hz | 150 | 19,97 → 20,13 | 1,95 → 1,62 | 0,00 → 2,75 | 0,00 → 0,46 | 0,00 → 9,34 | 1800 → 0 |
| 12–90 ms | 5 | 107,26 → 107,26 | 11,36 → 12,26 | 18,07 → 18,48 | 2,57 → 2,87 | 61,19 → 55,22 | 0 → 0 |
| 12–90 ms | 20 | 107,26 → 107,26 | 11,36 → 12,26 | 14,48 → 16,20 | 2,30 → 2,32 | 77,53 → 78,09 | 0 → 0 |
| 12–90 ms | 60 | 101,07 → 107,54 | 12,27 → 9,95 | 13,57 → 14,01 | 2,71 → 2,39 | 103,12 → 74,75 | 507 → 0 |
| 12–90 ms | 150 | 143,16 → 109,42 | 12,80 → 10,08 | 0,00 → 16,70 | 0,00 → 2,05 | 0,00 → 34,30 | 845 → 0 |
| 12 Hz | 5 | 99,47 → 99,47 | 10,70 → 9,90 | 17,09 → 17,93 | 2,97 → 2,97 | 74,51 → 65,21 | 0 → 0 |
| 12 Hz | 20 | 99,47 → 99,47 | 10,70 → 9,90 | 12,58 → 14,95 | 2,27 → 2,48 | 95,55 → 93,80 | 0 → 0 |
| 12 Hz | 60 | 125,10 → 99,85 | 0,00 → 9,82 | 12,67 → 15,17 | 2,23 → 2,46 | 86,29 → 84,37 | 0 → 0 |
| 12 Hz | 150 | 105,21 → 101,40 | 11,89 → 7,55 | 0,00 → 13,22 | 0,00 → 2,15 | 0,00 → 35,58 | 360 → 0 |

A 150 m lo zero nella colonna prima indicava una sagoma rigida. A 12 Hz e 60 m la rotazione rimaneva bloccata. La cadenza bassa continua a mostrare inevitabilmente ampi spostamenti fra immagini. Anche vicino alcuni massimi crescono leggermente per la nuova fase della curva. Da verificare soprattutto i puntali nella piantata rapida.

`node prove/pista56-transiti.mjs` usa il rilievo di Saxner II con sci e tavola, da leggera a ultra. In 32 passaggi tra aggiornamento continuo e intermedio e nei successivi attraversamenti della fascia lontana non è rimasto fermo nessun fotogramma di avanzamento. Lo scarto del centro rispetto alla quota di appoggio è entro 4,58 cm, non è una misura del contatto delle singole lamine. Nelle soste a 150 m su media, piedi entro 1 cm e posa variata in 108 dei 120 quadri. Verificate anche ripartenza, caduta e rialzata.

`prove/pista56-costo.mjs` alterna le due logiche senza disegnare, sulla stessa pista di Saxner. Mediana di otto campioni dopo il riscaldamento, microsecondi per il passo di un singolo sciatore a 20/60/150 m, 43,7 → 42,1, 18,4 → 22,9, 14,2 → 14,6. C'è un piccolo costo CPU in particolare a media distanza. Il tempo dei test dipende dal carico della macchina, il banco esclude il disegno e la cucitura. Restano da verificare la GPU, il gioco con gruppi numerosi e il Pixel. Su Node passano anche `cambio-presa`, `gesti-pista` e `passo-pista`.

```bash
mkdir -p /tmp/p56-old
git show fc400c49:src/gente-pista.js >/tmp/p56-old/gente-pista.js
git show fc400c49:src/corpi-pista.js >/tmp/p56-old/corpi-pista.js
BASE=/tmp/p56-old node prove/pista56.mjs
node prove/pista56.mjs
BASE=/tmp/p56-old node prove/pista56-costo.mjs
node prove/pista56-transiti.mjs
```

## Caduta della sagoma quando il modello di reazione è ancora in preparazione

Voto iniziale 2/10. In `AltriSciatori.butta` una caduta spostava subito la persona su un cerchio di raggio 2,4 m. Il ripiego di `Panico.colpito` indica la direzione con una velocità. Se il vettore è lungo 11, lo spostamento istantaneo era di 8,6 m all'indietro. Ora la caduta inizia sul posto e la componente trasversale della corsa resta intatta. Una spinta lungo l'urto, limitata a 5 m/s, separa i corpi durante lo scivolamento. Il caso di `ruzzola` a 2,4 m conserva la stessa velocità iniziale. Nessuna modifica al giocatore, alle regole di protezione o alla scelta dei bersagli.

`BASE=/tmp/p56-old node prove/pista56-caduta.mjs` e `node prove/pista56-caduta.mjs` confrontano 450 combinazioni di direzione, lato, cadenza, distanza e tipo di caduta su piano orizzontale. Salto istantaneo massimo 8,60 → 0 m. Picco della velocità apparente nell'intervallo osservato 545,0 → 11,18 m/s. Superati anche `ruzzolone` e `scontri`, poi di nuovo `pista56` e `pista56-transiti`. Rimane da vedere nel gioco questo caso raro durante il caricamento delle reazioni. In particolare verificare la separazione iniziale quando si cade quasi fermi.

Alla seconda consegna `origin/main` è avanzato da `fc400c49` a `1e204c16`. Nessun file in comune. L'integrazione e la verifica visiva sono coordinate dalla chat principale.

## Verifica delle riprese sul Mac

Il coordinatore ha esaminato la ripresa realizzata da un agente diverso da chi ha corretto il movimento. [Esecuzione con le coppie](https://github.com/mengo1234/spigolo/actions/runs/52379077803). Quattro secondi per distanza a 30 immagini al secondo, con due passi di 1/60 s per immagine. L'atleta è ingrandito per esaminare la posa della sagoma effettiva di ogni distanza. Sono prove nella palestra del motore a livello Media, con camera solidale allo sciatore. I quattro gruppi hanno prodotto tutti i fotogrammi. Il copione di discesa è uguale, ma il nuovo movimento recupera il ritardo sulla pista, quindi lo sfondo non coincide esattamente. Distanza massima fra le posizioni nelle riprese di 0,23 m a 5 e 20 m, 1,79 m a 60 m e 5,54 m a 150 m.

Valutazione indipendente del solo raccordo. A 5 e 20 m 7 → 7,5, con differenza contenuta a cadenza regolare. A 60 m 5 → 8 per il recupero fra le decisioni. A 150 m 3 → 7,5, la sagoma piega finalmente le gambe, ma il busto e le braccia restano poco articolati. A 12 Hz lo spazio percorso fra due fotogrammi può sfiorare un metro. Su questa distanza il movimento dipende anche dalla frequenza di disegno. Alcuni picchi di articolazione a bassa frequenza crescono, come indicato nella tabella. Non sono stati verificati Pixel e Radeon. La correzione della caduta di ripiego, successiva alle riprese, ha solo una valutazione numerica.

La ripetizione [52383091949](https://github.com/mengo1234/spigolo/actions/runs/52383091949) con apertura del menu su Chrome appena avviato ha superato menu, avventura, fiato e salite senza estendere le attese. Il primo giro con tutti i comandi nello stesso browser aveva superato il limite di 90 secondi prima della copertina nel solo caso menu. La serie [52382396265](https://github.com/mengo1234/spigolo/actions/runs/52382396265) con sciatori e fauna ha superato anche tutti i comandi insieme.
