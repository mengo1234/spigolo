# Teste dei passeggeri sulla banchina

A persone: in `src/folla.js` la funzione `testaImbarco` usa il banco dei vertici, la posa della testa, la scala, l'atlante dei quattro volti e i modelli vicini di casco, occhiali e berretto già presenti. L'aggancio alla variante `modella('imbarco', n, 'vicino')` è condiviso con il lavoro sulle giacche. La nuova testa sostituisce le facce degli stessi gruppi solo sulla variante vicina. Gli indici di riferimento di mani, sci e bastoni non si spostano.

In `src/lineamenti-imbarco.js` ho campionato più da vicino orbite, palpebre, zigomi, narici, labbra, orecchie e mento. Le iridi restano al centro dei disegni di `folla.js`. Per i capelli sciolti uso `capelliSciolti` di `pettine.js`, già usato nei rifugi. Le ciocche hanno un volume di fondo e punte di lunghezze e toni diversi. La coda si raccoglie sotto il casco con un elastico. Le teste articolate di `volti.js` richiedono le ossa, i materiali e gli atlanti dei personaggi dei rifugi. Qui i punti seguono gli otto fotogrammi della figura di imbarco con il medesimo materiale del corpo.

## Misure e prove

Con i due interventi riuniti eseguire `node prove/lineamenti-imbarco.mjs` e `node prove/imbarco-npc.mjs`. La prima prova confronta la geometria di base e la vicina, la registrazione delle iridi e la distanza di tutti i vertici della testa rigida da cinque punti della vecchia testa per ogni fotogramma. Scarto massimo misurato 0,00021 mm.

| Giacca | Vertici della testa vicina | Triangoli | KiB dei suoi attributi e indici, comprese le sette deformazioni |
| --- | ---: | ---: | ---: |
| 1 | 3.307 | 5.064 | 727 |
| 3 | 3.544 | 5.436 | 779 |
| 4 | 3.162 | 5.020 | 696 |
| 6 | 2.495 | 4.028 | 550 |

Insieme le quattro teste richiedono circa 2.753 KiB di dati geometrici, oltre alla memoria dei modelli di base. La maglia dei passeggeri già seduti e le altre serie della folla conservano i vertici e gli indici precedenti. Nessuna nuova immagine, richiesta di rete per i modelli o chiamata di disegno per i capelli.

Per la giacca gialla col berretto dello scatto di partenza si usa il secondo passaggio. Per la coda si usa il terzo.

```sh
PORTA=5420 PALMO=2 LIVELLO=ultra node prove/imbarco-studio.mjs prove/uscite/lineamenti cabina
PORTA=5420 PALMO=3 LIVELLO=ultra node prove/imbarco-studio.mjs prove/uscite/lineamenti cabina
```

Le ciocche seguono la testa senza una simulazione separata del vento. Sul Pixel controllare il primo avvicinamento alla fila, le ciocche in controluce, il passaggio al modello seduto e la fluidità durante l'apertura dell'anta.

Sul PC con grafica software comparivano punti neri su ciocche, collo e guanto. Su questi triangoli le coordinate di lettura della trama sono costanti. In `src/folla.js` applico lo stesso accorgimento delle superfici prive di stampa in `src/sostanze.js`. Il colore pieno evita il campionamento del bianco e i materiali stampati conservano l'anisotropia. Il controllo esamina i tre vertici di ogni triangolo dei passeggeri sia nella forma leggera sia in quella vicina.
