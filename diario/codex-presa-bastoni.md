# Presa dei bastoni del giocatore

Base 3326771. Il piano del gomito a braccio disteso cambiava verso al passaggio per lo zero. La proiezione dell'asta perpendicolare al pugno diventava instabile quando l'avambraccio era parallelo al bastone. In pattinata la rotazione del guanto in un fotogramma arrivava a 83,62°.

- In `src/atleta.js` la cerniera torna gradualmente al riferimento della clavicola vicino alla distensione. Si mantengono le lunghezze e le direzioni ricevute per entrambi i segmenti del braccio. Il maestro mantiene la sua posa.
- In `src/presa-bastoni.js` e `src/sciatore.js` il polso ruota rispetto all'avambraccio. L'asta segue il manico nel pugno. L'appoggio tiene conto della distanza fra polso e manico e della quota di 30 mm usata dal gioco. Il polsino segue anche la rotazione del guanto.
- In `src/mani-addosso.js` il mignolo imbottito chiude 7° prima. La tabella delle prese condivisa con gli NPC resta invariata.
- In `src/anima.js` le braccia della remata automatica disegnano un arco, a uovo i pugni si avvicinano e i puntali passano all'esterno. Invariati i comandi e il tempo della spinta. Nessun filtro sul movimento.

## Misure

`node prove/presa-bastoni.mjs` usa il giocatore, i pesi delle ossa e il movimento del gioco anche senza WebGL. `prove/giocatore-nodo.mjs` simula il solo caricamento delle texture. `prove/pose-bastoni.mjs` è comune al banco di misura e alle foto. Per raccogliere anche misure fuori soglia sulla base si copiano le tre prove e si usa `MISURA=1`. Superate questa prova e `node prove/bastoni.mjs`.

| Picco su 426 pose, entrambi i lati | Prima | Dopo |
| --- | ---: | ---: |
| Flessione del polso, spinta | 84,67° | 34,95° |
| Flessione del polso, pattinata | 89,40° | 34,95° |
| Rotazione per fotogramma del guanto, spinta | 51,81° | 12,05° |
| Rotazione per fotogramma del guanto, pattinata | 83,62° | 18,51° |
| Rotazione per fotogramma del guanto, a uovo | 41,72° | 7,76° |
| Rotazione per fotogramma dell'avambraccio, distensione | 171,43° | 2,83° |
| Penetrazione del mignolo nel profilo del manico, dettaglio vicino | 3,29 mm | 0,35 mm |

Ogni dito e il palmo toccano entro 0,7 mm il profilo nominale a entrambi i livelli. La geometria effettiva dei singoli disegni può differire dal profilo nominale, misurata separatamente da `prove/bastoni.mjs`. In spinta il contatto a 30 mm dura cinque fotogrammi a 60 Hz nel campione. Quando la punta non arriva, l'anatomia e la misura della fotocamera hanno precedenza. Il salto conserva uno scarto di 39,64° fra due fotogrammi nello slancio di entrambe le braccia.

Per le immagini, usare la prova di questa copia contro il server della versione da confrontare. Cambiare la cartella di uscita tra una versione e la successiva.

```sh
PORTA=5420 CHROME=… node prove/presa-bastoni-studio.mjs prove/uscite/prese spinta guanto raccolta pattino palmo curva punta
```

Sul Pixel controllare la fluidità in pattinata e la rotazione della manica in inquadratura ravvicinata durante lo slancio e all'uscita dall'uovo.


## Ripresa dopo il primo controllo

La prima foto della raccolta ha mostrato il bastone nella coscia. Ho aggiunto la verifica della gamba e della giacca in `prove/presa-bastoni.mjs`, corretto la traiettoria dei gomiti e accompagnato la rotazione verso l'esterno. In `src/presa-bastoni.js` uso i due segmenti effettivi della gamba e la tangente all'inviluppo esterno. Non si aggiungono collisori fisici. Il fotogramma più rapido del guanto nella raccolta arriva ora a 7,76°.

Nei fotogrammi di minore distanza dall'asse della gamba, l'asse del bastone resta a 24 mm dai vertici pesati dei pantaloni in pattinata, 33 in curva, 100 in spinta. Fra le cinque pose di raccolta provate sulla maglia intera, il minimo è 44 mm. Le misure non includono il rilievo dello shader. Nello studio sono disponibili anche `raccolta2 uovo piana` e la ripresa del guanto è stata allargata.
