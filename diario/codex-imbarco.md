# Salita e discesa dagli impianti

Ho applicato in ordine i lavori sul raccordo delle pose e sul portasci. Il secondo si appoggia al pendolo del primo. Restano le maglie, i vestiti, le pose sulle panche, il passo negli scarponi e le porte scorrevoli di Claude.

A oggetti: in `src/impianti.js` passo ai figuranti l'inclinazione del veicolo vicino alla stazione. L'oscillazione dovuta ai passeggeri cresce e si smorza in 54 cm. Ho ristretto la zona riservata alla cabina del giocatore al 70% dell'intervallo fra due cabine in stazione. La vecchia soglia di 9 m nascondeva anche la vicina. Con le seggiole resta la soglia originale.

A persone: in `src/figuranti.js` e `src/imbarco-npc.js` la fila segue il sedile nel dondolio. Al passaggio della soglia il peso si trasferisce al marciapiede. I quattro passeggeri attraversano l'uscio in successione su corsie distinte, scavalcano il bordo rialzato e aggirano i pilastri. In `src/portasci-npc.js` le quattro paia riprendono i vertici dei rispettivi sci in spalla. Restano due paia su ciascuna anta. Le code escono prima verso l'alto, poi gli sci si allontanano dal vetro e ruotano verso la spalla. L'animazione inversa serve chi sale. Quattro maglie in istanza riutilizzano il materiale della folla per tutte le cabine in primo piano.

A persone: in `src/folla.js` ho esportato la funzione esistente `piega2`. La usa `src/presa-portasci.js` per risolvere la posizione del gomito fra spalla e pugno senza allungare il braccio. Ogni passeggero fa un passo di lato per arrivare al proprio vano e accompagna l'anta mentre si sposta. Prima del passo laterale il guanto poteva distare oltre un metro dagli sci. Il palmo ora segue un punto tra gli attacchi, poi converge sulla presa della posa in spalla.

La maglia con gli sci in spalla rimane intatta. Al caricamento prepariamo posizione e normali separate solo per le quattro maglie senza sci. Durante il gesto vengono aggiornati 161 vertici per braccio fra manica e guanto, ossia 3.864 byte complessivi di posizioni e normali. Terminato il gesto tornano esattamente i valori iniziali. Nessuna nuova chiamata di disegno per il guanto.

## Prove Node

Eseguite con Node 24, da questa copia. I due test usano `registerHooks` di Node e caricano i moduli del gioco senza avviare il browser.

- `node prove/imbarco-npc.mjs` controlla il raccordo in entrambe le stazioni di Blosegg, Malga Calice, Saxner ed Enzian. Ripete la prova sulle panche di Racines-Giovo con tutti i 5.723 vertici, colori e beccheggio della cabina. Allo scambio c'è sempre un solo paio per passeggero. La coda si sposta al massimo di 10,42 cm a valle e 7,99 cm a monte fra due fotogrammi a 60 Hz.
- Gli ingombri orientati delle quattro paia restano separati in 5.580 campioni a 180 Hz. La prova passa poi su tutti i vertici degli sci in 930 fotogrammi a 30 Hz, compresa la seconda fila. Lo scarto laterale della coda dentro il pettine rimane sotto 0,09 mm.
- In 412 campioni a valle e 376 a monte a 90 Hz la prova misura il centro del pugno rispetto ai triangoli degli sci e degli attacchi. La distanza massima è 20,65 mm, entro la semilarghezza del guanto di 36 mm. Controllo anche che a fine gesto le matrici di dati di posizione e normale della manica tornino identiche a quelle della posa iniziale.
- `node prove/cabina-giocatore.mjs` confronta il convoglio senza e con il giocatore su una linea rettilinea di 150 m. Prima mancava una cabina in 8 posizioni su 14. Ora tutte e 14 conservano le altre vetture. Anche nelle salite continue a 20, 30 e 60 Hz c'è un unico vetro del giocatore. La vettura più vicina passa a 5 m fra i centri.

| Distanze minime misurate in metri | Valle | Monte |
|---|---:|---:|
| Fra i centri di due passeggeri della stessa fila | 0,809 | 0,721 |
| Da uno sci all'asse di una colonna di raggio 0,17 m | 0,380 | 0,351 |
| Da uno sci all'asse di un altro passeggero fra 0,28 e 1,79 m di altezza | 0,279 | 0,238 |
| Da uno sci al piano di riferimento della banchina | 0,446 | 0,371 |

## Confronto in studio

Con Vite sulla porta 5420, lanciare lo stesso script prima contro il ramo precedente e poi contro quello aggiornato. Cambiare il suffisso delle cartelle da `prima` a `dopo` nel secondo giro. Impostare `CHROME` se il percorso predefinito di Windows è diverso.

```sh
PORTA=5420 L=1000 A=675 node prove/imbarco-studio.mjs prove/uscite/imbarco-prima blosegg enzian cabina
SCAMBIO=1 PORTA=5420 L=1000 A=675 node prove/imbarco-studio.mjs prove/uscite/portasci-prima cabina
PALMO=2 PORTA=5420 L=900 A=640 node prove/imbarco-studio.mjs prove/uscite/palmo-prima cabina
```

La seconda vista segue le ante. Nel JSON si possono controllare le coppie sulle ante e quelle in spalla. La terza isola il braccio e il paio da vicino. `PALMO=1` fino a `PALMO=4` segue i passeggeri in ordine di passaggio. Per la sequenza continua aggiungere `FOTOGRAMMI=12`. Per rivedere il passaggio fra le colonne aggiungere `STAZIONI=1`.

## Limiti

Il test usa una linea piana e l'asse degli altri passeggeri come riferimento. Va controllato in partita anche l'ingombro dei gomiti e dei bastoni. La mano dei figuranti rimane un guanto chiuso senza dita indipendenti. La presa si adatta alla topologia attuale dei camminatori di dettaglio 1. Se cambia la tessitura dei vertici, il gioco conserva il passo originale e il test segnala la mancata correzione. Sul Pixel reale controllare la fluidità passando davanti alle ante, la continuità fra fila e sedili e la visuale dal vetro all'arrivo.
